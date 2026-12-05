/* Presskit de un artista: lo que se puede editar, sus fotos de prensa y lo que ve el público. */
import Artist from './models/Artist.js';
import PressPhoto from './models/PressPhoto.js';
import { cleanLinks, plainLinks, str } from './util.js';
import { parseImage } from './photos.js';
import { PLAYERS, MIXERS, LIVE } from '../src/lib/gear.js';

export const MAX_PRESS_PHOTOS = 10;
const PRESS_MAX_BYTES = 2.5 * 1024 * 1024;

const bad = (msg, status = 400) => Object.assign(new Error(msg), { status });

// "Techno, Hardgroove" o ["Techno"] → ["Techno", "Hardgroove"] (sin vacíos ni repetidos)
const splitList = (v, sep = /[,\n]/) => {
  const list = Array.isArray(v) ? v : String(v ?? '').split(sep);
  const seen = new Set();
  return list
    .map((x) => String(x).trim())
    .filter((x) => x && !seen.has(x.toLowerCase()) && seen.add(x.toLowerCase()));
};

const releasesOut = (l) => plainLinks(l).map((x, i) => ({ ...x, image: l[i].image || '', bandcamp: l[i].bandcamp || '' }));
const links = (l) => (l || []).map((x) => ({ url: x.url, label: x.label || '', icon: x.icon || '', embed: !!x.embed }));

// Datos para el formulario del panel.
export function presskitForm(artist) {
  const p = artist.presskit || {};
  return {
    published: !!p.published,
    tagline: p.tagline || '',
    genres: (p.genres || []).join(', '),
    bio: p.bio || '',
    bioFull: p.bioFull || '',
    formats: (p.formats || []).join(', '),
    affiliations: (p.affiliations || []).join(', '),
    sets: links(p.sets),
    releases: releasesOut(p.releases || []),
    videos: links(p.videos),
    venues: (p.venues || []).join('\n'),
    rider: p.rider || '',
    gearPlayers: p.gear?.players || '',
    gearQty: p.gear?.playersQty || 2,
    gearMixer: p.gear?.mixer || '',
    gearLive: p.gear?.live || '',
    gearLiveQty: p.gear?.liveQty || 1,
    gearLiveOwn: p.gear?.liveOwn !== false,
    bookingName: p.booking?.name || '',
    bookingEmail: p.booking?.email || '',
    bookingPhone: p.booking?.phone || '',
    pressUrl: p.pressUrl || '',
    photos: (p.photos || []).map(photoView),
  };
}

export const photoView = (ph) => ({ id: String(ph.id), url: `/api/press-photos/${ph.id}`, w: ph.w || 0, h: ph.h || 0 });

// Lanzamientos: como enlaces, más la carátula (vacía o https://).
// prev: lanzamientos anteriores, para conservar el reproductor de Bandcamp de los que no cambiaron de enlace.
const BC_ID = /^(album|track)=\d{1,12}$/;
function cleanReleases(list, prev = []) {
  const known = new Map(prev.map((r) => [r.url, r.bandcamp || '']));
  const raw = (Array.isArray(list) ? list : []).filter((e) => String(e?.url ?? '').trim());
  return cleanLinks(raw).map((l, i) => {
    const image = String(raw[i]?.image ?? '').trim();
    if (image && !/^https:\/\/\S+$/.test(image)) throw bad(`La carátula de «${l.label || l.url}» debe ser una URL https://`);
    const given = String(raw[i]?.bandcamp ?? '');
    const bandcamp = BC_ID.test(given) ? given : isBandcamp(l.url) ? known.get(l.url) || '' : '';
    return { ...l, embed: false, image, bandcamp };
  });
}
const isBandcamp = (url) => /^https:\/\/[a-z0-9-]+\.bandcamp\.com\/(album|track)\//i.test(url);

/* Carátula automática: si un lanzamiento no tiene, se busca en la plataforma (Spotify, SoundCloud, Bandcamp, Beatport).
   Solo esos dominios, con tiempo límite; si falla, queda sin carátula. */
