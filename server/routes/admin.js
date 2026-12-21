import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { queryAll, queryOne, execute } from '../db/database.js';
import { requireAdmin } from '../middleware/auth.js';
import { uploadMedia, getMediaType } from '../middleware/upload.js';
import { logActivity } from '../utils/logger.js';
import { env } from '../config/env.js';

const router = express.Router();
router.use(requireAdmin);

const ALLOWED_STATUSES = new Set(['New', 'Pending', 'Contacted', 'Confirmed', 'Completed', 'Cancelled']);

function parseJsonSafe(str, fallback) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

// 1. Dashboard Overview
router.get('/dashboard', (req, res) => {
  const totalEnquiries = queryOne('SELECT COUNT(*) AS count FROM enquiries')?.count || 0;
  const newEnquiries = queryOne("SELECT COUNT(*) AS count FROM enquiries WHERE status = 'New'")?.count || 0;
  const totalBookings = queryOne('SELECT COUNT(*) AS count FROM bookings')?.count || 0;
  const pendingBookings = queryOne("SELECT COUNT(*) AS count FROM bookings WHERE status IN ('New', 'Pending', 'Contacted')")?.count || 0;
  const confirmedBookings = queryOne("SELECT COUNT(*) AS count FROM bookings WHERE status = 'Confirmed'")?.count || 0;

  const recentEnquiries = queryAll(
    'SELECT id, customer_name, mobile_number, event_type, event_date, event_city, source, status, created_at FROM enquiries ORDER BY id DESC LIMIT 6'
  );
  const recentActivity = queryAll(
    'SELECT id, admin_username, action, entity_type, details, created_at FROM activity_logs ORDER BY id DESC LIMIT 10'
  );

  res.json({
    stats: { totalEnquiries, newEnquiries, totalBookings, pendingBookings, confirmedBookings },
    recentEnquiries,
    recentActivity
  });
});

// 2. Site Settings (WhatsApp, Contact, Header, Footer, Appearance, SEO Global, Security)
router.get('/settings', (req, res) => {
  const rows = queryAll('SELECT * FROM site_settings');
  const settings = {};
  for (const r of rows) {
    settings[r.key] = {
      value: parseJsonSafe(r.value_json, {}),
      draft: parseJsonSafe(r.draft_json || r.value_json, {}),
      category: r.category,
      updated_at: r.updated_at
    };
  }
  res.json({ settings });
});

router.put('/settings/:key', (req, res) => {
  const { key } = req.params;
  const { data, publish = true, category = 'general' } = req.body || {};
  if (!data || typeof data !== 'object') {
    return res.status(400).json({ error: 'Settings payload object is required.' });
  }

  const json = JSON.stringify(data);
  const existing = queryOne('SELECT key, value_json FROM site_settings WHERE key = ?', [key]);

  if (!existing) {
    execute(
      'INSERT INTO site_settings (key, value_json, draft_json, category) VALUES (?, ?, ?, ?)',
      [key, json, json, category]
    );
  } else if (publish) {
    execute(
      "UPDATE site_settings SET value_json = ?, draft_json = ?, updated_at = datetime('now') WHERE key = ?",
      [json, json, key]
    );
  } else {
    execute(
      "UPDATE site_settings SET draft_json = ?, updated_at = datetime('now') WHERE key = ?",
      [json, key]
    );
  }

  logActivity({
    adminId: req.admin.id,
    adminUsername: req.admin.username,
    action: publish ? 'SETTINGS_PUBLISHED' : 'SETTINGS_DRAFT_SAVED',
    entityType: 'site_settings',
    entityId: key,
    details: `Updated ${key} settings`,
    ipAddress: req.ip
  });

  res.json({ ok: true, published: Boolean(publish) });
});

router.post('/settings/:key/publish', (req, res) => {
  const { key } = req.params;
  const row = queryOne('SELECT * FROM site_settings WHERE key = ?', [key]);
  if (!row) return res.status(404).json({ error: 'Setting not found' });

  execute(
    "UPDATE site_settings SET value_json = COALESCE(draft_json, value_json), updated_at = datetime('now') WHERE key = ?",
    [key]
  );

  logActivity({
    adminId: req.admin.id,
    adminUsername: req.admin.username,
    action: 'SETTINGS_PUBLISHED',
    entityType: 'site_settings',
    entityId: key,
    details: `Published draft for ${key}`,
    ipAddress: req.ip
  });

  res.json({ ok: true });
});

