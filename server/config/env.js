import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..');

export const env = {
  PORT: Number(process.env.PORT || 3000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET || 'vijay-event-dev-secret-change-me',
  DB_PATH: path.resolve(ROOT_DIR, process.env.DB_PATH || './data/vijay_event.db'),
  UPLOAD_DIR: path.resolve(ROOT_DIR, process.env.UPLOAD_DIR || './uploads'),
  ROOT_DIR,
  DEFAULT_ADMIN_EMAIL: process.env.DEFAULT_ADMIN_EMAIL || 'mayankyadav637841@gmail.com',
  DEFAULT_ADMIN_USERNAME: process.env.DEFAULT_ADMIN_USERNAME || 'vijayadmin',
  DEFAULT_ADMIN_MOBILE: process.env.DEFAULT_ADMIN_MOBILE || '9587300527',
  DEFAULT_ADMIN_PASSWORD: process.env.DEFAULT_ADMIN_PASSWORD || 'VijayEvent@2026!',
  SITE_URL: process.env.SITE_URL || 'http://localhost:3000'
};
