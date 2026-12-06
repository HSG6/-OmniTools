import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = await readFile(resolve(root, 'src/tools/registry/catalog.ts'), 'utf8');
const entries = [...source.matchAll(/\{ id: '([^']+)', category: '([^']+)'/g)].map((match) => ({ id: match[1], category: match[2] }));
const baseUrl = (process.env.SITE_URL || process.env.VITE_SITE_URL || 'http://localhost:5173').replace(/\/$/, '');
const languages = ['en', 'ar'];
const staticPaths = ['', 'tools', 'categories/image', 'categories/pdf', 'categories/video', 'categories/audio', 'categories/text', 'categories/developer', 'categories/everyday', 'about', 'faq', 'privacy', 'terms', 'contact', 'open-source', 'changelog', 'contributing', 'security'];

const urls = [];
for (const language of languages) {
  for (const path of staticPaths) {
    urls.push({ loc: `${baseUrl}/${language}${path ? `/${path}` : ''}`, changefreq: path === '' ? 'weekly' : 'monthly', priority: path === '' ? '1.0' : '0.7' });
  }
  for (const entry of entries) {
    urls.push({ loc: `${baseUrl}/${language}/tools/${entry.id}`, changefreq: 'monthly', priority: '0.8' });
  }
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
  .map(
    (url) => `  <url>\n    <loc>${url.loc.replace(/&/g, '&' + 'amp;').replace(/</g, '&' + 'lt;')}</loc>\n    <changefreq>${url.changefreq}</changefreq>\n    <priority>${url.priority}</priority>\n  </url>`,
  )
  .join('\n')}\n</urlset>\n`;

await writeFile(resolve(root, 'sitemap.xml'), xml, 'utf8');
await mkdir(resolve(root, 'public'), { recursive: true });
await writeFile(resolve(root, 'public/sitemap.xml'), xml, 'utf8');
console.log(`Generated sitemap with ${urls.length} URLs.`);
