import { db } from '../db/connection.js';

export function findUserByEmail(email) {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
}

export function findUserById(id) {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

export function createUser({ name, email, passwordHash, role, emailVerified = false, authProvider = 'password' }) {
  const info = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, email_verified, auth_provider)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(name, email.toLowerCase(), passwordHash, role, emailVerified ? 1 : 0, authProvider);
  return findUserById(info.lastInsertRowid);
}

export function markEmailVerified(userId) {
  db.prepare('UPDATE users SET email_verified = 1 WHERE id = ?').run(userId);
}

export function updatePassword(userId, passwordHash) {
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, userId);
}

export function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    emailVerified: Boolean(user.email_verified),
    authProvider: user.auth_provider,
  };
}
