import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { env } from '../config/env.js';

const IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml'
]);

const VIDEO_MIMES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime'
]);

const ALLOWED_EXTS = new Set([
  '.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.mp4', '.webm', '.mov'
]);

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

const storage = multer.diskStorage({
  destination(req, file, cb) {
    const isVideo = VIDEO_MIMES.has(file.mimetype);
    const subDir = isVideo ? 'videos' : 'images';
    const target = path.join(env.UPLOAD_DIR, subDir);
    ensureDir(target);
    cb(null, target);
  },
  filename(req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, safeName);
  }
});

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  const validMime = IMAGE_MIMES.has(file.mimetype) || VIDEO_MIMES.has(file.mimetype);
  if (!validMime || !ALLOWED_EXTS.has(ext)) {
    return cb(new Error('Unsupported file type. Allowed: JPG, PNG, WEBP, GIF, SVG, MP4, WEBM, MOV.'));
  }
  cb(null, true);
}

export const uploadMedia = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50 MB max
  }
});

export function getMediaType(mimeType) {
  return VIDEO_MIMES.has(mimeType) ? 'video' : 'image';
}
