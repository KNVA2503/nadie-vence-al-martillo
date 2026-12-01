import * as THREE from 'three';
import { toonMesh } from '../render/ToonMaterials.js';
import { blob, box, cone, cyl, makeBrow, makeEye, makeLeg, makeLimb, makeMouth, makeRoot, put, sphere } from './CharacterParts.js';

/**
 * Modelos de personajes armados con primitivas (diseños originales,
 * inspirados en el estilo de la serie). Todos miran hacia +Z y tienen el
 * origen en los pies. Cada builder devuelve:
 *   - group: raíz que se mueve y rota.
 *   - rig: cuerpo completo, con su pivote en la cadera (para la voltereta).
 *   - parts: brazos y piernas para animarlos.
 *   - head, eyes, mouth, tail: piezas que anima CharacterAnimator.
 */

export { put };

const WHITE = 0xe4ebf6;
/** El mapache mide ~1.15 m: bajito junto al pájaro de 1.9 m. */
const CRITTER_SCALE = 0.85;
/** Benson se arma con la cabeza de globo grande; esta escala lo deja de ~1.8 m. */
const MANAGER_SCALE = 0.75;

/** Pájaro azul alto y delgado inspirado en Mordecai: cresta puntiaguda, antifaz blanco y ojazos. */
export function buildBlueJay() {
  const BLUE = 0x2f7bff;
  const DARK = 0x1d5fd6;
  const { group, rig } = makeRoot(0.686);

  const torso = put(rig, toonMesh(new THREE.CapsuleGeometry(0.15, 0.36, 6, 14), BLUE), 0, 0.27, 0);
  torso.scale.set(1, 1, 0.85);
  blob(rig, 0.15, [0.8, 1.7, 0.45], WHITE, 0, 0.3, 0.1, { outline: 0 });
  // Cinturón corto para marcar la cadera
  put(rig, toonMesh(cyl(0.155, 0.05), 0x1a2a55, { outline: 0.015 }), 0, 0.06, 0).scale.set(1, 1, 0.85);

  const head = new THREE.Group();
  head.position.set(0, 0.7, 0);
  rig.add(head);
  blob(head, 0.27, [1.05, 0.95, 1], BLUE, 0, 0, 0);
  blob(head, 0.2, [1.1, 0.8, 0.55], WHITE, 0, -0.06, 0.15, { outline: 0 });
  const eyes = [-1, 1].map((side) => makeEye(head, side * 0.115, 0.1, 0.19, 0.105, { pupil: 0.5, white: 0xf0f0f0 }));
  const beak = put(head, toonMesh(cone(0.075, 0.26), 0x1b1b24, { outline: 0.015 }), 0, -0.05, 0.3);
  beak.rotation.x = Math.PI / 2;
  beak.scale.set(1, 1, 0.6);
  const mouth = makeMouth(head, 0, -0.13, 0.27, 0.11);
  // Cresta: tres picos echados hacia atrás
  [[0, 0.3, -0.07, -0.75, 0.42, BLUE], [-0.1, 0.27, -0.05, -0.6, 0.32, DARK], [0.1, 0.27, -0.05, -0.6, 0.32, DARK]].forEach(([x, y, z, tilt, h, color], i) => {
    const spike = put(head, toonMesh(cone(0.07, h), color, { outline: 0.015 }), x, y, z);
    spike.rotation.set(tilt, 0, i === 0 ? 0 : (i === 1 ? 0.3 : -0.3));
  });

  const tail = new THREE.Group();
  tail.position.set(0, 0.1, -0.14);
  rig.add(tail);
  for (const [x, rot] of [[-0.05, 0.12], [0.05, -0.12], [0, 0]]) {
    const feather = put(tail, toonMesh(box(0.07, 0.34, 0.025), DARK, { outline: 0.012 }), x, -0.14, -0.06);
    feather.rotation.set(0.5, 0, rot);
  }

  const parts = {
    leftArm: makeLimb(rig, -0.21, 0.4, BLUE, WHITE, 0.5, 0.04),
    rightArm: makeLimb(rig, 0.21, 0.4, BLUE, WHITE, 0.5, 0.04),
    leftLeg: makeLeg(rig, -0.08, 0.02, 0x23325e, 0x15151c, 0.64, 0.04),
    rightLeg: makeLeg(rig, 0.08, 0.02, 0x23325e, 0x15151c, 0.64, 0.04),
  };
  return { group, rig, parts, head, eyes, mouth, tail };
}

