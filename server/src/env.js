import 'dotenv/config';

function required(name, fallback) {
  return process.env[name] ?? fallback;
}

export const env = {
  port: Number(required('PORT', 4000)),
  clientOrigin: required('CLIENT_ORIGIN', 'http://localhost:5173'),
  dbPath: required('DB_PATH', './data/maktabat-tumouh.sqlite'),

  jwtAccessSecret: required('JWT_ACCESS_SECRET', 'dev-access-secret-change-me'),
  jwtRefreshSecret: required('JWT_REFRESH_SECRET', 'dev-refresh-secret-change-me'),

  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number(required('SMTP_PORT', 587)),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  mailFrom: required('MAIL_FROM', 'Maktabat Tumouh <no-reply@maktabat-tumouh.com>'),

  stripeSecretKey: process.env.STRIPE_SECRET_KEY || '',

  iyzicoApiKey: process.env.IYZICO_API_KEY || '',
  iyzicoSecretKey: process.env.IYZICO_SECRET_KEY || '',
  iyzicoUri: required('IYZICO_URI', 'https://sandbox-api.iyzipay.com'),

  paypalClientId: process.env.PAYPAL_CLIENT_ID || '',
  paypalClientSecret: process.env.PAYPAL_CLIENT_SECRET || '',
  paypalApiBase: required('PAYPAL_API_BASE', 'https://api-m.sandbox.paypal.com'),

  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  facebookAppId: process.env.FACEBOOK_APP_ID || '',
  facebookAppSecret: process.env.FACEBOOK_APP_SECRET || '',
};
