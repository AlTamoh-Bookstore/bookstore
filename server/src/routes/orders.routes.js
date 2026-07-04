import { Router } from 'express';
import { randomInt } from 'node:crypto';
import { body, validationResult } from 'express-validator';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { findBookById } from '../models/books.js';
import { createOrder, listOrders, toPublicOrder } from '../models/orders.js';

export const ordersRouter = Router();

function handleValidation(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(422).json({ message: result.array()[0].msg, errors: result.array() });
  }
  return next();
}

function generateOrderId() {
  return `ORD-${randomInt(1000, 9999)}`;
}

ordersRouter.use(requireAuth);

ordersRouter.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('الاسم الكامل مطلوب'),
    body('phone').trim().notEmpty().withMessage('رقم الهاتف مطلوب'),
    body('city').trim().notEmpty().withMessage('المدينة مطلوبة'),
    body('address').trim().notEmpty().withMessage('العنوان التفصيلي مطلوب'),
    body('currency').isIn(['TRY', 'USD', 'EUR']).withMessage('العملة غير مدعومة'),
    body('items').isArray({ min: 1 }).withMessage('السلة فارغة'),
  ],
  handleValidation,
  asyncHandler(async (req, res) => {
    const { name, phone, city, address, currency, items } = req.body;

    const resolvedItems = items.map((i) => {
      const book = findBookById(i.bookId);
      if (!book) {
        const err = new Error('أحد الكتب في السلة لم يعد متوفراً');
        err.status = 400;
        err.expose = true;
        throw err;
      }
      return { bookId: book.id, title: book.title, category: book.category, qty: i.qty, price: book.price };
    });

    const subtotal = resolvedItems.reduce((sum, i) => sum + i.price * i.qty, 0);
    const shipping = subtotal === 0 || subtotal >= 200 ? 0 : 20;
    const total = subtotal + shipping;

    let id = generateOrderId();
    const order = createOrder({
      id,
      userId: req.user.id,
      name,
      phone,
      city,
      address,
      subtotal,
      shipping,
      total,
      currency,
      items: resolvedItems,
    });
    res.status(201).json({ order: toPublicOrder(order) });
  }),
);

ordersRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const orders = listOrders({ userId: req.user.id });
    res.json({ orders: orders.map(toPublicOrder) });
  }),
);
