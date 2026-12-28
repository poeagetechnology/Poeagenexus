import multer from 'multer';
import { MAX_RESUME_BYTES } from '../services/resumeFile.js';
import { HttpError } from '../utils/errors.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_RESUME_BYTES, files: 1, fields: 60, fieldSize: 20_000, parts: 61 },
}).single('resume');

export function resumeUpload(req, res, next) {
  upload(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      const message = err.code === 'LIMIT_FILE_SIZE' ? 'The résumé must be 4 MB or smaller.' : 'The upload could not be read. Please attach one file.';
      return next(new HttpError(422, 'Please check the highlighted fields.', { fields: { resume: message } }));
    }
    next(new HttpError(400, 'The upload could not be read.'));
  });
}
