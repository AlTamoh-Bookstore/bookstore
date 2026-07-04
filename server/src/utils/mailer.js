import nodemailer from 'nodemailer';
import { env } from '../env.js';

const isSmtpConfigured = Boolean(env.smtpHost && env.smtpUser && env.smtpPass);

const transporter = isSmtpConfigured
  ? nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: { user: env.smtpUser, pass: env.smtpPass },
    })
  : null;

// Dev-mode fallback: no real SMTP credentials configured. We keep the last
// "sent" email in memory and log it, so auth flows (verify/reset) stay fully
// testable without needing real mail credentials. Exposed read-only via
// GET /api/auth/dev/last-email for the frontend/tests to pick up the link.
let lastEmail = null;
export function getLastDevEmail() {
  return lastEmail;
}

export async function sendMail({ to, subject, html, text }) {
  if (!isSmtpConfigured) {
    lastEmail = { to, subject, html, text, sentAt: new Date().toISOString() };
    console.log(`\n[dev-mail] (SMTP not configured — logging instead of sending)`);
    console.log(`[dev-mail] To: ${to}\n[dev-mail] Subject: ${subject}\n[dev-mail] ${text}\n`);
    return { devMode: true };
  }

  return transporter.sendMail({
    from: env.mailFrom,
    to,
    subject,
    html,
    text,
  });
}
