import * as THREE from 'three';
import { toonMesh } from '../../render/ToonMaterials.js';
import { Builder } from './Builder.js';
import { buildHut } from './Hut.js';
import { LAYOUT } from './layout.js';

/** Letrero con texto dibujado en un canvas. */
function signMesh(text, width, height, background, foreground) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = Math.round((512 * height) / width);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = foreground;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
  ctx.fillStyle = foreground;
  ctx.font = 'bold 54px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 3);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: texture }));
}

/** Cobertizo de Skips: herramientas, cajas y la mesa donde espera el bulbo. */
export function buildShed() {
  const { x, z, w, d, h } = LAYOUT.shed;
  const hut = buildHut({ x, z, w, d, h, doorSide: 'e', doorHalf: 1.4, colors: { wall: 0x8a6a4a, roof: 0x5a3a2a, floor: 0x6a5238 } });
  const b = new Builder();
  b.group.add(hut.group);
  b.colliders.push(...hut.colliders);

  // Mesa con el bulbo (la parte flota encima, ver layout.parts.bulb)
  b.box(LAYOUT.parts.bulb.x, 0.45, LAYOUT.parts.bulb.z, 1.6, 0.9, 1.3, 0x6a4a2a, { solid: true });
  // Repisa con herramientas junto a la pared norte
  b.box(x, 0.5, z - d / 2 + 0.9, 5, 1, 0.9, 0x55402a, { solid: true });
  for (let i = 0; i < 5; i++) b.box(x - 2 + i, 1.2, z - d / 2 + 0.9, 0.35, 0.5, 0.35, [0xb03a3a, 0x3a6ab0, 0xd9a441, 0x4d7c5a, 0x8a4aa8][i], { outline: 0.015 });
  // Cajas y barril apilados al fondo
  b.box(x - 2.8, 0.5, z + d / 2 - 0.9, 1, 1, 1, 0xa87c46, { solid: true });
  b.box(x - 2.6, 1.4, z + d / 2 - 0.9, 0.8, 0.8, 0.8, 0xb88c52);
  b.cylinder(x + 1.2, 0.55, z + d / 2 - 0.9, 0.5, 1.1, 0x3a5a8a);
  b.collider(x + 1.2, 0.55, z + d / 2 - 0.9, 0.5, 0.55, 0.5);
  // Podadora lustrosa afuera, junto a la puerta
  b.box(x + w / 2 + 2.4, 0.4, z + 3, 1.4, 0.5, 0.8, 0xd23a3a, { solid: true });
  return b;
}

/** Tienda de electrónica de Jimmy: mostrador, repisas con teles y letrero sobre la puerta. */
export function buildStore() {
  const { x, z, w, d, h } = LAYOUT.store;
  const hut = buildHut({ x, z, w, d, h, doorSide: 'n', doorHalf: 1.6, colors: { wall: 0xe5d9c0, roof: 0x3a4a8a, floor: 0x8a8f98 } });
  const b = new Builder();
  b.group.add(hut.group);
  b.colliders.push(...hut.colliders);

  const sign = signMesh('ELECTRÓNICA JIMMY', 7, 1.2, '#1c2a5c', '#ffd45c');
  sign.position.set(x, h + 1.0, z - d / 2 - 0.4);
  b.group.add(sign);

  // Mostrador con una tele chiquita encendida en gris
  b.box(x, 0.55, z - 2.4, 6, 1.1, 1.2, 0x7a5a38, { solid: true });
  b.box(x + 1.5, 1.45, z - 2.4, 0.9, 0.7, 0.7, 0x555a63);
  b.box(x + 1.5, 1.45, z - 2.04, 0.65, 0.5, 0.04, 0xbcc4cc, { outline: 0, cast: false, emissive: 0x8a929a, emissiveIntensity: 0.7 });
  // Repisas con cajas de aparatos junto a las paredes laterales
  const colors = [0xb03a3a, 0x3a6ab0, 0xd9a441, 0x4d7c5a];
  for (const side of [-1, 1]) {
    b.box(x + side * (w / 2 - 0.8), 1, z + 0.5, 0.8, 2, 4.5, 0x55402a, { solid: true });
    for (let i = 0; i < 4; i++) {
      for (const y of [0.6, 1.4]) b.box(x + side * (w / 2 - 1.25), y, z - 1.4 + i * 1.1, 0.4, 0.5, 0.8, colors[(i + (y > 1 ? 1 : 0)) % 4], { outline: 0.015 });
    }
  }
  return b;
}

/** Tele vieja en blanco y negro (la que regala Jimmy): caja de madera, pantalla apagada y ranuras vacías. */
export function buildOldTv() {
  const group = new THREE.Group();
  const add = (geometry, color, x, y, z, opts) => {
    const mesh = toonMesh(geometry, color, opts);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
  add(new THREE.BoxGeometry(1.6, 1.2, 1.1), 0x7a5230, 0, 0, 0);
  add(new THREE.BoxGeometry(1.3, 1, 0.1), 0x2a2a2e, -0.08, 0, 0.55);
  // Pantalla: material propio para cambiarlo cuando enciende
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.82), new THREE.MeshBasicMaterial({ color: 0x0a0e12 }));
  screen.position.set(-0.08, 0, 0.61);
  group.add(screen);
  // Ranuras donde van la perilla (frente), la antena y el bulbo (arriba) y el adaptador (atrás); ver TV_SLOTS
  add(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 10), 0x1a1a1e, 0.62, 0.25, 0.56, { outline: 0 }).rotation.x = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 8), 0x1a1a1e, 0.3, 0.6, 0, { outline: 0 });
  add(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 10), 0x1a1a1e, -0.4, 0.6, -0.1, { outline: 0 });
  add(new THREE.BoxGeometry(0.3, 0.2, 0.05), 0x1a1a1e, 0, -0.2, -0.56, { outline: 0 });
  return { group, screen };
}
