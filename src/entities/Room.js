import * as THREE from 'three';
import { createAABB } from '../physics/Collision.js';
import { toonMesh } from '../render/ToonMaterials.js';

/** Medidas de la sala (metros): 20 x 14 y 7 de alto, centrada en el origen. */
export const ROOM = { halfX: 10, halfZ: 7, height: 7 };

/** Puerta de la pared sur (solo con `door: true`): mitad del ancho y alto en metros. */
export const DOOR = { halfWidth: 2, height: 4.6 };

/**
 * Construye la sala de la casa del parque: paredes, mobiliario fijo, ventana
 * y la tele vieja. Devuelve el grupo de modelos y las cajas de colisión.
 * @param {object} [o]
 * @param {boolean} [o.door] Abre una puerta en la pared sur (para entrar desde el parque).
 * @returns {{group: THREE.Group, colliders: object[], tvBody: THREE.Mesh, tvScreen: THREE.Mesh, tvPosition: THREE.Vector3}}
 */
export function buildRoom({ door = false } = {}) {
  const group = new THREE.Group();
  const colliders = [];

  /** Caja decorativa y, si `solid`, también colisionable. */
  const addBox = (cx, cy, cz, sx, sy, sz, color, { solid = false, outline = 0.03, cast = false, emissive, emissiveIntensity } = {}) => {
    const mesh = toonMesh(new THREE.BoxGeometry(sx, sy, sz), color, { outline, cast, emissive, emissiveIntensity });
    mesh.position.set(cx, cy, cz);
    group.add(mesh);
    if (solid) colliders.push(createAABB(cx, cy, cz, sx / 2, sy / 2, sz / 2));
    return mesh;
  };

  buildShell(group, colliders, door);

  // Mueble de la tele y la tele vieja (donde nace El Martillo)
  addBox(0, 0.4, -6.1, 3.2, 0.8, 1.0, 0x5a3a20, { solid: true, cast: true });
  const tvBody = addBox(0, 1.4, -6.1, 1.6, 1.2, 1.1, 0x555a63, { solid: true, cast: true });
  const tvScreen = addBox(0, 1.4, -5.53, 1.2, 0.9, 0.04, 0x05080c, { outline: 0 });
  const tvPosition = new THREE.Vector3(0, 1.4, -5.5);

  // Sillón largo mirando a la tele
  addBox(-4, 0.25, 4.8, 3.6, 0.5, 1.3, 0x7a3b3b, { solid: true, cast: true });
  addBox(-4, 0.8, 5.35, 3.6, 0.9, 0.35, 0x6a3030, { solid: true, cast: true });
  for (const s of [-1, 1]) addBox(-4 + s * 1.7, 0.55, 4.8, 0.3, 0.6, 1.3, 0x6a3030, { cast: true });

  buildBookshelf(addBox);

  // Alfombra y cuadros
  addBox(0, 0.01, 0.5, 8, 0.02, 5, 0x5b2a45, { outline: 0 });
  addBox(-4, 4.2, -6.95, 1.6, 1.1, 0.08, 0x9a7b3a, { emissive: 0x222222 });
  addBox(4.5, 3.4, -6.95, 1.1, 1.4, 0.08, 0x3a7a6a);

  return { group, colliders, tvBody, tvScreen, tvPosition };
}

/** Piso, techo, paredes (con colisión) y ventana de la pared oeste. */
function buildShell(group, colliders, door) {
  const { halfX, halfZ, height } = ROOM;
  const floor = toonMesh(new THREE.PlaneGeometry(halfX * 2, halfZ * 2), 0x5a3d27, { outline: 0 });
  floor.rotation.x = -Math.PI / 2;
  group.add(floor);

  const southWall = door
    ? [
        { c: [-(halfX + 1 + DOOR.halfWidth) / 2, height / 2, halfZ + 0.5], s: [halfX + 1 - DOOR.halfWidth, height, 1] },
        { c: [(halfX + 1 + DOOR.halfWidth) / 2, height / 2, halfZ + 0.5], s: [halfX + 1 - DOOR.halfWidth, height, 1] },
        { c: [0, (height + DOOR.height) / 2, halfZ + 0.5], s: [DOOR.halfWidth * 2, height - DOOR.height, 1] },
      ]
    : [{ c: [0, height / 2, halfZ + 0.5], s: [halfX * 2 + 2, height, 1] }];
  const walls = [
    { c: [0, height / 2, -halfZ - 0.5], s: [halfX * 2 + 2, height, 1] },
    ...southWall,
    { c: [-halfX - 0.5, height / 2, 0], s: [1, height, halfZ * 2] },
    { c: [halfX + 0.5, height / 2, 0], s: [1, height, halfZ * 2] },
    { c: [0, height + 0.5, 0], s: [halfX * 2 + 2, 1, halfZ * 2 + 2] },
  ];
  for (const { c, s } of walls) {
    const mesh = toonMesh(new THREE.BoxGeometry(...s), c[1] > height ? 0x2a2f45 : 0x3b4a6b, { outline: 0, cast: false });
    mesh.position.set(...c);
    group.add(mesh);
    colliders.push(createAABB(...c, s[0] / 2, s[1] / 2, s[2] / 2));
  }

  // Ventana con vidrio azul pálido (la luz de la luna entra por aquí)
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.6), new THREE.MeshBasicMaterial({ color: 0x5b78b8 }));
  pane.position.set(-halfX + 0.02, 3.4, 1);
  pane.rotation.y = Math.PI / 2;
  group.add(pane);
  for (const [y, sy, sz] of [[4.75, 0.1, 3.2], [2.05, 0.1, 3.2], [3.4, 2.7, 0.1]]) {
    const frame = toonMesh(new THREE.BoxGeometry(0.15, sy, sz), 0x20242e, { outline: 0, cast: false });
    frame.position.set(-halfX + 0.05, y, 1);
    group.add(frame);
  }
}

/** Librero junto a la pared este, con libros de colores. */
function buildBookshelf(addBox) {
  const x = 9.4;
  addBox(x, 1.7, -2.5, 1.2, 3.4, 3.4, 0x4a3320, { solid: true, cast: true });
  const colors = [0xb03a3a, 0x3a6ab0, 0xd9a441, 0x4d7c5a, 0x8a4aa8];
  for (const y of [0.9, 1.8, 2.7]) {
    for (let i = 0; i < 7; i++) {
      addBox(x - 0.45, y, -3.8 + i * 0.4, 0.3, 0.55, 0.3, colors[(i + Math.round(y * 3)) % colors.length], { outline: 0.01 });
    }
  }
}
