import { Router } from 'express';
import { listBooks, findBookById, toPublicBook } from '../models/books.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const booksRouter = Router();

booksRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const { search = '', category = '', page = '1', pageSize = '24' } = req.query;
    const { rows, total } = listBooks({
      search: String(search),
      category: String(category),
      page: Number(page) || 1,
      pageSize: Number(pageSize) || 24,
    });
    res.json({ books: rows.map(toPublicBook), total });
  }),
);

booksRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const book = findBookById(req.params.id);
    if (!book) return res.status(404).json({ message: 'الكتاب غير موجود' });
    res.json({ book: toPublicBook(book) });
  }),
);
