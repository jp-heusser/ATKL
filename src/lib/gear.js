/* Equipos para el rider técnico del presskit. kind = qué dibujo se muestra (components/GearArt.astro). */
export const GEAR = {
  players: [
    {
      brand: 'Pioneer DJ',
      items: [
        ['cdj-3000x', 'CDJ-3000X'],
        ['cdj-3000', 'CDJ-3000'],
        ['cdj-2000nxs2', 'CDJ-2000NXS2'],
        ['cdj-900nxs', 'CDJ-900NXS'],
        ['xdj-1000mk2', 'XDJ-1000MK2'],
      ],
      kind: 'player',
    },
    {
      brand: 'Denon DJ',
      items: [
        ['sc6000', 'SC6000 Prime'],
        ['sc6000m', 'SC6000M Prime'],
        ['sc5000', 'SC5000 Prime'],
      ],
      kind: 'player-touch',
    },
    { brand: 'Technics', items: [['sl-1200mk7', 'SL-1200MK7 (vinilo)']], kind: 'turntable' },
  ],
  mixers: [
    {
      brand: 'Pioneer DJ',
      items: [
        ['djm-v10', 'DJM-V10'],
        ['djm-a9', 'DJM-A9'],
        ['djm-900nxs2', 'DJM-900NXS2'],
        ['djm-750mk2', 'DJM-750MK2'],
      ],
      kind: 'mixer',
    },
    {
      brand: 'Allen & Heath',
      items: [
        ['xone-96', 'Xone:96'],
        ['xone-92', 'Xone:92'],
        ['xone-px5', 'Xone:PX5'],
        ['xone-43', 'Xone:43'],
      ],
      kind: 'mixer-xone',
    },
    {
      brand: 'Denon DJ',
      items: [
        ['x1850', 'X1850 Prime'],
        ['x1800', 'X1800 Prime'],
      ],
      kind: 'mixer',
    },
  ],
  // Live / controladores (Native Instruments Traktor). El artista suele llevarlos: ver "Lo lleva el artista".
  live: [
    {
      brand: 'Traktor',
      items: [
        ['traktor-s4-mk3', 'Kontrol S4 MK3'],
        ['traktor-s3', 'Kontrol S3'],
        ['traktor-s2-mk3', 'Kontrol S2 MK3'],
        ['traktor-mx2', 'MX2'],
      ],
      kind: 'controller',
    },
    {
      brand: 'Traktor',
      items: [
        ['traktor-z1-mk2', 'Kontrol Z1 MK2'],
        ['traktor-x1-mk3', 'Kontrol X1 MK3'],
        ['traktor-f1', 'Kontrol F1'],
        ['traktor-d2', 'Kontrol D2'],
      ],
      kind: 'controller-small',
    },
    { brand: 'Traktor', items: [['traktor-pro-4', 'Traktor Pro 4 (laptop)']], kind: 'laptop' },
  ],
};

const index = (groups) =>
  Object.fromEntries(groups.flatMap((g) => g.items.map(([key, model]) => [key, { key, model, brand: g.brand, kind: g.kind }])));
export const PLAYERS = index(GEAR.players);
export const MIXERS = index(GEAR.mixers);
export const LIVE = index(GEAR.live);
