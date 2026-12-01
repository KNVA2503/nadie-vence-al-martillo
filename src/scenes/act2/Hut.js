import * as THREE from 'three';
import { createAABB } from '../../physics/Collision.js';
import { toonMesh } from '../../render/ToonMaterials.js';

const THICKNESS = 0.4;
const DOOR_HEIGHT = 2.7;

/** Cajas de una pared; con puerta se parte en dos lados y un dintel. */
function wallBoxes(side, w, d, h, doorHalf) {
  const alongX = side === 'n' || side === 's';
  const length = alongX ? w : d;
  const offset = { n: -d / 2, s: d / 2, e: w / 2, w: -w / 2 }[side];
  const pieces = doorHalf
    ? [
        { from: -length / 2, to: -doorHalf, y0: 0, y1: h },
        { from: doorHalf, to: length / 2, y0: 0, y1: h },
        { from: -doorHalf, to: doorHalf, y0: DOOR_HEIGHT, y1: h },
      ]
    : [{ from: -length / 2, to: length / 2, y0: 0, y1: h }];
  return pieces.map(({ from, to, y0, y1 }) => {
    const along = (from + to) / 2;
    const size = to - from;
    return alongX
      ? { c: [along, (y0 + y1) / 2, offset], s: [size, y1 - y0, THICKNESS] }
      : { c: [offset, (y0 + y1) / 2, along], s: [THICKNESS, y1 - y0, size] };
  });
}

/**
 * Construye una caseta enterable (cobertizo, tienda): cuatro paredes con un
 * hueco de puerta en un lado, techo y piso. El techo no proyecta sombra para
 * que el interior no quede a oscuras.
 * @param {object} o
 * @param {number} o.x Centro en el mundo.
 * @param {number} o.z
 * @param {number} o.w Ancho (eje x).
 * @param {number} o.d Fondo (eje z).
 * @param {number} o.h Alto de las paredes.
 * @param {'n'|'s'|'e'|'w'} o.doorSide Lado de la puerta.
 * @param {number} [o.doorHalf] Mitad del ancho de la puerta.
 * @param {{wall:number, roof:number, floor:number, trim?:number}} o.colors
 * @returns {{group: THREE.Group, colliders: object[]}}
 */
export function buildHut({ x, z, w, d, h, doorSide, doorHalf = 1.4, colors }) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  const colliders = [];

  for (const side of ['n', 's', 'e', 'w']) {
    for (const { c, s } of wallBoxes(side, w, d, h, side === doorSide ? doorHalf : 0)) {
      const mesh = toonMesh(new THREE.BoxGeometry(...s), colors.wall, { outline: 0.03, cast: true });
      mesh.position.set(...c);
      group.add(mesh);
      colliders.push(createAABB(x + c[0], c[1], z + c[2], s[0] / 2, s[1] / 2, s[2] / 2));
    }
  }

  const roofSize = [w + 1, 0.4, d + 1];
  const roof = toonMesh(new THREE.BoxGeometry(...roofSize), colors.roof, { outline: 0.03, cast: false });
  roof.position.set(0, h + 0.2, 0);
  group.add(roof);
  colliders.push(createAABB(x, h + 0.2, z, roofSize[0] / 2, 0.2, roofSize[2] / 2));

  const floor = toonMesh(new THREE.BoxGeometry(w - THICKNESS, 0.06, d - THICKNESS), colors.floor, { outline: 0, cast: false });
  floor.position.y = 0.03;
  group.add(floor);
  return { group, colliders };
}
