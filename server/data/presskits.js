/* Presskits iniciales que carga "npm run seed".
   Solo se cargan si el artista aún no tiene presskit (sin bio ni fotos): lo editado en el panel no se pisa.
   photos: URLs de imágenes (JPG, PNG o WebP) que el seed descarga y guarda en la base como fotos de prensa.
   profilePhoto: si el artista no tiene foto de perfil en la base, se usa esta. */
export const presskits = [
  {
    slug: 'desmont-landvik',
    socials: [
      'https://www.instagram.com/desmontlandvik/',
      'https://on.soundcloud.com/tAwKU0d8BWOERA4juP',
      'https://www.youtube.com/@desmontlandvikdj',
    ],
    profilePhoto:
      'https://samavelpointappprodwe.blob.core.windows.net/app-images/artist/3bc800f8-7716-4b9c-9683-a7fbf63fa8eb/profile/profileimage-1758536208061-b8c7f484-fa10-450f-be16-7a25a0460c59.webp',
    presskit: {
      published: true,
      tagline: 'Hard Techno crudo y de bodega, desde Rancagua',
      genres: ['Hard Techno', 'Industrial'],
      bio:
        'Desmont Landvik es DJ y productor de Hard Techno de Rancagua, parte del roster de ATKL Records. Sus sets van directo a la pista: bombos duros, ritmos industriales y una energía constante pensada para bodegas y clubes oscuros.',
      bioFull:
        'Desmont Landvik es DJ y productor de Hard Techno de Rancagua, Chile, y forma parte de ATKL Records.\n\n' +
        'En enero de 2025 lanzó «Exotikeo Duro (Original Mix)» en el compilado Unknown VA II de ATKL Records, disponible en Spotify y Beatport.\n\n' +
        'En 2026 comenzó Warehouse Sessions, su serie de sets grabados en YouTube: #001 Initiation, #002 Steel Factory y #003 Into The Tunnel, un recorrido por el Hard Techno más industrial.\n\n' +
        'Ha sido parte de los line-ups de ATKL, como Grooveland Apocalypse en La Fabrika (Rancagua).',
      formats: ['DJ set', 'Producción'],
      affiliations: ['ATKL Records'],
      sets: [
        { url: 'https://maveltree.com/l/link/3022', label: 'Warehouse Sessions · todos los sets', icon: 'youtube' },
        { url: 'https://maveltree.com/es/desmont-landvik/music/warehouse-sessions-003-into-the-tunnel-1785904871906-4559', label: 'Warehouse Sessions #003 · Into The Tunnel', icon: 'youtube' },
        { url: 'https://on.soundcloud.com/tAwKU0d8BWOERA4juP', label: 'SoundCloud' },
      ],
      releases: [
        { url: 'https://open.spotify.com/track/2emf5ixBnhgaTYn2Ycosqz', label: 'Exotikeo Duro (Original Mix) · ATKL Records · 2025' },
        { url: 'https://maveltree.com/l/track/4efab9bd-1b81-4e64-a59d-0f91ff9d97fc?store=beatport', label: 'Exotikeo Duro (Original Mix) · Unknown VA II', icon: 'beatport' },
      ],
      videos: [
        { url: 'https://youtu.be/VyUzf8bwogY', label: 'Warehouse Sessions #002 · Steel Factory', embed: true },
        { url: 'https://youtu.be/1giXQ_IhCbM', label: 'Warehouse Sessions #001 · Initiation', embed: true },
      ],
      venues: ['Grooveland Apocalypse · La Fabrika, Rancagua'],
      rider: '',
      booking: { name: 'ATKL Records', email: '', phone: '' },
      pressUrl: 'https://www.mavelpoint.com/es/artist/desmont-landvik/overview',
    },
    photos: [
      'https://samavelpointappprodwe.blob.core.windows.net/app-images/artist/3bc800f8-7716-4b9c-9683-a7fbf63fa8eb/profile/profileimage-1758536208061-b8c7f484-fa10-450f-be16-7a25a0460c59.webp',
      'https://samavelpointappprodwe.blob.core.windows.net/app-images/artist/3bc800f8-7716-4b9c-9683-a7fbf63fa8eb/cover/coverimage-1785904987365-dd606d72-d192-493c-a8a7-4f46636b5368.webp',
    ],
  },
];
