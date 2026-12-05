/* Carga en MongoDB los datos actuales de la web (src/data/label.js y artists.js).
   Uso:  npm run seed
   Se puede ejecutar varias veces: solo agrega lo que falta; nunca modifica ni borra
   lo que ya está en la base. */
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './db.js';
import Label from './models/Label.js';
import Artist from './models/Artist.js';
import User from './models/User.js';
import Event from './models/Event.js';
import TicketType from './models/TicketType.js';
import Order from './models/Order.js';
import Proof from './models/Proof.js';
import Ticket from './models/Ticket.js';
import Photo from './models/Photo.js';
import EventImage from './models/EventImage.js';
import PressPhoto from './models/PressPhoto.js';
import { presskits } from './data/presskits.js';
import { applyPresskit, fillCovers, gearFromText } from './presskit.js';
import { events } from './data/events.js';
import { saveEventImage, checkImageBuffer, parseImage } from './photos.js';
import { label } from '../src/data/label.js';
import { artists } from '../src/data/artists.js';

const toLink = (e) => (typeof e === 'string' ? { url: e, label: '', icon: '', embed: false } : { url: e.url || '', label: e.label || '', icon: e.icon || '', embed: !!e.embed });

// Descarga una imagen y la valida (formato real y tamaño).
async function download(url, maxBytes) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const buffer = Buffer.from(await r.arrayBuffer());
  // El tipo se deduce de los primeros bytes (algunos servidores mandan otro Content-Type).
  const type = buffer[0] === 0x89 ? 'image/png' : buffer[0] === 0x52 ? 'image/webp' : 'image/jpeg';
  return parseImage(`data:${type};base64,${buffer.toString('base64')}`, maxBytes);
}

