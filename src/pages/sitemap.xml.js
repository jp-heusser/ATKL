/* /sitemap.xml: portada, artistas, presskits publicados y eventos (desde la base). */
import { sitemapEntries } from '../../server/seo.js';
import { connectDB } from '../../server/db.js';

export const prerender = false;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export async function GET({ site, url }) {
  const base = site || url.origin;
  let entries = [['/', null, 1.0]];
  try {
    await connectDB();
    entries = await sitemapEntries();
  } catch {
    /* sin base: al menos la portada */
  }
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries
      .map(([path, mod, pr]) =>
        `  <url><loc>${esc(new URL(path, base).href)}</loc>${mod ? `<lastmod>${new Date(mod).toISOString()}</lastmod>` : ''}<priority>${pr.toFixed(1)}</priority></url>`,
      )
      .join('\n') +
    '\n</urlset>\n';
  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=3600' },
  });
}
