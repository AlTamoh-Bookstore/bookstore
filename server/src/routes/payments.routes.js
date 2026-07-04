import { Router } from 'express';
import Stripe from 'stripe';
import Iyzipay from 'iyzipay';
import { body, validationResult } from 'express-validator';
import { env } from '../env.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getOrderById, updatePaymentStatus, toPublicOrder } from '../models/orders.js';

export const paymentsRouter = Router();
paymentsRouter.use(requireAuth);

function handleValidation(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(422).json({ message: result.array()[0].msg, errors: result.array() });
  }
  return next();
}

function notConfigured(res, gateway) {
  return res.status(503).json({
    message: `بوابة الدفع (${gateway}) غير مُفعّلة بعد — أضف مفاتيح API الخاصة بك في server/.env`,
    configured: false,
  });
}

// --- Stripe (international: card payments in USD/EUR) ---
const stripe = env.stripeSecretKey ? new Stripe(env.stripeSecretKey) : null;

paymentsRouter.post(
  '/stripe/intent',
  [body('orderId').notEmpty()],
  handleValidation,
  asyncHandler(async (req, res) => {
    if (!stripe) return notConfigured(res, 'Stripe');

    const order = getOrderById(req.body.orderId);
    if (!order) return res.status(404).json({ message: 'الطلب غير موجود' });

    const intent = await stripe.paymentIntents.create({
      amount: Math.round(order.total * 100),
      currency: order.currency.toLowerCase(),
      metadata: { orderId: order.id },
      automatic_payment_methods: { enabled: true },
    });

    res.json({ clientSecret: intent.client_secret, configured: true });
  }),
);

paymentsRouter.post(
  '/stripe/confirm',
  [body('orderId').notEmpty()],
  handleValidation,
  asyncHandler(async (req, res) => {
    const order = updatePaymentStatus(req.body.orderId, { provider: 'stripe', status: 'paid' });
    if (!order) return res.status(404).json({ message: 'الطلب غير موجود' });
    res.json({ order: toPublicOrder(order) });
  }),
);

// --- iyzico (Turkish local market: TRY card payments) ---
const iyzipay = env.iyzicoApiKey
  ? new Iyzipay({ apiKey: env.iyzicoApiKey, secretKey: env.iyzicoSecretKey, uri: env.iyzicoUri })
  : null;

paymentsRouter.post(
  '/iyzico/checkout',
  [body('orderId').notEmpty()],
  handleValidation,
  asyncHandler(async (req, res) => {
    if (!iyzipay) return notConfigured(res, 'iyzico');

    const order = getOrderById(req.body.orderId);
    if (!order) return res.status(404).json({ message: 'الطلب غير موجود' });

    const request = {
      locale: Iyzipay.LOCALE.AR,
      conversationId: order.id,
      price: order.subtotal.toFixed(2),
      paidPrice: order.total.toFixed(2),
      currency: Iyzipay.CURRENCY.TRY,
      basketId: order.id,
      paymentGroup: Iyzipay.PAYMENT_GROUP.PRODUCT,
      callbackUrl: `${req.protocol}://${req.get('host')}/api/payments/iyzico/callback`,
      buyer: {
        id: String(req.user.id),
        name: order.name.split(' ')[0] || order.name,
        surname: order.name.split(' ').slice(1).join(' ') || order.name,
        email: req.user.email,
        identityNumber: '11111111111',
        registrationAddress: order.address,
        city: order.city,
        country: 'Turkey',
        ip: req.ip,
      },
      shippingAddress: {
        contactName: order.name,
        city: order.city,
        country: 'Turkey',
        address: order.address,
      },
      billingAddress: {
        contactName: order.name,
        city: order.city,
        country: 'Turkey',
        address: order.address,
      },
      basketItems: order.items.map((item) => ({
        id: String(item.book_id ?? item.bookId ?? item.id),
        name: item.title,
        category1: item.category,
        itemType: Iyzipay.BASKET_ITEM_TYPE.PHYSICAL,
        price: (item.price * item.qty).toFixed(2),
      })),
    };

    iyzipay.checkoutFormInitialize.create(request, (err, result) => {
      if (err || result.status !== 'success') {
        return res.status(502).json({ message: 'تعذر إنشاء صفحة الدفع عبر iyzico', details: result });
      }
      res.json({ checkoutFormContent: result.checkoutFormContent, token: result.token, configured: true });
    });
  }),
);

paymentsRouter.post(
  '/iyzico/callback',
  asyncHandler(async (req, res) => {
    // iyzico posts the token back here after the hosted checkout form completes.
    if (!iyzipay) return notConfigured(res, 'iyzico');
    const { token } = req.body;
    iyzipay.checkoutForm.retrieve({ locale: Iyzipay.LOCALE.AR, token }, (err, result) => {
      if (err || result.status !== 'success' || result.paymentStatus !== 'SUCCESS') {
        return res.status(400).json({ message: 'فشلت عملية الدفع', configured: true });
      }
      const order = updatePaymentStatus(result.conversationId, { provider: 'iyzico', status: 'paid' });
      res.json({ order: order ? toPublicOrder(order) : null });
    });
  }),
);

// --- PayPal (international: card/PayPal balance) ---
async function getPaypalAccessToken() {
  const basicAuth = Buffer.from(`${env.paypalClientId}:${env.paypalClientSecret}`).toString('base64');
  const res = await fetch(`${env.paypalApiBase}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicAuth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) throw new Error('تعذر المصادقة مع PayPal');
  const data = await res.json();
  return data.access_token;
}

paymentsRouter.post(
  '/paypal/create-order',
  [body('orderId').notEmpty()],
  handleValidation,
  asyncHandler(async (req, res) => {
    if (!env.paypalClientId || !env.paypalClientSecret) return notConfigured(res, 'PayPal');

    const order = getOrderById(req.body.orderId);
    if (!order) return res.status(404).json({ message: 'الطلب غير موجود' });

    const accessToken = await getPaypalAccessToken();
    const ppRes = await fetch(`${env.paypalApiBase}/v2/checkout/orders`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [
          {
            reference_id: order.id,
            amount: { currency_code: order.currency, value: order.total.toFixed(2) },
          },
        ],
      }),
    });
    const data = await ppRes.json();
    if (!ppRes.ok) return res.status(502).json({ message: 'تعذر إنشاء طلب الدفع عبر PayPal', details: data });
    res.json({ paypalOrderId: data.id, configured: true });
  }),
);

paymentsRouter.post(
  '/paypal/capture/:paypalOrderId',
  [body('orderId').notEmpty()],
  handleValidation,
  asyncHandler(async (req, res) => {
    if (!env.paypalClientId || !env.paypalClientSecret) return notConfigured(res, 'PayPal');

    const accessToken = await getPaypalAccessToken();
    const ppRes = await fetch(`${env.paypalApiBase}/v2/checkout/orders/${req.params.paypalOrderId}/capture`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    });
    const data = await ppRes.json();
    if (!ppRes.ok || data.status !== 'COMPLETED') {
      return res.status(502).json({ message: 'فشلت عملية الدفع عبر PayPal', details: data });
    }
    const order = updatePaymentStatus(req.body.orderId, { provider: 'paypal', status: 'paid' });
    res.json({ order: order ? toPublicOrder(order) : null });
  }),
);