try {
  const conn = await connectDB();
  console.log(`Conectado a la base "${conn.name}"`);

  // Solo INSERTA lo que falta. Lo que ya existe en la base no se toca,
  // para no pisar lo editado desde el panel (enlaces, fotos, etc.).
  const opts = { upsert: true, runValidators: true };

  const l = await Label.updateOne(
    { key: 'main' },
    { $setOnInsert: { name: label.name, bio: label.bio, socials: label.socials.map(toLink), links: label.links.map(toLink) } },
    opts,
  );
  console.log(`Sello: ${label.name} → ${l.upsertedCount ? 'creado' : 'ya existía, sin cambios'}`);

  const base = await Artist.countDocuments();
  let added = 0;
  for (const a of artists) {
    const r = await Artist.updateOne(
      { slug: a.slug },
      { $setOnInsert: { name: a.name, role: a.role || '', city: a.city || '', photo: a.photo || '', socials: (a.socials || []).map(toLink), links: a.links.map(toLink), order: base + added, active: true, owner: null } },
      opts,
    );
    if (r.upsertedCount) added++;
    console.log(`Artista: ${a.name} → ${r.upsertedCount ? 'creado' : 'ya existía, sin cambios'}`);
  }

  // Presskits de server/data/presskits.js: solo si el artista aún no tiene uno (sin bio ni fotos).
  for (const pk of presskits) {
    const artist = await Artist.findOne({ slug: pk.slug });
    if (!artist) continue;
    const p = artist.presskit;
    if (p?.bio || p?.bioFull || p?.photos?.length) {
      // Ya existe: solo completa carátulas de lanzamientos que no tengan (mismo enlace o mismo nombre).
      let covers = 0;
      const title = (l) => String(l || '').split(' · ')[0].trim().toLowerCase();
      for (const r of pk.presskit.releases || []) {
        const mine = p.releases.find((x) => x.url === r.url || title(x.label) === title(r.label));
        if (!mine) continue;
        // Enlace de búsqueda puesto por un seed anterior → enlace real.
        if (mine.url !== r.url && mine.url.startsWith('https://bandcamp.com/search')) {
          Object.assign(mine, { url: r.url, label: r.label, bandcamp: '' });
          covers++;
        }
        if (!mine.image && r.image) (mine.image = r.image), covers++;
        if (!mine.bandcamp && r.bandcamp && mine.url === r.url) (mine.bandcamp = r.bandcamp), covers++;
      }
      // Equipos del rider vacíos: desde el seed o, si no trae, desde el texto del rider que ya tenía.
      let gearNote = '';
      if (!p.gear?.players && !p.gear?.mixer && !p.gear?.live) {
        const g = pk.presskit.gear || gearFromText(p.rider);
        if (g && (g.players || g.mixer || g.live)) {
          Object.assign(p.gear, g);
          gearNote = ', rider completado';
        }
      }
      const before = p.releases.filter((x) => x.image).length;
      await fillCovers(artist); // las que falten, desde Spotify / SoundCloud / Bandcamp / Beatport
      covers += p.releases.filter((x) => x.image).length - before;
      if (covers || gearNote) await artist.save();
      const what = `${covers ? `, ${covers} lanzamientos actualizados` : ''}${gearNote}`;
      console.log(`Presskit: ${artist.name} → ya tiene uno${what || ', sin cambios'}`);
      continue;
    }
    const { booking = {}, gear, ...rest } = pk.presskit;
    applyPresskit(artist, { ...rest, bookingName: booking.name, bookingEmail: booking.email, bookingPhone: booking.phone });
    const g = gear || gearFromText(rest.rider);
    if (g) Object.assign(artist.presskit.gear, g);
    if (!artist.socials?.length && pk.socials) artist.socials = pk.socials.map(toLink);
    if (!artist.city && pk.city) artist.city = pk.city;

    const notes = [];
    // Foto de perfil si no tiene una guardada en la base.
    const hasDbPhoto = artist.photo?.startsWith('/api/photos/') && (await Photo.exists({ artist: artist._id }));
    if (pk.profilePhoto && !hasDbPhoto) {
      try {
        const { type, buffer } = await download(pk.profilePhoto, 1.5 * 1024 * 1024);
        await Photo.findOneAndUpdate({ artist: artist._id }, { type, data: buffer }, { upsert: true });
        artist.photo = `/api/photos/${artist._id}?v=${Date.now()}`;
        notes.push('foto de perfil');
      } catch (err) {
        notes.push(`sin foto de perfil (${err.message})`);
      }
    }
    let ok = 0;
    for (const url of pk.photos || []) {
      try {
        const { type, buffer } = await download(url, 2.5 * 1024 * 1024);
        const doc = await PressPhoto.create({ artist: artist._id, type, data: buffer });
        artist.presskit.photos.push({ id: doc._id, w: 0, h: 0 });
        ok++;
      } catch (err) {
        notes.push(`foto no descargada (${err.message})`);
      }
    }
    if (ok) notes.push(`${ok} fotos de prensa`);
    await fillCovers(artist);
    await artist.save();
    console.log(`Presskit: ${artist.name} → creado${notes.length ? ` (${notes.join(', ')})` : ''}`);
  }

  // Crea las colecciones e índices (incluida "users", aún vacía).
  // Eventos de server/data/events.js: solo se crean si no existen.
  for (const e of events) {
    const { imageUrl, ...data } = e;
    let ev = await Event.findOne({ slug: e.slug });
    const isNew = !ev;
    if (isNew) ev = await Event.create({ ...data, startsAt: new Date(e.startsAt) });
    let img = '';
    if (imageUrl && !ev.image) {
      try {
        const r = await fetch(imageUrl, { signal: AbortSignal.timeout(20000) });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        await saveEventImage(ev, checkImageBuffer(Buffer.from(await r.arrayBuffer()), r.headers.get('content-type')));
        await ev.save();
        img = ' + imagen descargada';
      } catch (err) {
        img = ` (no se pudo descargar la imagen: ${err.message}; súbela desde el panel)`;
      }
    }
    console.log(`Evento: ${ev.title} → ${isNew ? 'creado' : 'ya existía, sin cambios'}${img}`);
  }

  // Crea todas las colecciones e índices (también las de entradas, aunque estén vacías).
  const models = [Label, Artist, User, Photo, PressPhoto, Event, EventImage, TicketType, Order, Proof, Ticket];
  for (const M of models) {
    await M.createCollection().catch((e) => {
      if (e?.codeName !== 'NamespaceExists') throw e;
    });
    await M.init();
  }
  console.log(`Colecciones e índices listos: ${models.map((M) => M.collection.collectionName).join(', ')}`);
  console.log('Listo.');
} catch (e) {
  console.error('Error:', e.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
