import mongoose from 'mongoose';
import { linkSchema } from './shared.js';
import { PLAYERS, MIXERS, LIVE } from '../../src/lib/gear.js';

const short = (max) => ({ type: String, trim: true, default: '', maxlength: max });
const tags = (maxItems, maxLen, msg) => ({
  type: [{ type: String, trim: true, maxlength: maxLen }],
  default: [],
  validate: [(v) => v.length <= maxItems, msg],
});

// Lanzamiento del presskit: un enlace más su carátula (URL https de una imagen).
const releaseSchema = linkSchema.clone();
releaseSchema.add({
  image: { type: String, trim: true, default: '', maxlength: 500, match: [/^$|^https:\/\//, 'La carátula debe ser una URL https://'] },
  // Reproductor de Bandcamp: "album=123" o "track=456" (se obtiene solo al guardar un enlace de Bandcamp).
  bandcamp: { type: String, default: '', match: [/^$|^(album|track)=\d{1,12}$/, 'Reproductor de Bandcamp no válido'] },
});

/* Presskit: ficha para bookers y prensa (/slug/presskit). Las fotos de prensa se guardan en "pressphotos";
   aquí solo queda su lista (id + tamaño) en el orden en que se muestran. */
const presskitSchema = new mongoose.Schema(
  {
    published: { type: Boolean, default: false },
    tagline: short(160), // una línea bajo el nombre
    genres: tags(10, 40, 'Máximo 10 géneros'),
    bio: short(1200), // bio corta (la que se lee primero)
    bioFull: short(8000), // bio completa (se despliega)
    formats: tags(6, 40, 'Máximo 6 formatos'), // DJ set, Live, B2B…
    affiliations: tags(10, 80, 'Máximo 10 sellos o colectivos'),
    sets: { type: [linkSchema], default: [], validate: [(v) => v.length <= 12, 'Máximo 12 sets'] },
    releases: { type: [releaseSchema], default: [], validate: [(v) => v.length <= 40, 'Máximo 40 lanzamientos'] },
    videos: { type: [linkSchema], default: [], validate: [(v) => v.length <= 8, 'Máximo 8 videos'] },
    venues: tags(60, 100, 'Máximo 60 clubes o fiestas'),
    rider: short(4000), // notas del rider (monitores, conexiones, etc.)
    // Equipos del rider (claves de src/lib/gear.js). Vacío = sin especificar.
    gear: {
      players: { type: String, default: '', enum: { values: ['', ...Object.keys(PLAYERS)], message: 'Reproductor no válido' } },
      playersQty: { type: Number, default: 2, min: 1, max: 4 },
      mixer: { type: String, default: '', enum: { values: ['', ...Object.keys(MIXERS)], message: 'Mixer no válido' } },
      live: { type: String, default: '', enum: { values: ['', ...Object.keys(LIVE)], message: 'Equipo live no válido' } },
      liveQty: { type: Number, default: 1, min: 1, max: 4 },
      liveOwn: { type: Boolean, default: true }, // lo lleva el artista
    },
    booking: {
      name: short(80),
      email: { ...short(120), match: [/^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Correo de booking no válido'] },
      phone: short(40),
    },
    pressUrl: { ...short(500), match: [/^$|^https:\/\//, 'El enlace de descarga debe empezar con https://'] },
    photos: {
      type: [{ _id: false, id: mongoose.Schema.Types.ObjectId, w: Number, h: Number }],
      default: [],
    },
  },
  { _id: false },
);

const artistSchema = new mongoose.Schema(
  {
    // Identificador de su página: tusitio.com/slug
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9]+(-[a-z0-9]+)*$/, 'El slug solo admite minúsculas, números y guiones'],
      maxlength: 60,
      // nombres reservados por las pantallas de la web
      validate: { validator: (v) => !['acceso', 'panel', 'api', 'assets', 'index', 'evento', 'pedido', 'puerta'].includes(v), message: 'Ese slug está reservado' },
    },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    role: { type: String, trim: true, default: '', maxlength: 80 },
    city: { type: String, trim: true, default: '', maxlength: 60 },
    photo: { type: String, trim: true, default: '', maxlength: 500 }, // ruta en public/ o URL https
    // Íconos de redes bajo el nombre (igual que los del sello).
    socials: { type: [linkSchema], default: [], validate: [(v) => v.length <= 10, 'Máximo 10 íconos de redes'] },
    links: { type: [linkSchema], default: [], validate: [(v) => v.length <= 30, 'Máximo 30 enlaces'] },
    // Obsoleto: destacados de Instagram de una versión anterior. Ahora van en links con embed: true;
    // se migran solos la próxima vez que se guarda el perfil.
    instagram: { type: [String], default: [] },
    presskit: { type: presskitSchema, default: () => ({}) },
    order: { type: Number, default: 0 }, // posición en la lista
    active: { type: Boolean, default: true }, // false = oculto en la web
    // Cuenta que podrá editar este perfil (cuando exista el login).
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true },
);

artistSchema.index({ active: 1, order: 1, name: 1 });

export default mongoose.model('Artist', artistSchema);
