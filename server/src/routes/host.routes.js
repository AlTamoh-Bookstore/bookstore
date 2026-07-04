import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { uploadBookAssets } from '../middleware/upload.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  listBooks,
  findBookById,
  createBook,
  updateBook,
  deleteBook,
  toPublicBook,
} from '../models/books.js';
import { listOrders, updateOrderStatus, toPublicOrder } from '../models/orders.js';

export const hostRouter = Router();

hostRouter.use(requireAuth, requireRole('host'));

function handleValidation(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(422).json({ message: result.array()[0].msg, errors: result.array() });
  }
  return next();
}

function fileUrl(req, filename) {
  return `${req.protocol}://${req.get('host')}/uploads/${filename}`;
}

hostRouter.get(
  '/books',
  asyncHandler(async (req, res) => {
    const { search = '', category = '', page = '1', pageSize = '10' } = req.query;
    const { rows, total } = listBooks({
      search: String(search),
      category: String(category),
      page: Number(page) || 1,
      pageSize: Number(pageSize) || 10,
      hostId: req.user.id,
    });
    res.json({ books: rows.map(toPublicBook), total });
  }),
);

hostRouter.post(
  '/books',
  uploadBookAssets,
  [
    body('title').trim().notEmpty().withMessage('عنوان الكتاب مطلوب'),
    body('author').trim().notEmpty().withMessage('اسم المؤلف مطلوب'),
    body('price').isFloat({ gt: 0 }).withMessage('السعر يجب أن يكون رقماً أكبر من صفر'),
  ],
  handleValidation,
  asyncHandler(async (req, res) => {
    const { title, author, category = 'روايات', price, stock = 0, description = '' } = req.body;
    const cover = req.files?.cover?.[0];
    const file = req.files?.file?.[0];

    const book = createBook({
      host_id: req.user.id,
      title: title.trim(),
      author: author.trim(),
      category,
      price: Number(price),
      stock: Number(stock) || 0,
      description: description.trim() || 'لا يوجد وصف بعد لهذا الكتاب.',
      cover_url: cover ? fileUrl(req, cover.filename) : null,
      file_url: file ? fileUrl(req, file.filename) : null,
      file_name: file ? file.originalname : null,
    });
    res.status(201).json({ book: toPublicBook(book) });
  }),
);

hostRouter.put(
  '/books/:id',
  uploadBookAssets,
  [
    body('title').trim().notEmpty().withMessage('عنوان الكتاب مطلوب'),
    body('author').trim().notEmpty().withMessage('اسم المؤلف مطلوب'),
    body('price').isFloat({ gt: 0 }).withMessage('السعر يجب أن يكون رقماً أكبر من صفر'),
  ],
  handleValidation,
  asyncHandler(async (req, res) => {
    const existing = findBookById(req.params.id);
    if (!existing || existing.host_id !== req.user.id) {
      return res.status(404).json({ message: 'الكتاب غير موجود' });
    }
    const { title, author, category, price, stock, description } = req.body;
    const cover = req.files?.cover?.[0];
    const file = req.files?.file?.[0];

    const book = updateBook(req.params.id, {
      title: title.trim(),
      author: author.trim(),
      category,
      price: Number(price),
      stock: Number(stock) || 0,
      description: description?.trim() || existing.description,
      cover_url: cover ? fileUrl(req, cover.filename) : null,
      file_url: file ? fileUrl(req, file.filename) : null,
      file_name: file ? file.originalname : null,
    });
    res.json({ book: toPublicBook(book) });
  }),
);

hostRouter.delete(
  '/books/:id',
  asyncHandler(async (req, res) => {
    const existing = findBookById(req.params.id);
    if (!existing || existing.host_id !== req.user.id) {
      return res.status(404).json({ message: 'الكتاب غير موجود' });
    }
    deleteBook(req.params.id);
    res.status(204).end();
  }),
);

hostRouter.get(
  '/orders',
  asyncHandler(async (req, res) => {
    const orders = listOrders({ hostId: req.user.id });
    res.json({ orders: orders.map(toPublicOrder) });
  }),
);

hostRouter.patch(
  '/orders/:id/status',
  [body('status').notEmpty()],
  handleValidation,
  asyncHandler(async (req, res) => {
    const order = updateOrderStatus(req.params.id, req.body.status);
    if (!order) return res.status(404).json({ message: 'الطلب غير موجود' });
    res.json({ order: toPublicOrder(order) });
  }),
);
