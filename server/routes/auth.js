import express from 'express';
import rateLimit from 'express-rate-limit';
import { queryOne, execute } from '../db/database.js';
import { verifyPassword, hashPassword, generateToken, sha256 } from '../utils/crypto.js';
import { ADMIN_COOKIE_NAME, signAdminToken, requireAdmin } from '../middleware/auth.js';
import { logActivity } from '../utils/logger.js';
import { env } from '../config/env.js';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: { error: 'Too many authentication attempts. Please try again later.' }
});

router.post('/login', authLimiter, (req, res) => {
  const { identifier, password } = req.body || {};
  if (!identifier || !password) {
    return res.status(400).json({ error: 'Username or email and password are required.' });
  }

  const trimmed = String(identifier).trim().toLowerCase();
  const admin = queryOne(
    'SELECT * FROM admin_users WHERE LOWER(username) = ? OR LOWER(email) = ?',
    [trimmed, trimmed]
  );

  if (!admin || !verifyPassword(String(password), admin.password_hash)) {
    logActivity({
      adminUsername: trimmed,
      action: 'LOGIN_FAILED',
      details: 'Invalid credentials',
      ipAddress: req.ip
    });
    return res.status(401).json({ error: 'Invalid credentials.' });
  }

  execute("UPDATE admin_users SET last_login = datetime('now') WHERE id = ?", [admin.id]);

  const token = signAdminToken(admin);
  res.cookie(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    maxAge: 12 * 60 * 60 * 1000
  });

  logActivity({
    adminId: admin.id,
    adminUsername: admin.username,
    action: 'LOGIN_SUCCESS',
    details: 'Admin logged in',
    ipAddress: req.ip
  });

  return res.json({
    admin: {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      full_name: admin.full_name,
      role: admin.role,
      last_login: admin.last_login
    }
  });
});

router.post('/logout', (req, res) => {
  res.clearCookie(ADMIN_COOKIE_NAME);
  res.json({ ok: true });
});

router.get('/me', requireAdmin, (req, res) => {
  res.json({ admin: req.admin });
});

router.post('/forgot-password', authLimiter, (req, res) => {
  const { identifier, email } = req.body || {};
  const lookup = String(identifier || email || '').trim();
  if (!lookup) {
    return res.status(400).json({ error: 'Registered email or mobile number is required.' });
  }

  const normalizedEmail = lookup.toLowerCase();
  const normalizedPhone = lookup.replace(/[^\d+]/g, '');
  const shortPhone = normalizedPhone.replace(/^\+?91/, '');

  const admin = queryOne(
    "SELECT id, username, email, mobile_number FROM admin_users WHERE LOWER(email) = ? OR (mobile_number != '' AND (mobile_number = ? OR REPLACE(mobile_number, '+91', '') = ?))",
    [normalizedEmail, normalizedPhone || lookup, shortPhone || lookup]
  );

  if (admin) {
    const rawToken = generateToken(24);
    const tokenHash = sha256(rawToken);
    const expires = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    execute(
      'UPDATE admin_users SET reset_token_hash = ?, reset_token_expires = ? WHERE id = ?',
      [tokenHash, expires, admin.id]
    );

    logActivity({
      adminId: admin.id,
      adminUsername: admin.username,
      action: 'PASSWORD_RESET_REQUESTED',
      details: `Reset token generated for ${lookup}`,
      ipAddress: req.ip
    });

    console.log(`[VIJAY EVENT ADMIN] Password reset token for ${admin.email} (${admin.mobile_number || 'no mobile'}): ${rawToken}`);

    if (env.NODE_ENV !== 'production') {
      return res.json({
        message: 'If a matching admin email or mobile number exists, a reset token has been generated.',
        devResetToken: rawToken
      });
    }
  }

  return res.json({
    message: 'If a matching admin email or mobile number exists, a reset token has been generated (check server logs if SMTP/SMS is not configured).'
  });
});

router.post('/reset-password', authLimiter, (req, res) => {
  const { token, newPassword } = req.body || {};
  if (!token || !newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ error: 'Valid token and a new password (min 8 chars) are required.' });
  }

  const tokenHash = sha256(String(token).trim());
  const admin = queryOne(
    'SELECT id, username, reset_token_expires FROM admin_users WHERE reset_token_hash = ?',
    [tokenHash]
  );

  if (!admin || !admin.reset_token_expires || new Date(admin.reset_token_expires) < new Date()) {
    return res.status(400).json({ error: 'Reset token is invalid or expired.' });
  }

  execute(
    "UPDATE admin_users SET password_hash = ?, reset_token_hash = NULL, reset_token_expires = NULL, updated_at = datetime('now') WHERE id = ?",
    [hashPassword(String(newPassword)), admin.id]
  );

  logActivity({
    adminId: admin.id,
    adminUsername: admin.username,
    action: 'PASSWORD_RESET_COMPLETED',
    details: 'Password updated via reset token',
    ipAddress: req.ip
  });

  res.json({ ok: true, message: 'Password has been reset. You can now sign in.' });
});

router.post('/change-password', requireAdmin, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ error: 'Current password and new password (min 8 characters) are required.' });
  }

  const admin = queryOne('SELECT * FROM admin_users WHERE id = ?', [req.admin.id]);
  if (!admin || !verifyPassword(String(currentPassword), admin.password_hash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }

  execute(
    "UPDATE admin_users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?",
    [hashPassword(String(newPassword)), admin.id]
  );

  logActivity({
    adminId: admin.id,
    adminUsername: admin.username,
    action: 'PASSWORD_CHANGED',
    details: 'Admin changed account password',
    ipAddress: req.ip
  });

  res.json({ ok: true, message: 'Password updated successfully.' });
});

export default router;
