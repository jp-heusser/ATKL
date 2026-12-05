/* /robots.txt: en el dominio público se indexa todo menos panel, puerta, pedidos y API.
   En otros dominios (vistas previas *.vercel.app) no se indexa nada. */
import { requestHost } from '../../server/seo.js';

export const prerender = false;

export function GET({ site, url, request }) {
  const main = !site || requestHost(request, url) === site.hostname;
  const body = main
    ? [
        'User-agent: *',
        'Allow: /',
        'Disallow: /panel',
        'Disallow: /puerta',
        'Disallow: /acceso',
        'Disallow: /pedido/',
        'Disallow: /api/',
        'Allow: /api/photos/', // fotos de perfil, de prensa y de eventos: visibles en Google Imágenes
        'Allow: /api/press-photos/',
        'Allow: /api/events/',
        '',
        `Sitemap: ${new URL('/sitemap.xml', site || url.origin).href}`,
        '',
      ].join('\n')
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
