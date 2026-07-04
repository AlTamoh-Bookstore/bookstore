import { env } from '../env.js';

// Verifies a Google Identity Services ID token by asking Google directly —
// avoids pulling in the full google-auth-library dependency for one endpoint.
// Requires GOOGLE_CLIENT_ID to be set server-side (must match the client's
// VITE_GOOGLE_CLIENT_ID) or every token is rejected.
export async function verifyGoogleCredential(credential) {
  if (!env.googleClientId) {
    const err = new Error('تسجيل الدخول عبر Google غير مُفعّل على الخادم بعد');
    err.status = 503;
    err.expose = true;
    throw err;
  }

  const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
  if (!res.ok) {
    const err = new Error('رمز تسجيل الدخول عبر Google غير صالح');
    err.status = 401;
    err.expose = true;
    throw err;
  }
  const payload = await res.json();
  if (payload.aud !== env.googleClientId) {
    const err = new Error('رمز تسجيل الدخول عبر Google غير مطابق لهذا التطبيق');
    err.status = 401;
    err.expose = true;
    throw err;
  }
  return {
    email: payload.email,
    name: payload.name || payload.email.split('@')[0],
    emailVerified: payload.email_verified === 'true' || payload.email_verified === true,
  };
}

// Verifies a Facebook access token by calling the Graph API with it — the
// Graph API implicitly validates the token (invalid/expired tokens 400).
// Requires FACEBOOK_APP_ID to be configured; otherwise the endpoint refuses.
export async function verifyFacebookToken(accessToken) {
  if (!env.facebookAppId) {
    const err = new Error('تسجيل الدخول عبر Facebook غير مُفعّل على الخادم بعد');
    err.status = 503;
    err.expose = true;
    throw err;
  }

  const res = await fetch(
    `https://graph.facebook.com/me?fields=id,name,email&access_token=${encodeURIComponent(accessToken)}`,
  );
  if (!res.ok) {
    const err = new Error('رمز تسجيل الدخول عبر Facebook غير صالح');
    err.status = 401;
    err.expose = true;
    throw err;
  }
  const payload = await res.json();
  if (!payload.email) {
    const err = new Error('لم نتمكن من الحصول على بريدك الإلكتروني من Facebook');
    err.status = 400;
    err.expose = true;
    throw err;
  }
  return { email: payload.email, name: payload.name || payload.email.split('@')[0], emailVerified: true };
}
