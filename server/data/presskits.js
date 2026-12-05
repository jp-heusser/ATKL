/* Presskits iniciales que carga "npm run seed".
   Solo se cargan si el artista aún no tiene presskit (sin bio ni fotos): lo editado en el panel no se pisa.
   photos: URLs de imágenes (JPG, PNG o WebP) que el seed descarga y guarda en la base como fotos de prensa.
   gear: equipos del rider (claves de src/lib/gear.js). Si el presskit ya existe y no tiene equipos, se completan.
   releases[].image: carátula (URL https). releases[].bandcamp: reproductor ("album=ID").
   Si el presskit ya existe, solo se completan carátulas y reproductores que falten, y se cambian los enlaces de búsqueda
   de Bandcamp por el enlace real cuando el seed lo tiene (mismo título).
   city: ciudad del artista, solo si no tiene una.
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
  {
    slug: 'jeremias-hinojosa',
    profilePhoto: 'https://media.ghost-collective.com/ghost-collective/073cbb1e-56f4-44c3-8114-330abcfd8e2f/1792022983368-91e993d7-09b0-4e19-9b02-81b346dabcdc.webp',
    presskit: {
      published: true,
      tagline: 'Techno crudo e hipnótico para el club, entre el hardgroove y el loop',
      genres: ['Hardgroove', 'Hypnotic Techno', 'Minimal', 'Groovy Techno'],
      bio:
        'Jeremías Hinojosa es DJ y productor chileno radicado en Santiago. Su música es techno crudo pensado para el club: secuencias rítmicas, loops percusivos, bajos densos y texturas envolventes que llevan la pista a un estado hipnótico.',
      bioFull:
        'Jeremías Hinojosa es DJ y productor chileno radicado en Santiago. Se mueve entre el hardgroove y el techno hipnótico, con pasadas por el minimal y el groovy techno, siempre con la pista de baile como destino.\n\n' +
        'Como productor ha lanzado Looper EP, Seduction EP, Passionate Impulse y Red Star (SGR006), además de tracks como Extradose, Mullet Boy, Flame y My Name Is Jere. Es parte de Faster Recordings.\n\n' +
        'Ha grabado sets para OPMD (OPMD.027), Yax Invites (#201), HEAVY Radio Podcast (003) y Grooveroom x Deepa (Vol. 09), y ha tocado en Radikals, Misa Chile y Mimas Club.',
      formats: ['DJ set', 'Producción'],
      affiliations: ['Faster Recordings', 'ATKL Records', 'Ghost Collective'],
      sets: [
        { url: 'https://soundcloud.com/search?q=OPMD.027%20Jeremias%20Hinojosa', label: 'OPMD.027 · Jeremías Hinojosa', icon: 'soundcloud' },
        { url: 'https://soundcloud.com/search?q=Yax%20Invites%20201%20Jeremias%20Hinojosa', label: 'Yax Invites #201', icon: 'soundcloud' },
        { url: 'https://soundcloud.com/search?q=HEAVY%20Radio%20Podcast%20003%20Jeremias%20Hinojosa', label: 'HEAVY Radio Podcast [003]', icon: 'soundcloud' },
        { url: 'https://soundcloud.com/jeremiashinojosa', label: 'Todos los sets en SoundCloud' },
      ],
      releases: [
        { url: 'https://bandcamp.com/search?q=Jeremias+Hinojosa+Looper+EP', label: 'Looper EP', icon: 'bandcamp', image: 'https://f4.bcbits.com/img/a1201025740_5.jpg' },
        { url: 'https://southgr.bandcamp.com/album/sgr006-jeremias-hinojosa-red-star', label: 'Red Star · South Groove · 2025', icon: 'bandcamp', image: 'https://f4.bcbits.com/img/a1903368741_5.jpg', bandcamp: 'album=1800011095' },
        { url: 'https://bandcamp.com/search?q=Jeremias+Hinojosa+Seduction+EP', label: 'Seduction EP', icon: 'bandcamp', image: 'https://f4.bcbits.com/img/a1510864705_5.jpg' },
        { url: 'https://conceptualformula.bandcamp.com/album/passionate-impulse', label: 'Passionate Impulse · Conceptual Formula · 2023', icon: 'bandcamp', image: 'https://f4.bcbits.com/img/a2790996624_5.jpg', bandcamp: 'album=257769250' },
        { url: 'https://bandcamp.com/search?q=Jeremias+Hinojosa+Extradose', label: 'Extradose · track', icon: 'bandcamp', image: 'https://f4.bcbits.com/img/a4132419328_5.jpg' },
        { url: 'https://bandcamp.com/search?q=Jeremias+Hinojosa+Mullet+Boy', label: 'Mullet Boy · track', icon: 'bandcamp', image: 'https://f4.bcbits.com/img/a3288799782_5.jpg' },
        { url: 'https://bandcamp.com/search?q=Jeremias+Hinojosa+Flame', label: 'Flame · track', icon: 'bandcamp', image: 'https://f4.bcbits.com/img/a1115631150_5.jpg' },
        { url: 'https://bandcamp.com/search?q=Jeremias+Hinojosa+My+Name+Is+Jere', label: 'My Name Is Jere · track', icon: 'bandcamp', image: 'https://f4.bcbits.com/img/a1562602725_5.jpg' },
        { url: 'https://open.spotify.com/intl-es/artist/5U9nZ1AT3Qt6pauSpU230X', label: 'Discografía en Spotify' },
      ],
      videos: [
        { url: 'https://www.youtube.com/watch?v=5f9nulyOq1o', label: 'Grooveroom x Deepa VOL 09 · Jeremías Hinojosa', embed: true },
      ],
      venues: ['Radikals, Santiago', 'Misa Chile, Santiago', 'Mimas Club', 'Grooveland Apocalypse · La Fabrika, Rancagua'],
      rider: 'Monitores de cabina a la altura del DJ.',
      // Rider (claves de src/lib/gear.js). Ghost no publica su rider: es el setup estándar de club; ajústalo en el panel.
      gear: { players: 'cdj-3000', playersQty: 2, mixer: 'djm-900nxs2' },
      booking: { name: 'Ghost Collective', email: 'contact@ghost-collective.com', phone: '' },
      pressUrl: 'https://ghost-collective.com/jeremias-hinojosa',
    },
    photos: [
      'https://media.ghost-collective.com/ghost-collective/073cbb1e-56f4-44c3-8114-330abcfd8e2f/1792022983368-91e993d7-09b0-4e19-9b02-81b346dabcdc.webp',
      'https://media.ghost-collective.com/ghost-collective/073cbb1e-56f4-44c3-8114-330abcfd8e2f/1792022080550-88154d55-9c76-4361-ba3d-375bb53bed28.webp',
      'https://media.ghost-collective.com/ghost-collective/073cbb1e-56f4-44c3-8114-330abcfd8e2f/1792021818964-92ef888e-8389-4cb6-ba60-046aa2648f05.webp',
      'https://media.ghost-collective.com/ghost-collective/073cbb1e-56f4-44c3-8114-330abcfd8e2f/1792021896477-36fc1eb6-dddf-4650-85e1-c6ca13fc5a1f.webp',
      'https://media.ghost-collective.com/ghost-collective/073cbb1e-56f4-44c3-8114-330abcfd8e2f/1792022641769-92fd2f10-760d-4042-8a7b-88319f8dc535.webp',
    ],
  },
  {
    slug: 'dkstle',
    city: 'Santiago',
    socials: [
      'https://www.instagram.com/dkstle/',
      'https://soundcloud.com/dkstle',
      'https://www.facebook.com/dkstledj/',
      'https://esponsor.com/dkstle',
    ],
    profilePhoto: 'https://media.esponsor.com/media/public/images/09nx2p2mjn/conversions/phpwYUWRt-web.webp',
    presskit: {
      published: true,
      tagline: 'Bajos potentes, texturas crudas y distorsionadas: techno industrial desde Santiago',
      genres: ['Industrial Techno', 'Hard Techno', 'Breaks', 'Drum & Bass'],
      bio:
        'DKSTLE (Daniella Castillo) es DJ de Santiago de Chile. Su sonido se mueve entre bajos potentes, atmósferas hipnóticas y texturas crudas y distorsionadas: música estridente, oscura y envolvente para la pista.',
      bioFull:
        'DKSTLE es el proyecto de Daniella Castillo, DJ santiaguina que empezó a mezclar a los 14 años y se dedica profesionalmente desde 2016, con presentaciones a lo largo de Chile.\n\n' +
        'Sus sets van del techno industrial más pesado a los breaks acelerados y el drum and bass, pasando de texturas frías y ásperas a momentos de pura energía. Su gusto por el hardcore punk y el metal extremo explica buena parte de esa crudeza.\n\n' +
        'Fue residente de Espacio 93, parte de Click Artist Agency (2019) y del colectivo Ecosystem Productions (2020), y co-conductora de «The Outsiders» junto a ANATTA en Fnoob Techno Radio. Grabó el Dactilar Podcast Vol.2 / 004.\n\n' +
        'Además de DJ es instructora de DJ, cantante y artista multidisciplinaria.',
      formats: ['DJ set', 'Clases de DJ'],
      affiliations: ['ATKL Records', 'Ecosystem Productions', 'Fnoob Techno Radio · The Outsiders'],
      sets: [
        { url: 'https://soundcloud.com/dkstle', label: 'Sets en SoundCloud' },
        { url: 'https://soundcloud.com/search?q=Dactilar%20Podcast%20Dkstle', label: 'Dactilar Podcast Vol.2 / 004', icon: 'soundcloud' },
        { url: 'https://soundcloud.com/search?q=The%20Outsiders%20Dkstle%20Anatta', label: 'The Outsiders · Fnoob Techno Radio', icon: 'soundcloud' },
      ],
      releases: [],
      videos: [
        { url: 'https://www.youtube.com/watch?v=Ae-RhaWq5oU', label: 'Tripticon · After Infinito IV · 2019', embed: true },
        { url: 'https://www.youtube.com/watch?v=nKiXdMkbhOc', label: 'DJ set en Espacio 93 · Estudio Ventana', embed: true },
      ],
      venues: ['Espacio 93, Santiago (residente)', 'After Infinito IV · Tripticon, Santiago', 'Fnoob Techno Radio (online)'],
      rider: '',
      booking: { name: 'ATKL Records', email: '', phone: '' },
      pressUrl: 'https://esponsor.com/dkstle',
    },
    photos: ['https://media.esponsor.com/media/public/images/09nx2p2mjn/conversions/phpwYUWRt-web.webp'],
  },
];