// 3. Pages & SEO Management
router.get('/pages', (req, res) => {
  const pages = queryAll('SELECT * FROM pages ORDER BY id ASC');
  res.json({ pages });
});

router.put('/pages/:id', (req, res) => {
  const { title, seo_title, seo_description, og_image, is_published } = req.body || {};
  execute(
    `UPDATE pages SET
      title = COALESCE(?, title),
      seo_title = COALESCE(?, seo_title),
      seo_description = COALESCE(?, seo_description),
      og_image = COALESCE(?, og_image),
      is_published = COALESCE(?, is_published),
      updated_at = datetime('now')
     WHERE id = ?`,
    [title ?? null, seo_title ?? null, seo_description ?? null, og_image ?? null, is_published === undefined ? null : (is_published ? 1 : 0), req.params.id]
  );

  logActivity({
    adminId: req.admin.id,
    adminUsername: req.admin.username,
    action: 'PAGE_UPDATED',
    entityType: 'pages',
    entityId: req.params.id,
    details: `Updated page SEO/metadata`,
    ipAddress: req.ip
  });

  res.json({ ok: true });
});

// 4. Page Sections (Home, About, Add/Edit/Delete/Reorder/Draft/Publish)
router.get('/pages/:id/sections', (req, res) => {
  const sections = queryAll(
    'SELECT * FROM page_sections WHERE page_id = ? ORDER BY sort_order ASC, id ASC',
    [req.params.id]
  ).map((s) => ({
    ...s,
    is_visible: Boolean(s.is_visible),
    content: parseJsonSafe(s.content_json, {}),
    draft: parseJsonSafe(s.draft_json || s.content_json, {})
  }));
  res.json({ sections });
});

router.post('/pages/:id/sections', (req, res) => {
  const { section_key, layout_type = 'rich_text', title, subtitle = '', content = {}, is_visible = true } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Section title is required.' });

  const maxSort = queryOne('SELECT MAX(sort_order) AS m FROM page_sections WHERE page_id = ?', [req.params.id])?.m || 0;
  const key = section_key || `custom_${Date.now()}`;
  const json = JSON.stringify(content);

  const result = execute(
    `INSERT INTO page_sections (page_id, section_key, layout_type, title, subtitle, content_json, draft_json, is_visible, sort_order, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')`,
    [req.params.id, key, layout_type, title, subtitle, json, json, is_visible ? 1 : 0, maxSort + 1]
  );

  logActivity({
    adminId: req.admin.id,
    adminUsername: req.admin.username,
    action: 'SECTION_CREATED',
    entityType: 'page_sections',
    entityId: result.lastInsertRowid,
    details: `Added section "${title}"`,
    ipAddress: req.ip
  });

  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) });
});

router.put('/sections/:id', (req, res) => {
  const { title, subtitle, content, is_visible, sort_order, publish = true } = req.body || {};
  const existing = queryOne('SELECT * FROM page_sections WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Section not found.' });

  const contentJson = content !== undefined ? JSON.stringify(content) : existing.draft_json || existing.content_json;

  if (publish) {
    execute(
      `UPDATE page_sections SET
        title = COALESCE(?, title),
        subtitle = COALESCE(?, subtitle),
        content_json = ?,
        draft_json = ?,
        is_visible = COALESCE(?, is_visible),
        sort_order = COALESCE(?, sort_order),
        status = 'published',
        updated_at = datetime('now')
       WHERE id = ?`,
      [
        title ?? null,
        subtitle ?? null,
        contentJson,
        contentJson,
        is_visible === undefined ? null : (is_visible ? 1 : 0),
        sort_order ?? null,
        req.params.id
      ]
    );
  } else {
    execute(
      `UPDATE page_sections SET
        title = COALESCE(?, title),
        subtitle = COALESCE(?, subtitle),
        draft_json = ?,
        is_visible = COALESCE(?, is_visible),
        sort_order = COALESCE(?, sort_order),
        status = 'draft',
        updated_at = datetime('now')
       WHERE id = ?`,
      [
        title ?? null,
        subtitle ?? null,
        contentJson,
        is_visible === undefined ? null : (is_visible ? 1 : 0),
        sort_order ?? null,
        req.params.id
      ]
    );
  }

  logActivity({
    adminId: req.admin.id,
    adminUsername: req.admin.username,
    action: publish ? 'SECTION_PUBLISHED' : 'SECTION_DRAFT_SAVED',
    entityType: 'page_sections',
    entityId: req.params.id,
    details: `${publish ? 'Published' : 'Saved draft for'} section "${title || existing.title}"`,
    ipAddress: req.ip
  });

  res.json({ ok: true });
});

