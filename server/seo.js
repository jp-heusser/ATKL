/* Buscadores: datos estructurados (schema.org) y lista de páginas para el sitemap. */
import Label from './models/Label.js';
import Artist from './models/Artist.js';
import Event from './models/Event.js';

// Dominio con que llegó la petición (en Vercel viene en x-forwarded-host).
export const requestHost = (request, url) =>
  (request.headers.get('x-forwarded-host') || request.headers.get('host') || url.host).split(',')[0].trim().split(':')[0].toLowerCase();

const urls = (list) => (list || []).map((l) => (typeof l === 'string' ? l : l?.url)).filter((u) => /^https?:\/\//.test(u || ''));
const abs = (site, path) => (path ? new URL(path, site).href : undefined);
const clean = (o) => JSON.parse(JSON.stringify(o)); // quita undefined

export const labelLd = (site, label) =>
  clean({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': new URL('/#org', site).href,
    name: label?.name || 'ATKL Records',
    url: new URL('/', site).href,
    logo: new URL('/logo-atkl.webp', site).href,
    description: label?.bio || undefined,
    sameAs: urls(label?.socials),
    areaServed: 'CL',
  });

const musician = (site, a, extra = {}) =>
  clean({
    '@type': 'MusicGroup',
    '@id': new URL(`/${a.slug}#artist`, site).href,
    name: a.name,
    url: new URL(`/${a.slug}`, site).href,
    image: abs(site, a.photo),
    description: a.role || undefined,
    foundingLocation: a.city ? { '@type': 'Place', name: `${a.city}, Chile` } : undefined,
    sameAs: urls(a.socials),
    recordLabel: { '@id': new URL('/#org', site).href, '@type': 'Organization', name: 'ATKL Records' },
    ...extra,
  });

export const artistLd = (site, a, photoUrl) => ({
  '@context': 'https://schema.org',
  ...musician(site, { ...a, photo: a.photo ? photoUrl(a.photo) : '' }),
});

export const presskitLd = (site, pk, cover) => ({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: new URL(`/${pk.artist.slug}/presskit`, site).href,
  name: `${pk.artist.name} — Presskit`,
  mainEntity: musician(site, { ...pk.artist, photo: cover }, {
    description: pk.bio || pk.tagline || undefined,
    genre: pk.genres?.length ? pk.genres : undefined,
    email: pk.booking?.email || undefined,
  }),
});

export const eventLd = (site, e, types, imageUrl) => {
  const prices = types.map((t) => t.price).filter((p) => Number.isFinite(p));
  const url = new URL(`/evento/${e.slug}`, site).href;
  return clean({
    '@context': 'https://schema.org',
    '@type': 'MusicEvent',
    name: e.title,
    url,
    description: e.description || undefined,
    startDate: new Date(e.startsAt).toISOString(),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    image: imageUrl ? [abs(site, imageUrl)] : undefined,
    location: {
      '@type': 'Place',
      name: e.venue || e.city || 'Chile',
      address: { '@type': 'PostalAddress', streetAddress: e.address || undefined, addressLocality: e.city || undefined, addressCountry: 'CL' },
    },
    organizer: { '@type': 'Organization', name: 'ATKL Records', url: new URL('/', site).href },
    offers: prices.length
      ? {
          '@type': 'AggregateOffer',
          url,
          priceCurrency: 'CLP',
          lowPrice: Math.min(...prices),
          highPrice: Math.max(...prices),
          availability: types.some((t) => !t.soldOut) ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
        }
      : e.ticketUrl
        ? { '@type': 'Offer', url: e.ticketUrl, availability: 'https://schema.org/InStock' }
        : undefined,
  });
};

// Páginas públicas para el sitemap: [path, lastmod, prioridad].
export async function sitemapEntries() {
  const [label, artists, events] = await Promise.all([
    Label.findOne({ key: 'main' }).select('updatedAt').lean(),
    Artist.find({ active: true }).select('slug updatedAt presskit.published links socials').lean(),
    Event.find({ status: { $in: ['published', 'closed'] } }).select('slug updatedAt startsAt').lean(),
  ]);
  const out = [['/', label?.updatedAt, 1.0]];
  for (const a of artists) {
    out.push([`/${a.slug}`, a.updatedAt, 0.8]);
    if (a.presskit?.published) out.push([`/${a.slug}/presskit`, a.updatedAt, 0.7]);
  }
  for (const e of events) out.push([`/evento/${e.slug}`, e.updatedAt, new Date(e.startsAt) > new Date() ? 0.9 : 0.3]);
  return out;
}
