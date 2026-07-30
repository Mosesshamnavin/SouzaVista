import multer from 'multer';
import path from 'path';
import { env } from '../config/env';
import { AppError } from './error-handler';
import crypto from 'crypto';

/**
 * Multer configuration for local file uploads.
 *
 * In production, this would be swapped for multer-s3:
 *   import multerS3 from 'multer-s3';
 *   import { S3Client } from '@aws-sdk/client-s3';
 *   const s3 = new S3Client({ region: env.AWS_S3_REGION });
 *   const storage = multerS3({
 *     s3, bucket: env.AWS_S3_BUCKET,
 *     key: (req, file, cb) => cb(null, `properties/${Date.now()}-${file.originalname}`)
 *   });
 *
 * The rest of the code (routes, controllers, DB URLs) would remain the same —
 * only the storage backend changes. URLs would point to the S3 bucket instead of /uploads/.
 */
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, env.UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = crypto.randomUUID();
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (_req: Express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Only JPEG, PNG, WebP, and AVIF images are allowed', 400));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.MAX_FILE_SIZE,
    files: 10, // max 10 images per upload
  },
});
