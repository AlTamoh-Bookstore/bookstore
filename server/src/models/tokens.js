import { randomUUID } from 'node:crypto';
import { db } from '../db/connection.js';

const EMAIL_TOKEN_TTL_HOURS = 24;

export function createEmailToken(userId, purpose) {
  const token = randomUUID();
  const expiresAt = new Date(Date.now() + EMAIL_TOKEN_TTL_HOURS * 60 * 60 * 1000).toISOString();
  db.prepare('INSERT INTO email_tokens (token, user_id, purpose, expires_at) VALUES (?, ?, ?, ?)')
    .run(token, userId, purpose, expiresAt);
  return token;
}

export function consumeEmailToken(token, purpose) {
  const row = db.prepare('SELECT * FROM email_tokens WHERE token = ? AND purpose = ?').get(token, purpose);
  if (!row) return null;
  db.prepare('DELETE FROM email_tokens WHERE token = ?').run(token);
  if (new Date(row.expires_at).getTime() < Date.now()) return null;
  return row;
}

export function storeRefreshToken(token, userId, expiresAt) {
  db.prepare('INSERT INTO refresh_tokens (token, user_id, expires_at) VALUES (?, ?, ?)')
    .run(token, userId, expiresAt.toISOString());
}

export function findRefreshToken(token) {
  return db.prepare('SELECT * FROM refresh_tokens WHERE token = ? AND revoked = 0').get(token);
}

export function revokeRefreshToken(token) {
  db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE token = ?').run(token);
}
