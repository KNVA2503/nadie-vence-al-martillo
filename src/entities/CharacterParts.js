import * as THREE from 'three';
import { toonMesh } from '../render/ToonMaterials.js';

/**
 * Piezas comunes para armar personajes con primitivas: geometrías, ojos que
 * parpadean, bocas que se abren, brazos y piernas con pivote.
 */

export const sphere = (r) => new THREE.SphereGeometry(r, 20, 14);
export const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
export const cyl = (r, h) => new THREE.CylinderGeometry(r, r, h, 12);
export const cone = (r, h) => new THREE.ConeGeometry(r, h, 10);

/** Coloca un mesh en (x, y, z) dentro de un padre y lo devuelve. */
export function put(parent, mesh, x, y, z) {
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

/** Elipsoide toon: esfera de radio `r` estirada por (sx, sy, sz). */
export function blob(parent, r, [sx, sy, sz], color, x, y, z, opts) {
  const mesh = put(parent, toonMesh(sphere(r), color, opts), x, y, z);
  mesh.scale.set(sx, sy, sz);
  return mesh;
}

/** Raíz de un personaje: `group` se mueve, `rig` (en la cadera) se inclina y rueda. */
export function makeRoot(hipHeight) {
  const group = new THREE.Group();
  const rig = new THREE.Group();
  rig.position.y = hipHeight;
  group.add(rig);
  return { group, rig };
}

/** Brazo: pivote en el hombro, tubo cónico y mano. */
export function makeLimb(parent, x, y, color, handColor, length, radius) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, 0);
  const arm = new THREE.CylinderGeometry(radius, radius * 0.8, length, 10);
  put(pivot, toonMesh(arm, color, { outline: 0.02 }), 0, -length / 2, 0);
  put(pivot, toonMesh(sphere(radius * 1.45), handColor, { outline: 0.02 }), 0, -length, 0);
  parent.add(pivot);
  return pivot;
}

/** Pierna: pivote en la cadera, tubo y zapato (la punta del pie queda en +Z). */
export function makeLeg(parent, x, y, color, footColor, length, radius) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, 0);
  const leg = new THREE.CylinderGeometry(radius, radius * 0.85, length, 10);
  put(pivot, toonMesh(leg, color, { outline: 0.02 }), 0, -length / 2, 0);
  put(pivot, toonMesh(box(radius * 2.4, radius * 1.3, radius * 4), footColor, { outline: 0.02 }), 0, -length, radius * 0.9);
  parent.add(pivot);
  return pivot;
}

/**
 * Ojo ovalado con pupila. Devuelve el grupo del ojo: el animador le baja la
 * escala en Y para parpadear.
 */
export function makeEye(parent, x, y, z, r, { pupil = 0.5, white = 0xf0f0f0 } = {}) {
  const eye = new THREE.Group();
  eye.position.set(x, y, z);
  const ball = put(eye, toonMesh(sphere(r), white, { outline: 0.012, cast: false }), 0, 0, 0);
  ball.scale.set(1, 1.2, 0.6);
  put(eye, toonMesh(sphere(r * pupil), 0x000000, { outline: 0, cast: false }), 0, -r * 0.05, r * 0.42);
  parent.add(eye);
  return eye;
}

/** Boca: elipse oscura que se abre al hablar (el animador cambia su escala en Y). */
export function makeMouth(parent, x, y, z, width, color = 0x2a0e12) {
  const mouth = put(parent, toonMesh(sphere(width / 2), color, { outline: 0, cast: false }), x, y, z);
  mouth.scale.set(1, 0.1, 0.25);
  mouth.userData.baseY = 0.1;
  return mouth;
}

/** Ceja: barrita inclinada (`tilt` > 0 la baja hacia el centro: gesto de enojo). */
export function makeBrow(parent, x, y, z, width, tilt, color = 0x111111) {
  const brow = put(parent, toonMesh(box(width, width * 0.22, width * 0.2), color, { outline: 0, cast: false }), x, y, z);
  brow.rotation.z = tilt;
  return brow;
}
