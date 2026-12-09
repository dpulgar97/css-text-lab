import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import articles from '../src/data/articles.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = resolve(__dirname, '../public');
const SITE_URL = (process.env.VITE_SITE_URL || 'https://tusioweb.com').replace(/\/+$/, '');
const LANGUAGES = ['en', 'es', 'pt'];
const DEFAULT_LASTMOD = '2026-05-20';

const STATIC_ROUTES = [
  { path: '', changefreq: 'weekly', priority: '1.0', lastmod: DEFAULT_LASTMOD },
  { path: '/blog', changefreq: 'weekly', priority: '0.8', lastmod: DEFAULT_LASTMOD },
  { path: '/contact', changefreq: 'monthly', priority: '0.5', lastmod: DEFAULT_LASTMOD },
  { path: '/privacy', changefreq: 'yearly', priority: '0.3', lastmod: '2025-01-15' },
];

const ARTICLE_ROUTES = articles.map((article) => ({
  path: `/blog/${article.slug}`,
  changefreq: 'monthly',
  priority: '0.7',
  lastmod: article.date || DEFAULT_LASTMOD,
}));

const ALL_ROUTES = [...STATIC_ROUTES, ...ARTICLE_ROUTES];

const buildAlternates = (routePath) => {
  const langLinks = LANGUAGES.map(
    (code) =>
      `    <xhtml:link rel="alternate" hreflang="${code}" href="${SITE_URL}/${code}${routePath}" />`,
  );
  langLinks.push(
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}/en${routePath}" />`,
  );
  return langLinks.join('\n');
};

const buildSitemapXml = () => {
  const entries = [];

  for (const route of ALL_ROUTES) {
    const alternates = buildAlternates(route.path);
    for (const lang of LANGUAGES) {
      entries.push(`  <url>
    <loc>${SITE_URL}/${lang}${route.path}</loc>
    <lastmod>${route.lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
${alternates}
  </url>`);
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml"
>
${entries.join('\n')}
</urlset>
`;
};

const buildRobotsTxt = () => `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

mkdirSync(PUBLIC_DIR, { recursive: true });
writeFileSync(resolve(PUBLIC_DIR, 'robots.txt'), buildRobotsTxt(), 'utf8');
writeFileSync(resolve(PUBLIC_DIR, 'sitemap.xml'), buildSitemapXml(), 'utf8');

console.log(`Generated robots.txt and sitemap.xml (${ALL_ROUTES.length * LANGUAGES.length} URLs) for ${SITE_URL}`);
