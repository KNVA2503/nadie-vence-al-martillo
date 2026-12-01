import { DOOR, ROOM } from '../../entities/Room.js';
import { Builder } from './Builder.js';

const SKIN = 0.08;
const WALL = 0xe3cfa0;

/**
 * Exterior de la casa: forra de color las paredes de la sala (que por dentro
 * se ven oscuras), le pone techo rojo, marco de puerta, ventanas y chimenea.
 * Todo es decoración encima de las paredes de Room.js, salvo la chimenea.
 */
export function buildHouseExterior() {
  const b = new Builder();
  const { halfX, halfZ, height } = ROOM;
  const outerX = halfX + 1;
  const outerZ = halfZ + 1;
  const skin = (cx, cy, cz, sx, sy, sz, color = WALL) => b.box(cx, cy, cz, sx, sy, sz, color, { outline: 0, cast: false });

  skin(0, height / 2, -outerZ - SKIN / 2, outerX * 2, height, SKIN);
  skin(-outerX - SKIN / 2, height / 2, 0, SKIN, height, outerZ * 2);
  skin(outerX + SKIN / 2, height / 2, 0, SKIN, height, outerZ * 2);
  const side = (outerX - DOOR.halfWidth) / 2;
  skin(-(DOOR.halfWidth + side), height / 2, outerZ + SKIN / 2, side * 2, height, SKIN);
  skin(DOOR.halfWidth + side, height / 2, outerZ + SKIN / 2, side * 2, height, SKIN);
  skin(0, (height + DOOR.height) / 2, outerZ + SKIN / 2, DOOR.halfWidth * 2, height - DOOR.height, SKIN);
  // Zócalo oscuro para asentar la casa en el pasto
  for (const [cx, cz, sx, sz] of [[0, -outerZ - 0.1, outerX * 2 + 0.2, 0.2], [-outerX - 0.1, 0, 0.2, outerZ * 2], [outerX + 0.1, 0, 0.2, outerZ * 2]]) {
    b.box(cx, 0.3, cz, sx, 0.6, sz, 0x7a6a56, { outline: 0, cast: false });
  }

  // Techo (la parte de arriba de la sala es plana y se puede caminar sobre ella)
  b.box(0, height + 1 + 0.03, 0, outerX * 2 + 0.6, 0.06, outerZ * 2 + 0.6, 0x9a4a38, { outline: 0, cast: false });
  b.box(-6, height + 2.2, 3, 1.4, 2.4, 1.4, 0x8a5a48, { solid: true });
  b.box(-6, height + 3.55, 3, 1.8, 0.3, 1.8, 0x5a3a30, { outline: 0.02 });

  // Marco y tapete de la puerta
  for (const sx of [-1, 1]) b.box(sx * (DOOR.halfWidth + 0.15), DOOR.height / 2, outerZ + 0.2, 0.3, DOOR.height, 0.5, 0x6a4624);
  b.box(0, DOOR.height + 0.15, outerZ + 0.2, DOOR.halfWidth * 2 + 0.6, 0.3, 0.5, 0x6a4624);
  b.box(0, 0.03, outerZ + 1.4, 3.6, 0.06, 1.4, 0xb04a3a, { outline: 0, cast: false });

  // Ventanas: marco blanco con vidrio que brilla un poco
  const windows = [[-7, 3.4, outerZ + SKIN], [7, 3.4, outerZ + SKIN]];
  for (const [wx, wy, wz] of windows) {
    b.box(wx, wy, wz + 0.04, 2.6, 2.2, 0.1, 0xffffff, { outline: 0.02, cast: false });
    b.box(wx, wy, wz + 0.1, 2.2, 1.8, 0.06, 0x8fc8ff, { outline: 0, cast: false, emissive: 0x3a6a9a, emissiveIntensity: 0.6 });
  }
  for (const wz of [-3.5, 3.5]) {
    b.box(outerX + SKIN + 0.04, 3.4, wz, 0.1, 2.2, 2.6, 0xffffff, { outline: 0.02, cast: false });
    b.box(outerX + SKIN + 0.1, 3.4, wz, 0.06, 1.8, 2.2, 0x8fc8ff, { outline: 0, cast: false, emissive: 0x3a6a9a, emissiveIntensity: 0.6 });
  }
  return b;
}