const OEMBED = [
  [/^https:\/\/open\.spotify\.com\//, (u) => `https://open.spotify.com/oembed?url=${encodeURIComponent(u)}`],
  [/^https:\/\/(on\.)?soundcloud\.com\//, (u) => `https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(u)}`],
];
const OG_PAGE = /^https:\/\/([a-z0-9-]+\.bandcamp\.com\/(album|track)\/|www\.beatport\.com\/(release|track)\/)/i;

async function findRelease(url) {
  const get = (u) => fetch(u, { signal: AbortSignal.timeout(6000), redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (ATKL presskit)' } });
  const oe = OEMBED.find(([re]) => re.test(url));
  if (oe) {
    const r = await get(oe[1](url));
    if (!r.ok) return {};
    const j = await r.json();
    return { image: typeof j.thumbnail_url === 'string' && j.thumbnail_url.startsWith('https://') ? j.thumbnail_url : '' };
  }
  if (!OG_PAGE.test(url)) return {};
  const r = await get(url);
  if (!r.ok) return {};
  const html = (await r.text()).slice(0, 600000);
  const m = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["'](https:\/\/[^"']+)["']/i);
  const out = { image: m ? m[1].replace(/&amp;/g, '&') : '' };
  if (isBandcamp(url)) {
    // El id sale del reproductor oficial (og:video) o de los datos de la página.
    const v = html.match(/EmbeddedPlayer\/(?:v=2\/)?(album|track)=(\d{1,12})/);
    const d = html.replace(/&quot;/g, '"').match(/"item_type"\s*:\s*"([at])"\s*,\s*"item_id"\s*:\s*(\d{1,12})/);
    if (v) out.bandcamp = `${v[1]}=${v[2]}`;
    else if (d) out.bandcamp = `${d[1] === 'a' ? 'album' : 'track'}=${d[2]}`;
  }
  return out;
}

// Completa carátulas y reproductores de Bandcamp que falten (al guardar y en el seed).
export async function fillCovers(artist) {
  const todo = (artist.presskit.releases || [])
    .filter((r) => !r.image || (isBandcamp(r.url) && !r.bandcamp))
    .slice(0, 12);
  await Promise.all(
    todo.map(async (r) => {
      try {
        const found = await findRelease(r.url);
        if (!r.image && found.image && found.image.length <= 500) r.image = found.image;
        if (!r.bandcamp && found.bandcamp) r.bandcamp = found.bandcamp;
      } catch {
        /* queda como estaba */
      }
    }),
  );
}

// Copia al artista lo que venga en body (no hace save()).
export function applyPresskit(artist, body = {}) {
  const p = artist.presskit;
  for (const f of ['tagline', 'bio', 'bioFull', 'rider', 'pressUrl']) {
    const v = str(body[f]);
    if (v !== undefined) p[f] = f === 'bio' || f === 'bioFull' || f === 'rider' ? v.replace(/\r\n/g, '\n') : v;
  }
  if (body.genres !== undefined) p.genres = splitList(body.genres);
  if (body.formats !== undefined) p.formats = splitList(body.formats);
  if (body.affiliations !== undefined) p.affiliations = splitList(body.affiliations);
  if (body.venues !== undefined) p.venues = splitList(body.venues, /\n/);
  if (body.sets !== undefined) p.sets = cleanLinks(body.sets);
  if (body.videos !== undefined) p.videos = cleanLinks(body.videos);
  if (body.releases !== undefined) p.releases = cleanReleases(body.releases, p.releases || []);
  if (body.gearPlayers !== undefined) p.gear.players = String(body.gearPlayers);
  if (body.gearMixer !== undefined) p.gear.mixer = String(body.gearMixer);
  if (body.gearLive !== undefined) p.gear.live = String(body.gearLive);
  if (typeof body.gearLiveOwn === 'boolean') p.gear.liveOwn = body.gearLiveOwn;
  for (const [k, f, what] of [['gearQty', 'playersQty', 'reproductores'], ['gearLiveQty', 'liveQty', 'equipos live']]) {
    if (body[k] === undefined) continue;
    const n = Number(body[k]);
    if (!Number.isInteger(n) || n < 1 || n > 4) throw bad(`La cantidad de ${what} debe ser de 1 a 4`);
    p.gear[f] = n;
  }
  for (const [k, f] of [['bookingName', 'name'], ['bookingEmail', 'email'], ['bookingPhone', 'phone']]) {
    const v = str(body[k]);
    if (v !== undefined) p.booking[f] = f === 'email' ? v.toLowerCase() : v;
  }
  if (typeof body.published === 'boolean') p.published = body.published;
}

// Reconoce equipos escritos en el rider ("2x CDJ-3000 + DJM-900NXS2") → { players, playersQty, mixer, live }.
export function gearFromText(text = '') {
  const t = String(text).toLowerCase().replace(/[\s_]+/g, ' ');
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const flat = t.replace(/[^a-z0-9]/g, '');
  // Nombre corto: sin "(…)", "Prime" ni "Kontrol" (ej. "SC6000M Prime" → sc6000m, "Kontrol S4 MK3" → s4mk3).
  const core = (g) => norm(g.model.replace(/\(.*\)/, '').replace(/\b(prime|kontrol)\b/gi, ''));
  const find = (cat) =>
    Object.values(cat)
      .sort((a, b) => core(b).length - core(a).length) // CDJ-3000X antes que CDJ-3000
      .find((g) => flat.includes(core(g)));
  const players = find(PLAYERS);
  const mixer = find(MIXERS);
  const live = find(LIVE);
  if (!players && !mixer && !live) return null;
  const qty = (g) => {
    if (!g) return undefined;
    const c = core(g).slice(0, 5).split('').join('[- ]?'); // letras del modelo, con guiones o espacios opcionales
    const m = t.match(new RegExp(`(\\d)\\s*[x×]\\s*[a-z ]*${c}`));
    const n = m ? Number(m[1]) : NaN;
    return n >= 1 && n <= 4 ? n : undefined;
  };
  const out = {};
  if (players) Object.assign(out, { players: players.key, playersQty: qty(players) || 2 });
  if (mixer) out.mixer = mixer.key;
  if (live) Object.assign(out, { live: live.key, liveQty: qty(live) || 1 });
  return out;
}

/* ----- Fotos de prensa ----- */
export async function addPressPhoto(artist, { image, w, h } = {}) {
  if ((artist.presskit.photos || []).length >= MAX_PRESS_PHOTOS) throw bad(`Máximo ${MAX_PRESS_PHOTOS} fotos de prensa`);
  const { type, buffer } = parseImage(image, PRESS_MAX_BYTES);
  const doc = await PressPhoto.create({ artist: artist._id, type, data: buffer });
  const dim = (n) => (Number.isFinite(n) && n > 0 && n < 20000 ? Math.round(n) : 0);
  artist.presskit.photos.push({ id: doc._id, w: dim(w), h: dim(h) });
}

export async function removePressPhoto(artist, id) {
  const list = artist.presskit.photos || [];
  const i = list.findIndex((p) => String(p.id) === String(id));
  if (i < 0) throw bad('Esa foto no existe', 404);
  await PressPhoto.deleteOne({ _id: list[i].id, artist: artist._id });
  list.splice(i, 1);
}

// Nuevo orden: lista con los mismos ids.
export function orderPressPhotos(artist, ids) {
  const list = artist.presskit.photos || [];
  if (!Array.isArray(ids) || ids.length !== list.length) throw bad('Orden no válido');
  const byId = new Map(list.map((p) => [String(p.id), p]));
  const next = ids.map((id) => byId.get(String(id)));
  if (next.some((p) => !p) || new Set(ids.map(String)).size !== ids.length) throw bad('Orden no válido');
  artist.presskit.photos = next.map((p) => ({ id: p.id, w: p.w, h: p.h }));
}

/* ----- Público ----- */
// Presskit de un artista visible. Sin publicar solo lo ve quien puede editarlo (vista previa).
export async function getPresskit(slug, user) {
  const a = await Artist.findOne({ slug: String(slug).toLowerCase() }).lean();
  if (!a) return null;
  const canEdit = !!user && (user.role === 'admin' || String(user.artist || '') === String(a._id));
  const p = a.presskit || {};
  if (!canEdit && (!a.active || !p.published)) return null;
  return {
    preview: !p.published || !a.active,
    artist: { slug: a.slug, name: a.name, role: a.role, city: a.city, photo: a.photo, socials: plainLinks(a.socials) },
    tagline: p.tagline || '',
    genres: p.genres || [],
    bio: p.bio || '',
    bioFull: p.bioFull || '',
    formats: p.formats || [],
    affiliations: p.affiliations || [],
    sets: links(p.sets),
    releases: releasesOut(p.releases || []),
    videos: links(p.videos),
    venues: p.venues || [],
    rider: p.rider || '',
    gear: {
      players: PLAYERS[p.gear?.players] ? { ...PLAYERS[p.gear.players], qty: p.gear.playersQty || 2 } : null,
      mixer: MIXERS[p.gear?.mixer] || null,
      live: LIVE[p.gear?.live] ? { ...LIVE[p.gear.live], qty: p.gear.liveQty || 1, own: p.gear.liveOwn !== false } : null,
    },
    booking: { name: p.booking?.name || '', email: p.booking?.email || '', phone: p.booking?.phone || '' },
    pressUrl: p.pressUrl || '',
    photos: (p.photos || []).map(photoView),
  };
}

// ¿Tiene presskit publicado? (para el botón en la página del artista)
export const hasPresskit = (artist) => !!artist?.presskit?.published;
