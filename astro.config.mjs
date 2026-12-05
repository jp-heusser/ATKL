import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import node from '@astrojs/node';

// Todo se genera en el servidor (datos en vivo desde MongoDB).
// Producción: Vercel. Para probar localmente un build: ASTRO_ADAPTER=node npm run build && node dist/server/entry.mjs
// Dominio público: URLs canónicas, sitemap y datos estructurados. Se puede cambiar con SITE_URL.
export default defineConfig({
  site: process.env.SITE_URL || 'https://www.atkl.cl',
  output: 'server',
  adapter: process.env.ASTRO_ADAPTER === 'node' ? node({ mode: 'standalone' }) : vercel(),
  vite: {
    ssr: { external: ['mongoose', 'bcryptjs', 'jsonwebtoken', 'qrcode'] },
  },
});
