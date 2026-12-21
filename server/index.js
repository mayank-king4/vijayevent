import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { env } from './config/env.js';
import { runMigrations } from './db/migrations.js';
import { seedDatabase } from './db/seed.js';
import { queryAll, queryOne } from './db/database.js';
import authRoutes from './routes/auth.js';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';

runMigrations();
seedDatabase();

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

if (!fs.existsSync(env.UPLOAD_DIR)) {
  fs.mkdirSync(env.UPLOAD_DIR, { recursive: true });
}
app.use('/uploads', express.static(env.UPLOAD_DIR, { maxAge: '7d' }));

app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);

// Dynamic Robots.txt
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${env.SITE_URL}/sitemap.xml\n`
  );
});

// Dynamic Sitemap.xml from CMS pages
app.get('/sitemap.xml', (req, res) => {
  const pages = queryAll('SELECT slug, updated_at FROM pages WHERE is_published = 1');
  const urls = pages
    .map((p) => {
      const loc = p.slug === 'home' ? `${env.SITE_URL}/` : `${env.SITE_URL}/${p.slug}`;
      return `  <url>\n    <loc>${loc}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${p.slug === 'home' ? '1.0' : '0.8'}</priority>\n  </url>`;
    })
    .join('\n');

  res.type('application/xml').send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`
  );
});

function injectSeoMeta(html, reqPath) {
  const cleanPath = reqPath.replace(/^\/+|\/+$/g, '') || 'home';
  const page = queryOne('SELECT seo_title, seo_description, og_image FROM pages WHERE slug = ?', [cleanPath]);
  let seoGlobal = {};
  try {
    const row = queryOne("SELECT value_json FROM site_settings WHERE key = 'seo_global'");
    if (row) seoGlobal = JSON.parse(row.value_json);
  } catch {}

  const title = page?.seo_title || seoGlobal.siteTitle || 'VIJAY EVENT | Wedding Entries & Event Effects';
  const desc = page?.seo_description || seoGlobal.metaDescription || 'VIJAY EVENT — Wedding grand entries and special effects across Rajasthan.';
  const ogImg = page?.og_image || seoGlobal.ogImage || '/uploads/placeholders/hero-grand-entry.svg';

  return html
    .replace(/<title>.*?<\/title>/i, `<title>${title.replace(/</g, '&lt;')}</title>`)
    .replace(
      '</head>',
      `<meta name="description" content="${desc.replace(/"/g, '&quot;')}" />\n` +
        `<meta property="og:title" content="${title.replace(/"/g, '&quot;')}" />\n` +
        `<meta property="og:description" content="${desc.replace(/"/g, '&quot;')}" />\n` +
        `<meta property="og:image" content="${ogImg.replace(/"/g, '&quot;')}" />\n` +
        `</head>`
    );
}

const distDir = path.join(env.ROOT_DIR, 'dist');
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir, { index: false }));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) return next();
    const rawHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    res.send(injectSeoMeta(rawHtml, req.path));
  });
} else {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa'
  });
  app.use(vite.middlewares);
}

app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(err.status || 400).json({
    error: err.message || 'An unexpected server error occurred.'
  });
});

app.listen(env.PORT, () => {
  console.log(`VIJAY EVENT server running on http://localhost:${env.PORT}`);
});
