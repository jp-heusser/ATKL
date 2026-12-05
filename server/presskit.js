/* Presskit de un artista: lo que se puede editar, sus fotos de prensa y lo que ve el público. */
import Artist from './models/Artist.js';
import PressPhoto from './models/PressPhoto.js';
import { cleanLinks, plainLinks, str } from './util.js';
import { parseImage } from './photos.js';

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
    releases: plainLinks(p.releases),
    videos: links(p.videos),
    venues: (p.venues || []).join('\n'),
    rider: p.rider || '',
    bookingName: p.booking?.name || '',
    bookingEmail: p.booking?.email || '',
    bookingPhone: p.booking?.phone || '',
    pressUrl: p.pressUrl || '',
    photos: (p.photos || []).map(photoView),
  };
}

export const photoView = (ph) => ({ id: String(ph.id), url: `/api/press-photos/${ph.id}`, w: ph.w || 0, h: ph.h || 0 });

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
  if (body.releases !== undefined) p.releases = cleanLinks(body.releases).map((l) => ({ ...l, embed: false }));
  for (const [k, f] of [['bookingName', 'name'], ['bookingEmail', 'email'], ['bookingPhone', 'phone']]) {
    const v = str(body[k]);
    if (v !== undefined) p.booking[f] = f === 'email' ? v.toLowerCase() : v;
  }
  if (typeof body.published === 'boolean') p.published = body.published;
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
    releases: plainLinks(p.releases),
    videos: links(p.videos),
    venues: p.venues || [],
    rider: p.rider || '',
    booking: { name: p.booking?.name || '', email: p.booking?.email || '', phone: p.booking?.phone || '' },
    pressUrl: p.pressUrl || '',
    photos: (p.photos || []).map(photoView),
  };
}

// ¿Tiene presskit publicado? (para el botón en la página del artista)
export const hasPresskit = (artist) => !!artist?.presskit?.published;