router.post('/sections/:id/publish', (req, res) => {
  const existing = queryOne('SELECT * FROM page_sections WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Section not found.' });

  execute(
    "UPDATE page_sections SET content_json = COALESCE(draft_json, content_json), status = 'published', updated_at = datetime('now') WHERE id = ?",
    [req.params.id]
  );

  res.json({ ok: true });
});

router.put('/pages/:id/sections/reorder', (req, res) => {
  const { orderedIds } = req.body || {};
  if (!Array.isArray(orderedIds)) return res.status(400).json({ error: 'orderedIds array required.' });

  orderedIds.forEach((id, index) => {
    execute('UPDATE page_sections SET sort_order = ? WHERE id = ? AND page_id = ?', [index + 1, id, req.params.id]);
  });

  logActivity({
    adminId: req.admin.id,
    adminUsername: req.admin.username,
    action: 'SECTIONS_REORDERED',
    entityType: 'pages',
    entityId: req.params.id,
    details: 'Reordered page sections',
    ipAddress: req.ip
  });

  res.json({ ok: true });
});

router.delete('/sections/:id', (req, res) => {
  execute('DELETE FROM page_sections WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

// 5. Services Management
router.get('/services', (req, res) => {
  const services = queryAll('SELECT * FROM services ORDER BY sort_order ASC, id ASC').map((s) => ({
    ...s,
    gallery_images: parseJsonSafe(s.gallery_images_json, []),
    is_available: Boolean(s.is_available),
    is_featured: Boolean(s.is_featured)
  }));
  res.json({ services });
});

router.post('/services', (req, res) => {
  const { name, slug, short_description = '', description = '', cover_image = '', gallery_images = [], video_url = '', safety_notes = '', is_available = true, is_featured = false } = req.body || {};
  if (!name) return res.status(400).json({ error: 'Service name is required.' });

  const finalSlug = (slug || name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const maxSort = queryOne('SELECT MAX(sort_order) AS m FROM services')?.m || 0;

  const result = execute(
    `INSERT INTO services (slug, name, short_description, description, cover_image, gallery_images_json, video_url, safety_notes, is_available, is_featured, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [finalSlug, name, short_description, description, cover_image, JSON.stringify(gallery_images), video_url, safety_notes, is_available ? 1 : 0, is_featured ? 1 : 0, maxSort + 1]
  );

  logActivity({ adminId: req.admin.id, adminUsername: req.admin.username, action: 'SERVICE_CREATED', entityType: 'services', entityId: result.lastInsertRowid, details: `Created service "${name}"`, ipAddress: req.ip });
  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) });
});

router.put('/services/:id', (req, res) => {
  const { name, short_description, description, cover_image, gallery_images, video_url, safety_notes, is_available, is_featured, sort_order } = req.body || {};
  execute(
    `UPDATE services SET
      name = COALESCE(?, name),
      short_description = COALESCE(?, short_description),
      description = COALESCE(?, description),
      cover_image = COALESCE(?, cover_image),
      gallery_images_json = COALESCE(?, gallery_images_json),
      video_url = COALESCE(?, video_url),
      safety_notes = COALESCE(?, safety_notes),
      is_available = COALESCE(?, is_available),
      is_featured = COALESCE(?, is_featured),
      sort_order = COALESCE(?, sort_order),
      updated_at = datetime('now')
     WHERE id = ?`,
    [
      name ?? null,
      short_description ?? null,
      description ?? null,
      cover_image ?? null,
      gallery_images !== undefined ? JSON.stringify(gallery_images) : null,
      video_url ?? null,
      safety_notes ?? null,
      is_available === undefined ? null : (is_available ? 1 : 0),
      is_featured === undefined ? null : (is_featured ? 1 : 0),
      sort_order ?? null,
      req.params.id
    ]
  );
  logActivity({ adminId: req.admin.id, adminUsername: req.admin.username, action: 'SERVICE_UPDATED', entityType: 'services', entityId: req.params.id, details: `Updated service "${name || req.params.id}"`, ipAddress: req.ip });
  res.json({ ok: true });
});

router.delete('/services/:id', (req, res) => {
  execute('DELETE FROM services WHERE id = ?', [req.params.id]);
  logActivity({ adminId: req.admin.id, adminUsername: req.admin.username, action: 'SERVICE_DELETED', entityType: 'services', entityId: req.params.id, details: 'Deleted service', ipAddress: req.ip });
  res.json({ ok: true });
});

// 6. Gallery & Video Management
router.get('/gallery', (req, res) => {
  const items = queryAll('SELECT * FROM gallery_items ORDER BY sort_order ASC, id DESC');
  res.json({ items });
});

router.post('/gallery', (req, res) => {
  const { title, media_type = 'image', url, thumbnail_url = '', alt_text = '', category = 'Grand Entry', description = '', is_featured = false } = req.body || {};
  if (!title || !url) return res.status(400).json({ error: 'Title and media URL are required.' });

  const maxSort = queryOne('SELECT MAX(sort_order) AS m FROM gallery_items')?.m || 0;
  const result = execute(
    `INSERT INTO gallery_items (title, media_type, url, thumbnail_url, alt_text, category, description, is_featured, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [title, media_type === 'video' ? 'video' : 'image', url, thumbnail_url || url, alt_text || title, category, description, is_featured ? 1 : 0, maxSort + 1]
  );
  logActivity({ adminId: req.admin.id, adminUsername: req.admin.username, action: 'GALLERY_ADDED', entityType: 'gallery_items', entityId: result.lastInsertRowid, details: `Added ${media_type} "${title}"`, ipAddress: req.ip });
  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) });
});

router.put('/gallery/reorder', (req, res) => {
  const { orderedIds } = req.body || {};
  if (!Array.isArray(orderedIds)) return res.status(400).json({ error: 'orderedIds array required.' });
  orderedIds.forEach((id, idx) => {
    execute('UPDATE gallery_items SET sort_order = ? WHERE id = ?', [idx + 1, id]);
  });
  res.json({ ok: true });
});

router.put('/gallery/:id', (req, res) => {
  const { title, media_type, url, thumbnail_url, alt_text, category, description, is_featured, sort_order } = req.body || {};
  execute(
    `UPDATE gallery_items SET
      title = COALESCE(?, title),
      media_type = COALESCE(?, media_type),
      url = COALESCE(?, url),
      thumbnail_url = COALESCE(?, thumbnail_url),
      alt_text = COALESCE(?, alt_text),
      category = COALESCE(?, category),
      description = COALESCE(?, description),
      is_featured = COALESCE(?, is_featured),
      sort_order = COALESCE(?, sort_order)
     WHERE id = ?`,
    [title ?? null, media_type ?? null, url ?? null, thumbnail_url ?? null, alt_text ?? null, category ?? null, description ?? null, is_featured === undefined ? null : (is_featured ? 1 : 0), sort_order ?? null, req.params.id]
  );
  res.json({ ok: true });
});

router.delete('/gallery/:id', (req, res) => {
  execute('DELETE FROM gallery_items WHERE id = ?', [req.params.id]);
  logActivity({ adminId: req.admin.id, adminUsername: req.admin.username, action: 'GALLERY_DELETED', entityType: 'gallery_items', entityId: req.params.id, details: 'Removed gallery item', ipAddress: req.ip });
  res.json({ ok: true });
});

// 7. Team Management
router.get('/team', (req, res) => {
  res.json({ members: queryAll('SELECT * FROM team_members ORDER BY sort_order ASC, id ASC') });
});

router.post('/team', (req, res) => {
  const { name, role, bio = '', responsibilities = '', photo_url = '/uploads/placeholders/team-placeholder.svg', is_visible = true } = req.body || {};
  if (!name || !role) return res.status(400).json({ error: 'Name and role are required.' });
  const maxSort = queryOne('SELECT MAX(sort_order) AS m FROM team_members')?.m || 0;
  const result = execute(
    'INSERT INTO team_members (name, role, bio, responsibilities, photo_url, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [name, role, bio, responsibilities, photo_url, is_visible ? 1 : 0, maxSort + 1]
  );
  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) });
});

