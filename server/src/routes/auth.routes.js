import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import rateLimit from 'express-rate-limit';
import { body, param, validationResult } from 'express-validator';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  REFRESH_COOKIE_NAME,
  REFRESH_COOKIE_MAX_AGE_MS,
} from '../utils/jwt.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendMail, getLastDevEmail } from '../utils/mailer.js';
import { verifyGoogleCredential, verifyFacebookToken } from '../utils/socialAuth.js';
import {
  findUserByEmail,
  findUserById,
  createUser,
  markEmailVerified,
  updatePassword,
  toPublicUser,
} from '../models/users.js';
import {
  createEmailToken,
  consumeEmailToken,
  storeRefreshToken,
  findRefreshToken,
  revokeRefreshToken,
} from '../models/tokens.js';
import { requireAuth } from '../middleware/auth.js';
import { env } from '../env.js';

export const authRouter = Router();

function handleValidation(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(422).json({ message: result.array()[0].msg, errors: result.array() });
  }
  return next();
}

const isProd = process.env.NODE_ENV === 'production';

// Only guards credential-guessing endpoints. /me and /refresh are excluded
// deliberately — they fire on every page load/bootstrap (see AuthBootstrap
// in the client), so rate-limiting them would lock real users out during
// normal browsing rather than just blocking brute-force attempts.
const credentialsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'عدد كبير جداً من المحاولات، يرجى المحاولة لاحقاً' },
});

function setRefreshCookie(res, token) {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'strict',
    maxAge: REFRESH_COOKIE_MAX_AGE_MS,
    path: '/api/auth',
  });
}

async function issueSession(res, user) {
  const accessToken = signAccessToken(user);
  const { token: refreshToken, expiresAt } = signRefreshToken(user);
  storeRefreshToken(refreshToken, user.id, expiresAt);
  setRefreshCookie(res, refreshToken);
  return { accessToken, user: toPublicUser(user) };
}

authRouter.post(
  '/register',
  credentialsLimiter,
  [
    body('name').trim().isLength({ min: 2 }).withMessage('الاسم يجب أن يتكون من حرفين على الأقل'),
    body('email').isEmail().withMessage('البريد الإلكتروني غير صالح').normalizeEmail(),
    body('password').isLength({ min: 8 }).withMessage('كلمة المرور يجب أن تكون 8 أحرف على الأقل'),
    body('role').isIn(['user', 'host']).withMessage('نوع الحساب غير صالح'),
  ],
  handleValidation,
  asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;
    if (findUserByEmail(email)) {
      return res.status(409).json({ message: 'يوجد حساب مسجل بهذا البريد الإلكتروني مسبقاً' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = createUser({ name, email, passwordHash, role });

    const token = createEmailToken(user.id, 'verify');
    const verifyUrl = `${env.clientOrigin}/verify-email/${token}`;
    await sendMail({
      to: email,
      subject: 'تأكيد بريدك الإلكتروني — مكتبة الطموح',
      text: `مرحباً ${name}، فضلاً اضغط الرابط التالي لتفعيل حسابك: ${verifyUrl}`,
    });

    const session = await issueSession(res, user);
    res.status(201).json(session);
  }),
);

authRouter.post(
  '/login',
  credentialsLimiter,
  [
    body('email').isEmail().withMessage('البريد الإلكتروني غير صالح').normalizeEmail(),
    body('password').notEmpty().withMessage('كلمة المرور مطلوبة'),
  ],
  handleValidation,
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
    }
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
    }
    const session = await issueSession(res, user);
    res.json(session);
  }),
);

authRouter.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!token) return res.status(401).json({ message: 'يرجى تسجيل الدخول مجدداً' });

    const stored = findRefreshToken(token);
    if (!stored) return res.status(401).json({ message: 'انتهت صلاحية الجلسة' });

    try {
      verifyRefreshToken(token);
    } catch {
      revokeRefreshToken(token);
      return res.status(401).json({ message: 'انتهت صلاحية الجلسة' });
    }

    const user = findUserById(stored.user_id);
    if (!user) return res.status(401).json({ message: 'الحساب غير موجود' });

    // Rotate: revoke the old refresh token and issue a new one.
    revokeRefreshToken(token);
    const session = await issueSession(res, user);
    res.json(session);
  }),
);