/**
 * Criatura pequeña tipo mapache (inspirada en Rigby) y variantes para los amigos.
 * @param {object} o
 * @param {number} o.fur Color del pelaje.
 * @param {number} o.belly Color del vientre y el hocico.
 * @param {number} o.accent Color del antifaz y los anillos de la cola.
 * @param {number} [o.scale]
 * @param {boolean} [o.ringTail] Cola con anillos (si no, un muñón).
 */
export function buildCritter({ fur, belly, accent, scale = 1, ringTail = true }) {
  const { group, rig } = makeRoot(0.5);

  blob(rig, 0.22, [1, 1.05, 0.9], fur, 0, 0.02, 0);
  blob(rig, 0.16, [0.9, 1.2, 0.4], belly, 0, 0.0, 0.14, { outline: 0 });

  const head = new THREE.Group();
  head.position.set(0, 0.42, 0);
  rig.add(head);
  blob(head, 0.28, [1.25, 0.95, 1], fur, 0, 0, 0);
  // Antifaz oscuro que cruza los dos ojos
  blob(head, 0.2, [1.55, 0.5, 0.8], accent, 0, 0.05, 0.17, { outline: 0 });
  blob(head, 0.14, [1.3, 0.75, 0.8], belly, 0, -0.09, 0.2, { outline: 0 });
  const eyes = [-1, 1].map((side) => makeEye(head, side * 0.12, 0.07, 0.25, 0.085, { pupil: 0.45 }));
  blob(head, 0.04, [1.2, 0.8, 1], 0x111111, 0, -0.05, 0.31, { outline: 0 });
  const mouth = makeMouth(head, 0, -0.12, 0.29, 0.1);
  for (const side of [-1, 1]) {
    const ear = blob(head, 0.11, [1, 1.25, 0.5], fur, side * 0.27, 0.21, -0.02);
    ear.rotation.z = -side * 0.4;
    blob(ear, 0.07, [0.9, 1.1, 0.5], accent, 0, -0.01, 0.07, { outline: 0 });
  }

  const tail = new THREE.Group();
  tail.position.set(0, -0.08, -0.18);
  rig.add(tail);
  if (ringTail) buildRingedTail(tail, fur, accent);
  else blob(tail, 0.08, [1, 1, 1], fur, 0, 0.02, -0.06);

  const parts = {
    leftArm: makeLimb(rig, -0.25, 0.1, fur, belly, 0.28, 0.05),
    rightArm: makeLimb(rig, 0.25, 0.1, fur, belly, 0.28, 0.05),
    leftLeg: makeLeg(rig, -0.1, -0.16, fur, accent, 0.26, 0.06),
    rightLeg: makeLeg(rig, 0.1, -0.16, fur, accent, 0.26, 0.06),
  };
  group.scale.setScalar(scale * CRITTER_SCALE);
  return { group, rig, parts, head, eyes, mouth, tail };
}

/** Cola gruesa con anillos que se curva hacia arriba y atrás. */
function buildRingedTail(tail, fur, accent) {
  const SEGMENTS = 6;
  for (let i = 0; i < SEGMENTS; i++) {
    const k = i / (SEGMENTS - 1);
    const radius = 0.1 - k * 0.025;
    const ring = put(tail, toonMesh(cyl(radius, 0.13), i === SEGMENTS - 1 ? accent : (i % 2 ? accent : fur), { outline: 0.015 }), 0, 0.04 + k * 0.42, -0.1 - Math.sin(k * 1.9) * 0.26);
    ring.rotation.x = -0.4 - k * 0.9;
  }
}