router.put('/team/:id', (req, res) => {
  const { name, role, bio, responsibilities, photo_url, is_visible, sort_order } = req.body || {};
  execute(
    `UPDATE team_members SET
      name = COALESCE(?, name),
      role = COALESCE(?, role),
      bio = COALESCE(?, bio),
      responsibilities = COALESCE(?, responsibilities),
      photo_url = COALESCE(?, photo_url),
      is_visible = COALESCE(?, is_visible),
      sort_order = COALESCE(?, sort_order),
      updated_at = datetime('now')
     WHERE id = ?`,
    [name ?? null, role ?? null, bio ?? null, responsibilities ?? null, photo_url ?? null, is_visible === undefined ? null : (is_visible ? 1 : 0), sort_order ?? null, req.params.id]
  );
  res.json({ ok: true });
});

router.delete('/team/:id', (req, res) => {
  execute('DELETE FROM team_members WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

// 8. Testimonials Management
router.get('/testimonials', (req, res) => {
  res.json({ testimonials: queryAll('SELECT * FROM testimonials ORDER BY sort_order ASC, id DESC') });
});

router.post('/testimonials', (req, res) => {
  const { client_name, event_type = 'Wedding', event_city = 'Rajasthan', quote, rating = 5, is_placeholder = false, is_visible = true } = req.body || {};
  if (!client_name || !quote) return res.status(400).json({ error: 'Client name and quote are required.' });
  const result = execute(
    'INSERT INTO testimonials (client_name, event_type, event_city, quote, rating, is_placeholder, is_visible) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [client_name, event_type, event_city, quote, Number(rating) || 5, is_placeholder ? 1 : 0, is_visible ? 1 : 0]
  );
  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) });
});

