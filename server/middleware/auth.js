import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { queryOne } from '../db/database.js';

export const ADMIN_COOKIE_NAME = 've_admin_token';

export function signAdminToken(admin) {
  return jwt.sign(
    { id: admin.id, username: admin.username, role: admin.role },
    env.JWT_SECRET,
    { expiresIn: '12h' }
  );
}

export function extractToken(req) {
  if (req.cookies && req.cookies[ADMIN_COOKIE_NAME]) {
    return req.cookies[ADMIN_COOKIE_NAME];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  return null;
}

export function requireAdmin(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    const admin = queryOne(
      'SELECT id, username, email, full_name, mobile_number, role, last_login FROM admin_users WHERE id = ?',
      [payload.id]
    );
    if (!admin) {
      return res.status(401).json({ error: 'Invalid session' });
    }
    req.admin = admin;
    next();
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid' });
  }
}

export function optionalAdmin(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    req.admin = null;
    return next();
  }
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    const admin = queryOne(
      'SELECT id, username, email, full_name, role FROM admin_users WHERE id = ?',
      [payload.id]
    );
    req.admin = admin || null;
  } catch {
    req.admin = null;
  }
  next();
}
