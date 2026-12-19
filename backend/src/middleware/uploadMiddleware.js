import multer from 'multer';
import { AppError } from '../utils/AppError.js';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 5,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(new AppError('Only JPEG, PNG, and WebP images are allowed.', 400));
      return;
    }
    cb(null, true);
  },
});

export function handleProductImageUpload(req, res, next) {
  const middleware = upload.array('images', 5);
  middleware(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new AppError('Each image must be 5 MB or smaller.', 400));
      }
      if (err.code === 'LIMIT_FILE_COUNT') {
        return next(new AppError('You can upload up to 5 images at once.', 400));
      }
      return next(new AppError(err.message, 400));
    }
    return next(err);
  });
}
