import { db } from '../db/connection.js';

export function createOrder({ id, userId, name, phone, city, address, subtotal, shipping, total, currency, items }) {
  const insertOrder = db.prepare(`
    INSERT INTO orders (id, user_id, name, phone, city, address, subtotal, shipping, total, currency)
    VALUES (@id, @userId, @name, @phone, @city, @address, @subtotal, @shipping, @total, @currency)
  `);
  const insertItem = db.prepare(`
    INSERT INTO order_items (order_id, book_id, title, category, qty, price)
    VALUES (@order_id, @book_id, @title, @category, @qty, @price)
  `);
  const insertMany = db.transaction(() => {
    insertOrder.run({ id, userId, name, phone, city, address, subtotal, shipping, total, currency });
    for (const item of items) {
      insertItem.run({ order_id: id, book_id: item.bookId, title: item.title, category: item.category, qty: item.qty, price: item.price });
    }
  });
  insertMany();
  return getOrderById(id);
}

export function getOrderById(id) {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  if (!order) return null;
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id);
  return { ...order, items };
}

export function listOrders({ userId, hostId } = {}) {
  let rows;
  if (hostId) {
    rows = db.prepare(`
      SELECT DISTINCT o.* FROM orders o
      JOIN order_items oi ON oi.order_id = o.id
      JOIN books b ON b.id = oi.book_id
      WHERE b.host_id = ?
      ORDER BY o.created_at DESC
    `).all(hostId);
  } else if (userId) {
    rows = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(userId);
  } else {
    rows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
  }
  return rows.map((o) => ({ ...o, items: db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(o.id) }));
}

export function updateOrderStatus(id, status) {
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
  return getOrderById(id);
}

export function updatePaymentStatus(id, { provider, status }) {
  db.prepare('UPDATE orders SET payment_provider = ?, payment_status = ? WHERE id = ?').run(provider, status, id);
  return getOrderById(id);
}

export function toPublicOrder(o) {
  return {
    id: o.id,
    name: o.name,
    phone: o.phone,
    city: o.city,
    address: o.address,
    subtotal: o.subtotal,
    shipping: o.shipping,
    total: o.total,
    currency: o.currency,
    status: o.status,
    paymentProvider: o.payment_provider,
    paymentStatus: o.payment_status,
    createdAt: o.created_at,
    items: o.items.map((i) => ({ id: i.id, bookId: i.book_id, title: i.title, category: i.category, qty: i.qty, price: i.price })),
  };
}
