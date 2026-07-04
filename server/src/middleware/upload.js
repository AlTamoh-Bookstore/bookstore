import multer from 'multer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = path.resolve(__dirname, '../../uploads');

const ALLOWED_COVER_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_FILE_TYPES = new Set(['application/pdf', 'application/epub+zip']);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${randomUUID()}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  if (file.fieldname === 'cover' && !ALLOWED_COVER_TYPES.has(file.mimetype)) {
    return cb(new Error('صيغة الغلاف يجب أن تكون JPG أو PNG أو WEBP'));
  }
  if (file.fieldname === 'file' && !ALLOWED_FILE_TYPES.has(file.mimetype) && !file.originalname.match(/\.epub$/i)) {
    return cb(new Error('صيغة الملف الرقمي يجب أن تكون PDF أو EPUB'));
  }
  cb(null, true);
}

export const uploadBookAssets = multer({
  storage,
  fileFilter,
  limits: { fileSize: 60 * 1024 * 1024 }, // 60MB ceiling covers cover images + ebook files
}).fields([
  { name: 'cover', maxCount: 1 },
  { name: 'file', maxCount: 1 },
]);
