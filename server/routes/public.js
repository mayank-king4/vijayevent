import express from 'express';
import rateLimit from 'express-rate-limit';
import crypto from 'node:crypto';
import { queryAll, queryOne, execute } from '../db/database.js';
import { optionalAdmin } from '../middleware/auth.js';

const router = express.Router();

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many requests submitted. Please wait a few minutes or contact us on WhatsApp.' }
});

function parseJsonSafe(str, fallback) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

router.get('/site', optionalAdmin, (req, res) => {
  const isPreview = req.query.preview === '1' && Boolean(req.admin);

  const settingsRows = queryAll('SELECT key, value_json, draft_json FROM site_settings');
  const settings = {};
  for (const row of settingsRows) {
    const raw = isPreview && row.draft_json ? row.draft_json : row.value_json;
    settings[row.key] = parseJsonSafe(raw, {});
  }

  const navHeader = queryAll(
    "SELECT id, label, path, is_external, sort_order FROM nav_items WHERE location = 'header' AND is_visible = 1 ORDER BY sort_order ASC, id ASC"
  );
  const navFooter = queryAll(
    "SELECT id, label, path, is_external, sort_order FROM nav_items WHERE location = 'footer' AND is_visible = 1 ORDER BY sort_order ASC, id ASC"
  );
  const socialLinks = queryAll(
    'SELECT id, platform, label, url FROM social_links WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC'
  );
  const pages = queryAll(
    'SELECT id, slug, title, seo_title, seo_description, og_image FROM pages WHERE is_published = 1'
  );

  res.json({
    previewMode: isPreview,
    settings,
    navigation: { header: navHeader, footer: navFooter },
    socialLinks,
    pages
  });
});

router.get('/pages/:slug', optionalAdmin, (req, res) => {
  const isPreview = req.query.preview === '1' && Boolean(req.admin);
  const page = queryOne('SELECT * FROM pages WHERE slug = ?', [req.params.slug]);
  if (!page || (!page.is_published && !isPreview)) {
    return res.status(404).json({ error: 'Page not found' });
  }

  const sections = queryAll(
    `SELECT id, section_key, layout_type, title, subtitle, content_json, draft_json, is_visible, sort_order, status
     FROM page_sections
     WHERE page_id = ? ${isPreview ? '' : 'AND is_visible = 1'}
     ORDER BY sort_order ASC, id ASC`,
    [page.id]
  ).map((s) => ({
    id: s.id,
    section_key: s.section_key,
    layout_type: s.layout_type,
    title: s.title,
    subtitle: s.subtitle,
    is_visible: Boolean(s.is_visible),
    sort_order: s.sort_order,
    status: s.status,
    content: parseJsonSafe(isPreview && s.draft_json ? s.draft_json : s.content_json, {})
  }));

  res.json({ page, sections, previewMode: isPreview });
});

router.get('/services', (req, res) => {
  const rows = queryAll(
    'SELECT * FROM services WHERE is_available = 1 ORDER BY sort_order ASC, id ASC'
  ).map((s) => ({
    ...s,
    gallery_images: parseJsonSafe(s.gallery_images_json, []),
    is_available: Boolean(s.is_available),
    is_featured: Boolean(s.is_featured)
  }));
  res.json({ services: rows });
});

router.get('/gallery', (req, res) => {
  const { category, type } = req.query;
  let sql = 'SELECT * FROM gallery_items WHERE 1=1';
  const params = [];
  if (category && category !== 'All') {
    sql += ' AND category = ?';
    params.push(category);
  }
  if (type && (type === 'image' || type === 'video')) {
    sql += ' AND media_type = ?';
    params.push(type);
  }
  sql += ' ORDER BY sort_order ASC, id DESC';
  const items = queryAll(sql, params);
  const categories = queryAll('SELECT DISTINCT category FROM gallery_items ORDER BY category ASC').map((r) => r.category);
  res.json({ items, categories });
});

router.get('/team', (req, res) => {
  const members = queryAll(
    'SELECT * FROM team_members WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC'
  );
  res.json({ members });
});

router.get('/testimonials', (req, res) => {
  const testimonials = queryAll(
    'SELECT * FROM testimonials WHERE is_visible = 1 ORDER BY sort_order ASC, id DESC'
  );
  res.json({ testimonials });
});

router.post('/enquiries', enquiryLimiter, (req, res) => {
  const {
    customer_name,
    mobile_number,
    whatsapp_number = '',
    email = '',
    source = 'booking',
    event_type = '',
    event_date = '',
    event_city = '',
    venue_name = '',
    required_services = [],
    message = ''
  } = req.body || {};

  if (!customer_name || String(customer_name).trim().length < 2) {
    return res.status(400).json({ error: 'Please enter your full name.' });
  }
  const cleanMobile = String(mobile_number || '').replace(/\s+/g, '');
  if (!cleanMobile || cleanMobile.length < 8) {
    return res.status(400).json({ error: 'Please enter a valid mobile number.' });
  }

  if (source === 'booking') {
    if (!event_type || !event_date || !event_city) {
      return res.status(400).json({ error: 'Event type, event date, and event city are required for a booking request.' });
    }
  }

  const servicesArr = Array.isArray(required_services) ? required_services : [];
  const servicesJson = JSON.stringify(servicesArr);

  const enquiryResult = execute(
    `INSERT INTO enquiries
      (customer_name, mobile_number, whatsapp_number, email, source, event_type, event_date, event_city, venue_name, required_services_json, message, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')`,
    [
      String(customer_name).trim(),
      String(mobile_number).trim(),
      String(whatsapp_number || mobile_number).trim(),
      String(email).trim(),
      source === 'contact' ? 'contact' : 'booking',
      String(event_type).trim(),
      String(event_date).trim(),
      String(event_city).trim(),
      String(venue_name).trim(),
      servicesJson,
      String(message).trim()
    ]
  );

  const enquiryId = Number(enquiryResult.lastInsertRowid);
  let bookingRef = null;

  // Never automatically mark a booking request as Confirmed; it starts as 'New'
  if (source !== 'contact') {
    bookingRef = `VE-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    execute(
      `INSERT INTO bookings
        (enquiry_id, booking_ref, customer_name, mobile_number, whatsapp_number, event_type, event_date, event_city, venue_name, services_json, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')`,
      [
        enquiryId,
        bookingRef,
        String(customer_name).trim(),
        String(mobile_number).trim(),
        String(whatsapp_number || mobile_number).trim(),
        String(event_type).trim(),
        String(event_date).trim(),
        String(event_city).trim(),
        String(venue_name).trim(),
        servicesJson
      ]
    );
  }

  return res.status(201).json({
    ok: true,
    enquiryId,
    bookingRef,
    status: 'New',
    message: source === 'contact'
      ? 'Thank you for contacting VIJAY EVENT. Our team will respond shortly.'
      : 'Your booking request has been received (Status: New). Please note this is a request and not a confirmed booking until our team reviews availability and confirms with you.'
  });
});

export default router;
