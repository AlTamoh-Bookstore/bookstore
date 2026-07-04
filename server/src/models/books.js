import { db } from '../db/connection.js';

export function listBooks({ search = '', category = '', page = 1, pageSize = 24, hostId } = {}) {
  const clauses = [];
  const params = {};

  if (search) {
    clauses.push('(title LIKE @search OR author LIKE @search)');
    params.search = `%${search}%`;
  }
  if (category && category !== 'الكل') {
    clauses.push('category = @category');
    params.category = category;
  }
  if (hostId) {
    clauses.push('host_id = @hostId');
    params.hostId = hostId;
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const total = db.prepare(`SELECT COUNT(*) AS n FROM books ${where}`).get(params).n;

  const offset = (page - 1) * pageSize;
  const rows = db
    .prepare(`SELECT * FROM books ${where} ORDER BY created_at DESC LIMIT @limit OFFSET @offset`)
    .all({ ...params, limit: pageSize, offset });

  return { rows, total, page, pageSize };
}

export function findBookById(id) {
  return db.prepare('SELECT * FROM books WHERE id = ?').get(id);
}

export function createBook(data) {
  const info = db.prepare(`
    INSERT INTO books (host_id, title, author, category, price, stock, description, cover_url, file_url, file_name)
    VALUES (@host_id, @title, @author, @category, @price, @stock, @description, @cover_url, @file_url, @file_name)
  `).run(data);
  return findBookById(info.lastInsertRowid);
}

export function updateBook(id, data) {
  db.prepare(`
    UPDATE books SET
      title = @title, author = @author, category = @category, price = @price,
      stock = @stock, description = @description,
      cover_url = COALESCE(@cover_url, cover_url),
      file_url = COALESCE(@file_url, file_url),
      file_name = COALESCE(@file_name, file_name)
    WHERE id = @id
  `).run({ ...data, id });
  return findBookById(id);
}

export function deleteBook(id) {
  db.prepare('DELETE FROM books WHERE id = ?').run(id);
}

export function toPublicBook(b) {
  return {
    id: b.id,
    title: b.title,
    author: b.author,
    category: b.category,
    price: b.price,
    stock: b.stock,
    description: b.description,
    coverUrl: b.cover_url,
    fileUrl: b.file_url,
    fileName: b.file_name,
    hostId: b.host_id,
    createdAt: b.created_at,
  };
}