router.put('/testimonials/:id', (req, res) => {
  const { client_name, event_type, event_city, quote, rating, is_placeholder, is_visible } = req.body || {};
  execute(
    `UPDATE testimonials SET
      client_name = COALESCE(?, client_name),
      event_type = COALESCE(?, event_type),
      event_city = COALESCE(?, event_city),
      quote = COALESCE(?, quote),
      rating = COALESCE(?, rating),
      is_placeholder = COALESCE(?, is_placeholder),
      is_visible = COALESCE(?, is_visible)
     WHERE id = ?`,
    [client_name ?? null, event_type ?? null, event_city ?? null, quote ?? null, rating ?? null, is_placeholder === undefined ? null : (is_placeholder ? 1 : 0), is_visible === undefined ? null : (is_visible ? 1 : 0), req.params.id]
  );
  res.json({ ok: true });
});

router.delete('/testimonials/:id', (req, res) => {
  execute('DELETE FROM testimonials WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

// 9. Enquiry Management
router.get('/enquiries', (req, res) => {
  const { search = '', city = '', date = '', status = '' } = req.query;
  let sql = 'SELECT * FROM enquiries WHERE 1=1';
  const params = [];

  if (search) {
    sql += ' AND (customer_name LIKE ? OR mobile_number LIKE ? OR venue_name LIKE ? OR event_type LIKE ?)';
    const like = `%${search}%`;
    params.push(like, like, like, like);
  }
  if (city) {
    sql += ' AND event_city LIKE ?';
    params.push(`%${city}%`);
  }
  if (date) {
    sql += ' AND event_date = ?';
    params.push(date);
  }
  if (status) {
    sql += ' AND status = ?';
    params.push(status);
  }
  sql += ' ORDER BY id DESC';

  const enquiries = queryAll(sql, params).map((e) => ({
    ...e,
    required_services: parseJsonSafe(e.required_services_json, [])
  }));
  res.json({ enquiries });
});

router.put('/enquiries/:id', (req, res) => {
  const { status, internal_notes } = req.body || {};
  if (status && !ALLOWED_STATUSES.has(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }

  execute(
    `UPDATE enquiries SET
      status = COALESCE(?, status),
      internal_notes = COALESCE(?, internal_notes),
      updated_at = datetime('now')
     WHERE id = ?`,
    [status ?? null, internal_notes ?? null, req.params.id]
  );

  // Sync status/notes to linked booking if present
  if (status || internal_notes !== undefined) {
    execute(
      `UPDATE bookings SET
        status = COALESCE(?, status),
        internal_notes = COALESCE(?, internal_notes),
        updated_at = datetime('now')
       WHERE enquiry_id = ?`,
      [status ?? null, internal_notes ?? null, req.params.id]
    );
  }

  logActivity({
    adminId: req.admin.id,
    adminUsername: req.admin.username,
    action: 'ENQUIRY_UPDATED',
    entityType: 'enquiries',
    entityId: req.params.id,
    details: `Updated enquiry status to ${status || 'unchanged'}`,
    ipAddress: req.ip
  });

  res.json({ ok: true });
});

router.delete('/enquiries/:id', (req, res) => {
  execute('DELETE FROM enquiries WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

// 10. Booking Management
router.get('/bookings', (req, res) => {
  const { search = '', city = '', date = '', status = '' } = req.query;
  let sql = 'SELECT * FROM bookings WHERE 1=1';
  const params = [];

  if (search) {
    sql += ' AND (customer_name LIKE ? OR booking_ref LIKE ? OR mobile_number LIKE ? OR venue_name LIKE ?)';
    const like = `%${search}%`;
    params.push(like, like, like, like);
  }
  if (city) {
    sql += ' AND event_city LIKE ?';
    params.push(`%${city}%`);
  }
  if (date) {
    sql += ' AND event_date = ?';
    params.push(date);
  }
  if (status) {
    sql += ' AND status = ?';
    params.push(status);
  }
  sql += ' ORDER BY id DESC';

  const bookings = queryAll(sql, params).map((b) => ({
    ...b,
    services: parseJsonSafe(b.services_json, [])
  }));
  res.json({ bookings });
});

router.put('/bookings/:id', (req, res) => {
  const { status, internal_notes } = req.body || {};
  if (status && !ALLOWED_STATUSES.has(status)) {
    return res.status(400).json({ error: 'Invalid booking status.' });
  }

  const booking = queryOne('SELECT enquiry_id FROM bookings WHERE id = ?', [req.params.id]);
  if (!booking) return res.status(404).json({ error: 'Booking not found.' });

  execute(
    `UPDATE bookings SET
      status = COALESCE(?, status),
      internal_notes = COALESCE(?, internal_notes),
      updated_at = datetime('now')
     WHERE id = ?`,
    [status ?? null, internal_notes ?? null, req.params.id]
  );

  if (booking.enquiry_id) {
    execute(
      `UPDATE enquiries SET
        status = COALESCE(?, status),
        internal_notes = COALESCE(?, internal_notes),
        updated_at = datetime('now')
       WHERE id = ?`,
      [status ?? null, internal_notes ?? null, booking.enquiry_id]
    );
  }

  logActivity({
    adminId: req.admin.id,
    adminUsername: req.admin.username,
    action: 'BOOKING_STATUS_UPDATED',
    entityType: 'bookings',
    entityId: req.params.id,
    details: `Booking status set to ${status || 'unchanged'}`,
    ipAddress: req.ip
  });

  res.json({ ok: true });
});

// 11. Social Media Links
router.get('/social', (req, res) => {
  res.json({ links: queryAll('SELECT * FROM social_links ORDER BY sort_order ASC, id ASC') });
});

router.post('/social', (req, res) => {
  const { platform, label, url, is_visible = true } = req.body || {};
  if (!platform || !url) return res.status(400).json({ error: 'Platform and URL are required.' });
  const maxSort = queryOne('SELECT MAX(sort_order) AS m FROM social_links')?.m || 0;
  const result = execute(
    'INSERT INTO social_links (platform, label, url, is_visible, sort_order) VALUES (?, ?, ?, ?, ?)',
    [platform, label || platform, url, is_visible ? 1 : 0, maxSort + 1]
  );
  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) });
});

router.put('/social/:id', (req, res) => {
  const { platform, label, url, is_visible, sort_order } = req.body || {};
  execute(
    `UPDATE social_links SET
      platform = COALESCE(?, platform),
      label = COALESCE(?, label),
      url = COALESCE(?, url),
      is_visible = COALESCE(?, is_visible),
      sort_order = COALESCE(?, sort_order)
     WHERE id = ?`,
    [platform ?? null, label ?? null, url ?? null, is_visible === undefined ? null : (is_visible ? 1 : 0), sort_order ?? null, req.params.id]
  );
  res.json({ ok: true });
});

router.delete('/social/:id', (req, res) => {
  execute('DELETE FROM social_links WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

// 12. Navigation Management
router.get('/navigation', (req, res) => {
  res.json({ items: queryAll('SELECT * FROM nav_items ORDER BY location ASC, sort_order ASC, id ASC') });
});

router.post('/navigation', (req, res) => {
  const { label, path: navPath, location = 'header', is_external = false, is_visible = true } = req.body || {};
  if (!label || !navPath) return res.status(400).json({ error: 'Label and path are required.' });
  const maxSort = queryOne('SELECT MAX(sort_order) AS m FROM nav_items WHERE location = ?', [location])?.m || 0;
  const result = execute(
    'INSERT INTO nav_items (label, path, location, is_external, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?)',
    [label, navPath, location, is_external ? 1 : 0, is_visible ? 1 : 0, maxSort + 1]
  );
  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) });
});

router.put('/navigation/:id', (req, res) => {
  const { label, path: navPath, location, is_external, is_visible, sort_order } = req.body || {};
  execute(
    `UPDATE nav_items SET
      label = COALESCE(?, label),
      path = COALESCE(?, path),
      location = COALESCE(?, location),
      is_external = COALESCE(?, is_external),
      is_visible = COALESCE(?, is_visible),
      sort_order = COALESCE(?, sort_order)
     WHERE id = ?`,
    [label ?? null, navPath ?? null, location ?? null, is_external === undefined ? null : (is_external ? 1 : 0), is_visible === undefined ? null : (is_visible ? 1 : 0), sort_order ?? null, req.params.id]
  );
  res.json({ ok: true });
});

router.delete('/navigation/:id', (req, res) => {
  execute('DELETE FROM nav_items WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

// 13. Media Library
router.get('/media', (req, res) => {
  const { search = '', category = '', type = '' } = req.query;
  let sql = 'SELECT * FROM media WHERE 1=1';
  const params = [];
  if (search) {
    sql += ' AND (original_name LIKE ? OR alt_text LIKE ? OR category LIKE ?)';
    const like = `%${search}%`;
    params.push(like, like, like);
  }
  if (category && category !== 'All') {
    sql += ' AND category = ?';
    params.push(category);
  }
  if (type && (type === 'image' || type === 'video')) {
    sql += ' AND media_type = ?';
    params.push(type);
  }
  sql += ' ORDER BY id DESC';
  res.json({ media: queryAll(sql, params) });
});

router.post('/media/upload', uploadMedia.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }
  const mediaType = getMediaType(req.file.mimetype);
  const subDir = mediaType === 'video' ? 'videos' : 'images';
  const url = `/uploads/${subDir}/${req.file.filename}`;
  const { category = 'General', alt_text = '' } = req.body || {};

  const result = execute(
    `INSERT INTO media (filename, original_name, url, mime_type, media_type, size_bytes, category, alt_text)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.file.filename, req.file.originalname, url, req.file.mimetype, mediaType, req.file.size, category, alt_text || req.file.originalname]
  );

  const created = queryOne('SELECT * FROM media WHERE id = ?', [result.lastInsertRowid]);
  logActivity({ adminId: req.admin.id, adminUsername: req.admin.username, action: 'MEDIA_UPLOADED', entityType: 'media', entityId: created.id, details: `Uploaded ${req.file.originalname}`, ipAddress: req.ip });
  res.status(201).json({ ok: true, item: created });
});

router.post('/media/:id/replace', uploadMedia.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Replacement file is required.' });
  const existing = queryOne('SELECT * FROM media WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Media record not found.' });

  // Remove old file from disk safely
  const oldRel = existing.url.replace(/^\/uploads\//, '');
  const oldPath = path.join(env.UPLOAD_DIR, oldRel);
  if (fs.existsSync(oldPath)) {
    try { fs.unlinkSync(oldPath); } catch {}
  }

  const mediaType = getMediaType(req.file.mimetype);
  const subDir = mediaType === 'video' ? 'videos' : 'images';
  const newUrl = `/uploads/${subDir}/${req.file.filename}`;

  execute(
    `UPDATE media SET
      filename = ?, original_name = ?, url = ?, mime_type = ?, media_type = ?, size_bytes = ?, updated_at = datetime('now')
     WHERE id = ?`,
    [req.file.filename, req.file.originalname, newUrl, req.file.mimetype, mediaType, req.file.size, req.params.id]
  );

  // Also update any gallery_items pointing to the old URL
  execute('UPDATE gallery_items SET url = ?, thumbnail_url = ? WHERE url = ?', [newUrl, newUrl, existing.url]);

  const updated = queryOne('SELECT * FROM media WHERE id = ?', [req.params.id]);
  logActivity({ adminId: req.admin.id, adminUsername: req.admin.username, action: 'MEDIA_REPLACED', entityType: 'media', entityId: req.params.id, details: `Replaced media with ${req.file.originalname}`, ipAddress: req.ip });
  res.json({ ok: true, item: updated });
});

router.put('/media/:id', (req, res) => {
  const { category, alt_text } = req.body || {};
  execute(
    "UPDATE media SET category = COALESCE(?, category), alt_text = COALESCE(?, alt_text), updated_at = datetime('now') WHERE id = ?",
    [category ?? null, alt_text ?? null, req.params.id]
  );
  res.json({ ok: true });
});

router.delete('/media/:id', (req, res) => {
  const existing = queryOne('SELECT * FROM media WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Media item not found.' });

  const rel = existing.url.replace(/^\/uploads\//, '');
  const fullPath = path.join(env.UPLOAD_DIR, rel);
  if (fs.existsSync(fullPath)) {
    try { fs.unlinkSync(fullPath); } catch {}
  }
  execute('DELETE FROM media WHERE id = ?', [req.params.id]);
  logActivity({ adminId: req.admin.id, adminUsername: req.admin.username, action: 'MEDIA_DELETED', entityType: 'media', entityId: req.params.id, details: `Deleted ${existing.original_name}`, ipAddress: req.ip });
  res.json({ ok: true });
});

// 14. Admin Profile & Security Activity Logs
router.get('/profile', (req, res) => {
  res.json({ profile: req.admin });
});

router.put('/profile', (req, res) => {
  const { full_name, email, username, mobile_number = '' } = req.body || {};
  if (!full_name || !email || !username) {
    return res.status(400).json({ error: 'Full name, username, and email are required.' });
  }
  const cleanPhone = String(mobile_number).replace(/[^\d+]/g, '');
  try {
    execute(
      "UPDATE admin_users SET full_name = ?, email = ?, username = ?, mobile_number = ?, updated_at = datetime('now') WHERE id = ?",
      [String(full_name).trim(), String(email).trim().toLowerCase(), String(username).trim(), cleanPhone, req.admin.id]
    );
    const updated = queryOne('SELECT id, username, email, full_name, mobile_number, role, last_login FROM admin_users WHERE id = ?', [req.admin.id]);
    logActivity({ adminId: req.admin.id, adminUsername: updated.username, action: 'PROFILE_UPDATED', entityType: 'admin_users', entityId: req.admin.id, details: 'Updated admin profile', ipAddress: req.ip });
    res.json({ ok: true, profile: updated });
  } catch (err) {
    res.status(400).json({ error: 'Username or email may already be in use.' });
  }
});

router.get('/activity-logs', (req, res) => {
  const logs = queryAll('SELECT * FROM activity_logs ORDER BY id DESC LIMIT 100');
  res.json({ logs });
});

export default router;
