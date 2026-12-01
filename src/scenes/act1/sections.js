/**
 * Las tres secciones del arcade (datos puros). Se avanzan en X; al llegar a
 * `arenaX - LOCK_MARGIN` se bloquea la pantalla y aparecen los enemigos de `spawns`.
 * `side` = por qué borde entran (1 derecha, -1 izquierda); `props` = [tipo, dx, z] relativos a arenaX.
 */
export const SECTIONS = [
  {
    id: 'street', title: 'ROUND 1', subtitle: 'LA CALLE',
    xStart: 0, xEnd: 40, arenaX: 24,
    spawns: [
      { kind: 'thug', variant: 0, side: 1, z: -1.2, delay: 0 },
      { kind: 'thug', variant: 1, side: -1, z: 1, delay: 1.2 },
      { kind: 'thug', variant: 2, side: 1, z: 0.2, delay: 2.6 },
    ],
    props: [],
  },
  {
    id: 'alley', title: 'ROUND 2', subtitle: 'EL CALLEJON',
    xStart: 40, xEnd: 70, arenaX: 56,
    spawns: [{ kind: 'miniBoss', variant: 0, side: 1, z: 0, delay: 0.5 }],
    props: [],
  },
  {
    id: 'roof', title: 'ROUND 3', subtitle: 'LA AZOTEA',
    xStart: 70, xEnd: 104, arenaX: 88,
    spawns: [{ kind: 'martillo', variant: 0, side: 1, z: 0, delay: 1.5 }],
    props: [['chair', -5, -1], ['table', -1.5, 1.4], ['can', 3, -1.4], ['chair', 5.2, 1], ['can', -6.2, 1.3]],
  },
];

/** Distancia antes de la arena a la que se bloquea la pantalla. */
export const LOCK_MARGIN = 4;