/** Jefe de oficina con cabeza de máquina de chicles (inspirado en Benson): globo rojo con bolitas, camisa blanca y ceño fruncido. */
export function buildManager() {
  const { group, rig } = makeRoot(0.62);
  const SHIRT = 0xf1f1f1;
  const RED = 0xd93b4a;

  put(rig, toonMesh(new THREE.CapsuleGeometry(0.28, 0.36, 6, 14), SHIRT), 0, 0.34, 0).scale.set(1, 1, 0.85);
  put(rig, toonMesh(box(0.1, 0.42, 0.04), 0x222222, { outline: 0.01 }), 0, 0.34, 0.24);
  put(rig, toonMesh(box(0.16, 0.05, 0.05), 0x222222, { outline: 0.01 }), 0, 0.57, 0.22);

  const head = new THREE.Group();
  head.position.set(0, 1.08, 0);
  rig.add(head);
  buildGumballGlobe(head, RED);
  const eyes = [-1, 1].map((side) => makeEye(head, side * 0.18, 0.04, 0.42, 0.11, { pupil: 0.45 }));
  for (const side of [-1, 1]) makeBrow(head, side * 0.18, 0.24, 0.45, 0.28, side * 0.38);
  const mouth = makeMouth(head, 0, -0.19, 0.46, 0.22, 0x601018);

  const parts = {
    leftArm: makeLimb(rig, -0.38, 0.5, SHIRT, RED, 0.5, 0.07),
    rightArm: makeLimb(rig, 0.38, 0.5, SHIRT, RED, 0.5, 0.07),
    leftLeg: makeLeg(rig, -0.14, 0.04, 0x2a3350, 0x111111, 0.54, 0.08),
    rightLeg: makeLeg(rig, 0.14, 0.04, 0x2a3350, 0x111111, 0.54, 0.08),
  };
  group.scale.setScalar(MANAGER_SCALE);
  return { group, rig, parts, head, eyes, mouth };
}

/** Globo de vidrio rojizo con bolitas de chicle, tapa metálica arriba y collar abajo. */
function buildGumballGlobe(head, color) {
  const R = 0.5;
  // Fondo opaco (con contorno) para que el globo se lea sólido y las bolitas se vean dentro
  blob(head, R * 0.97, [1, 1, 1], 0x8f1f2e, 0, 0, 0);
  const shell = put(head, new THREE.Mesh(sphere(R), new THREE.MeshToonMaterial({ color, transparent: true, opacity: 0.42, depthWrite: false })), 0, 0, 0);
  shell.renderOrder = 2;
  const gum = [0xffd23a, 0x4cc3ff, 0x7cd957, 0xff8fd0, 0xffffff, 0xff9a3a];
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4;
    const ring = 0.16 + (i % 3) * 0.1;
    blob(head, 0.085, [1, 1, 1], gum[i % gum.length], Math.cos(a) * ring, -0.24 - (i % 4) * 0.045, Math.sin(a) * ring * 0.8 + 0.05, { outline: 0.01, cast: false });
  }
  put(head, toonMesh(cyl(0.2, 0.1), 0x6a707c, { outline: 0.02 }), 0, R + 0.04, 0);
  put(head, toonMesh(sphere(0.06), 0x9aa0ac, { outline: 0.015 }), 0, R + 0.13, 0);
  put(head, toonMesh(cyl(0.34, 0.08), 0x6a707c, { outline: 0.02 }), 0, -R + 0.02, 0);
  blob(head, 0.1, [1.4, 0.7, 0.5], 0xffffff, -0.2, 0.28, 0.4, { outline: 0, cast: false });
}
