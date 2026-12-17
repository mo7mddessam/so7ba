import multer from 'multer';
import { httpError } from '../utils/httpError.js';

const single = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
}).single('image');

export function uploadImage(req, res, next) {
  single(req, res, (err) => (err ? next(httpError(400, err.message)) : next()));
}
