/* Antes de cada página:
   - En el panel, la puerta y el acceso: carga el usuario de la cookie de sesión (Astro.locals.user).
   - Cabeceras de seguridad para todas las respuestas. */
import { defineMiddleware } from 'astro:middleware';
import { connectDB } from '../server/db.js';
import { userFromToken, SESSION_COOKIE } from '../server/auth.js';
import { requestHost } from '../server/seo.js';

const NEEDS_USER = /^\/(panel|puerta|acceso)(\/|$)/;
// Vista previa de un presskit sin publicar: /slug/presskit?preview
const isPreview = (url) => /^\/[^/]+\/presskit\/?$/.test(url.pathname) && url.searchParams.has('preview');

export const onRequest = defineMiddleware(async (ctx, next) => {
  ctx.locals.user = null;
  const preview = isPreview(ctx.url);
  if (NEEDS_USER.test(ctx.url.pathname) || preview) {
    const token = ctx.cookies.get(SESSION_COOKIE)?.value;
    if (token) {
      try {
        await connectDB();
        ctx.locals.user = await userFromToken(token);
      } catch (e) {
        console.error('Sesión:', e.message);
      }
      if (!ctx.locals.user) ctx.cookies.delete(SESSION_COOKIE, { path: '/' });
    }
  }

  const res = await next();
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.headers.set('X-Frame-Options', 'DENY'); // el sitio no se puede cargar dentro de otra página
  if (NEEDS_USER.test(ctx.url.pathname) || preview) res.headers.set('Cache-Control', 'private, no-store');
  // Buscadores: solo se indexa el dominio público (no las URLs *.vercel.app) ni las páginas privadas.
  const otherHost = ctx.site && requestHost(ctx.request, ctx.url) !== ctx.site.hostname;
  if (otherHost || NEEDS_USER.test(ctx.url.pathname) || preview || ctx.url.pathname.startsWith('/pedido/')) {
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return res;
});