authRouter.post('/logout', (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME];
  if (token) revokeRefreshToken(token);
  res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/auth' });
  res.status(204).end();
});

authRouter.get('/me', requireAuth, (req, res) => {
  const user = findUserById(req.user.id);
  if (!user) return res.status(404).json({ message: 'المستخدم غير موجود' });
  res.json({ user: toPublicUser(user) });
});

authRouter.post(
  '/forgot-password',
  credentialsLimiter,
  [body('email').isEmail().withMessage('البريد الإلكتروني غير صالح').normalizeEmail()],
  handleValidation,
  asyncHandler(async (req, res) => {
    const { email } = req.body;
    const user = findUserByEmail(email);
    // Always respond 200 regardless of whether the account exists, to avoid
    // leaking which emails are registered.
    if (user) {
      const token = createEmailToken(user.id, 'reset');
      const resetUrl = `${env.clientOrigin}/reset-password/${token}`;
      await sendMail({
        to: email,
        subject: 'إعادة تعيين كلمة المرور — مكتبة الطموح',
        text: `اضغط الرابط التالي لإعادة تعيين كلمة المرور خلال 24 ساعة: ${resetUrl}`,
      });
    }
    res.json({ message: 'إذا كان البريد الإلكتروني مسجلاً لدينا، فستصلك رسالة تحتوي على رابط إعادة التعيين' });
  }),
);

authRouter.post(
  '/reset-password/:token',
  credentialsLimiter,
  [
    param('token').notEmpty(),
    body('password').isLength({ min: 8 }).withMessage('كلمة المرور يجب أن تكون 8 أحرف على الأقل'),
  ],
  handleValidation,
  asyncHandler(async (req, res) => {
    const row = consumeEmailToken(req.params.token, 'reset');
    if (!row) {
      return res.status(400).json({ message: 'رابط إعادة التعيين غير صالح أو منتهي الصلاحية' });
    }
    const passwordHash = await bcrypt.hash(req.body.password, 10);
    updatePassword(row.user_id, passwordHash);
    res.json({ message: 'تم تحديث كلمة المرور بنجاح' });
  }),
);

authRouter.get(
  '/verify-email/:token',
  asyncHandler(async (req, res) => {
    const row = consumeEmailToken(req.params.token, 'verify');
    if (!row) {
      return res.status(400).json({ message: 'رابط التفعيل غير صالح أو منتهي الصلاحية' });
    }
    markEmailVerified(row.user_id);
    res.json({ message: 'تم تفعيل بريدك الإلكتروني بنجاح' });
  }),
);

// Dev-only helper so email-dependent flows (verify/reset) can be exercised
// end-to-end without configuring real SMTP credentials.
authRouter.get('/dev/last-email', (req, res) => {
  if (isProd) return res.status(404).end();
  res.json(getLastDevEmail());
});

authRouter.post(
  '/social/google',
  credentialsLimiter,
  [body('credential').notEmpty(), body('role').optional().isIn(['user', 'host'])],
  handleValidation,
  asyncHandler(async (req, res) => {
    const profile = await verifyGoogleCredential(req.body.credential);
    let user = findUserByEmail(profile.email);
    if (!user) {
      user = createUser({
        name: profile.name,
        email: profile.email,
        passwordHash: await bcrypt.hash(randomUUID(), 10),
        role: req.body.role || 'user',
        emailVerified: profile.emailVerified,
        authProvider: 'google',
      });
    }
    const session = await issueSession(res, user);
    res.json(session);
  }),
);

authRouter.post(
  '/social/facebook',
  credentialsLimiter,
  [body('accessToken').notEmpty(), body('role').optional().isIn(['user', 'host'])],
  handleValidation,
  asyncHandler(async (req, res) => {
    const profile = await verifyFacebookToken(req.body.accessToken);
    let user = findUserByEmail(profile.email);
    if (!user) {
      user = createUser({
        name: profile.name,
        email: profile.email,
        passwordHash: await bcrypt.hash(randomUUID(), 10),
        role: req.body.role || 'user',
        emailVerified: profile.emailVerified,
        authProvider: 'facebook',
      });
    }
    const session = await issueSession(res, user);
    res.json(session);
  }),
);
