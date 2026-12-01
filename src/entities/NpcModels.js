import * as THREE from 'three';
import { toonMesh } from '../render/ToonMaterials.js';
import { blob, box, cone, cyl, makeBrow, makeEye, makeLeg, makeLimb, makeMouth, makeRoot, put, sphere } from './CharacterParts.js';

/**
 * Modelos de los personajes del Acto 2 con primitivas (diseños originales,
 * inspirados en el estilo de la serie). Misma convención que CharacterModels:
 * miran hacia +Z, origen en los pies y { group, rig, parts, head, eyes, mouth }.
 */

/** Cabeza como grupo (para que el animador la incline al hablar). */
function makeHead(rig, y) {
  const head = new THREE.Group();
  head.position.set(0, y, 0);
  rig.add(head);
  return head;
}

/** Skips: yeti altísimo de pelaje blanco, hombros anchos, hocico crema, cejas gruesas y cinturón de herramientas. */
export function buildSkips() {
  const FUR = 0xf1efe8;
  const SKIN = 0xe9c9a0;
  const { group, rig } = makeRoot(0.84);

  put(rig, toonMesh(new THREE.CapsuleGeometry(0.46, 0.5, 6, 14), FUR), 0, 0.45, 0).scale.set(1.1, 1, 0.9);
  // Mechones del pecho y los hombros
  for (const [x, y, z, rot] of [[-0.38, 0.9, 0.12, 0.5], [0.38, 0.9, 0.12, -0.5], [-0.15, 0.1, 0.4, 0.2], [0.15, 0.1, 0.4, -0.2], [0, -0.02, 0.42, 0]]) {
    const tuft = put(rig, toonMesh(cone(0.1, 0.3), FUR, { outline: 0.02 }), x, y, z);
    tuft.rotation.set(Math.PI, 0, rot);
  }
  put(rig, toonMesh(box(0.98, 0.14, 0.62), 0x6a4a2a, { outline: 0.02 }), 0, 0.12, 0.02);
  put(rig, toonMesh(box(0.2, 0.2, 0.12), 0xd9a441, { outline: 0.015 }), 0, 0.12, 0.34);

  const head = makeHead(rig, 1.28);
  blob(head, 0.4, [1.05, 0.95, 0.95], FUR, 0, 0, 0);
  blob(head, 0.24, [1.1, 0.85, 0.6], SKIN, 0, -0.1, 0.22, { outline: 0 });
  const eyes = [-1, 1].map((side) => makeEye(head, side * 0.14, 0.07, 0.33, 0.075));
  for (const side of [-1, 1]) makeBrow(head, side * 0.14, 0.19, 0.37, 0.2, side * 0.3, 0x5a5a5a);
  blob(head, 0.05, [1.3, 0.9, 1], 0x5a2a1a, 0, -0.03, 0.4, { outline: 0 });
  const mouth = makeMouth(head, 0, -0.17, 0.36, 0.17, 0x5a2a1a);
  for (const [x, tilt, h] of [[-0.2, 0.55, 0.36], [0, 0, 0.44], [0.2, -0.55, 0.36]]) {
    const spike = put(head, toonMesh(cone(0.1, h), FUR, { outline: 0.02 }), x, 0.4, -0.02);
    spike.rotation.z = tilt;
  }

  const parts = {
    leftArm: makeLimb(rig, -0.66, 0.8, FUR, SKIN, 0.8, 0.14),
    rightArm: makeLimb(rig, 0.66, 0.8, FUR, SKIN, 0.8, 0.14),
    leftLeg: makeLeg(rig, -0.24, 0.05, FUR, 0x4a3a2a, 0.75, 0.15),
    rightLeg: makeLeg(rig, 0.24, 0.05, FUR, 0x4a3a2a, 0.75, 0.15),
  };
  group.scale.setScalar(0.94);
  return { group, rig, parts, head, eyes, mouth };
}

/** Papaleta: señor larguirucho de cabeza redonda, sombrero de copa, bigote blanco enorme y chaleco azul. */
export function buildPops() {
  const SKIN = 0xf6d9b0;
  const { group, rig } = makeRoot(1.015);

  put(rig, toonMesh(new THREE.CapsuleGeometry(0.2, 0.75, 6, 14), 0xf6eed8), 0, 0.5, 0);
  put(rig, toonMesh(box(0.44, 0.7, 0.26), 0x3a7ac8, { outline: 0.02 }), 0, 0.55, 0.05);
  for (const y of [0.45, 0.62, 0.79]) put(rig, toonMesh(sphere(0.025), 0xf6d9b0, { outline: 0 }), 0, y, 0.2);

  const head = makeHead(rig, 1.32);
  blob(head, 0.44, [1, 1, 0.95], SKIN, 0, 0, 0);
  const eyes = [-1, 1].map((side) => makeEye(head, side * 0.14, 0.1, 0.38, 0.075));
  blob(head, 0.07, [1, 1, 1], 0xf09a8a, 0, -0.02, 0.43, { outline: 0.012 });
  // Bigote grande: dos rulos y el centro
  blob(head, 0.13, [1.5, 0.8, 0.7], 0xffffff, 0, -0.13, 0.38, { outline: 0.015 });
  for (const side of [-1, 1]) {
    const curl = put(head, toonMesh(cone(0.07, 0.3), 0xffffff, { outline: 0.012 }), side * 0.24, -0.12, 0.34);
    curl.rotation.z = side * 1.3;
  }
  const mouth = makeMouth(head, 0, -0.26, 0.4, 0.13);
  // Sombrero de copa
  put(head, toonMesh(cyl(0.5, 0.05), 0x1c1c26, { outline: 0.02 }), 0, 0.38, 0);
  const crown = put(head, toonMesh(cyl(0.3, 0.42), 0x1c1c26, { outline: 0.02 }), 0, 0.6, 0);
  put(crown, toonMesh(cyl(0.305, 0.08), 0xc83a3a, { outline: 0 }), 0, -0.1, 0);

  const parts = {
    leftArm: makeLimb(rig, -0.3, 0.82, 0xf6eed8, SKIN, 0.85, 0.055),
    rightArm: makeLimb(rig, 0.3, 0.82, 0xf6eed8, SKIN, 0.85, 0.055),
    leftLeg: makeLeg(rig, -0.12, 0.05, 0x3a3f66, 0x2a2a2e, 0.98, 0.07),
    rightLeg: makeLeg(rig, 0.12, 0.05, 0x3a3f66, 0x2a2a2e, 0.98, 0.07),
  };
  group.scale.setScalar(0.8);
  return { group, rig, parts, head, eyes, mouth };
}

/** Musculoso: verde, rechoncho y ancho, playera blanca sin mangas, pelo de picos negros y sonrisota con dientes. */
export function buildMuscleMan() {
  const GREEN = 0x6bb85a;
  const { group, rig } = makeRoot(0.55);

  blob(rig, 0.5, [1.2, 1, 0.95], GREEN, 0, 0.45, 0);
  blob(rig, 0.5, [1.1, 0.85, 0.98], 0xf4f4ee, 0, 0.4, 0.04, { outline: 0.02 });
  blob(rig, 0.1, [1, 0.7, 0.3], 0xdfe0d8, 0, 0.55, 0.47, { outline: 0 });

  const head = makeHead(rig, 1.12);
  blob(head, 0.32, [1.12, 1, 1], GREEN, 0, 0, 0);
  const eyes = [-1, 1].map((side) => makeEye(head, side * 0.13, 0.07, 0.27, 0.08));
  makeBrow(head, -0.13, 0.2, 0.3, 0.17, -0.15);
  makeBrow(head, 0.13, 0.2, 0.3, 0.17, 0.15);
  const mouth = makeMouth(head, 0, -0.12, 0.31, 0.3, 0x3a0e12);
  put(head, toonMesh(box(0.27, 0.05, 0.03), 0xffffff, { outline: 0 }), 0, -0.095, 0.325);
  for (let i = -3; i <= 3; i++) {
    const spike = put(head, toonMesh(cone(0.06, 0.2), 0x1a1a22, { outline: 0.012 }), i * 0.085, 0.3 - Math.abs(i) * 0.02, -0.02);
    spike.rotation.z = -i * 0.17;
  }

  const parts = {
    leftArm: makeLimb(rig, -0.68, 0.7, GREEN, GREEN, 0.6, 0.17),
    rightArm: makeLimb(rig, 0.68, 0.7, GREEN, GREEN, 0.6, 0.17),
    leftLeg: makeLeg(rig, -0.26, 0.1, 0x3a4a8a, 0xf4f4ee, 0.5, 0.17),
    rightLeg: makeLeg(rig, 0.26, 0.1, 0x3a4a8a, 0xf4f4ee, 0.5, 0.17),
  };
  group.scale.setScalar(0.75);
  return { group, rig, parts, head, eyes, mouth };
}

/** Fantasmín: fantasma blanco que flota, con la mano en la cabeza y la cola ondulada. */
export function buildGhost() {
  const GHOST = 0xeef7ff;
  const { group, rig } = makeRoot(1.52);
  const glow = { emissive: 0x2a4a6a, emissiveIntensity: 0.5 };

  blob(rig, 0.4, [1, 1.2, 0.95], GHOST, 0, 0.2, 0, glow);
  const tail = new THREE.Group();
  tail.position.set(0, -0.2, 0);
  rig.add(tail);
  put(tail, toonMesh(new THREE.CylinderGeometry(0.38, 0.5, 0.5, 16), GHOST, glow), 0, -0.2, 0);
  // Dobladillo ondulado: bolitas alrededor del borde inferior
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    blob(tail, 0.13, [1, 1.1, 1], GHOST, Math.cos(angle) * 0.4, -0.45, Math.sin(angle) * 0.4, glow);
  }

  const head = makeHead(rig, 0.42);
  const eyes = [-1, 1].map((side) => makeEye(head, side * 0.15, 0.04, 0.33, 0.1, { pupil: 0.5 }));
  makeBrow(head, -0.15, 0.2, 0.36, 0.16, -0.1, 0x3a4a6a);
  makeBrow(head, 0.15, 0.2, 0.36, 0.16, 0.1, 0x3a4a6a);
  const mouth = makeMouth(head, 0, -0.14, 0.37, 0.18, 0x2a2a3a);

  const parts = {
    leftArm: makeLimb(rig, -0.42, 0.2, GHOST, GHOST, 0.42, 0.07),
    rightArm: makeLimb(rig, 0.42, 0.2, GHOST, GHOST, 0.62, 0.07),
  };
  // La mano derecha se apoya en la cabeza (pose fija: el animador no la mueve)
  parts.rightArm.rotation.z = -2.75;
  group.scale.setScalar(0.8);
  return { group, rig, parts, head, eyes, mouth, tail, hovers: true, pinned: ['rightArm'] };
}

/** Jimmy: vendedor bajito con lentes redondos, pelo castaño de lado, delantal verde con gafete y corbata. */
export function buildJimmy() {
  const SKIN = 0xf2cfa8;
  const { group, rig } = makeRoot(0.56);

  put(rig, toonMesh(new THREE.CapsuleGeometry(0.25, 0.32, 6, 14), 0xf4f4ee), 0, 0.32, 0).scale.set(1, 1, 0.9);
  put(rig, toonMesh(box(0.46, 0.52, 0.12), 0x3f8a52, { outline: 0.02 }), 0, 0.28, 0.17);
  put(rig, toonMesh(box(0.07, 0.34, 0.03), 0xd23a3a, { outline: 0.01 }), 0, 0.36, 0.24);
  put(rig, toonMesh(box(0.12, 0.07, 0.02), 0xfff2a0, { outline: 0.008 }), 0.12, 0.42, 0.24);

  const head = makeHead(rig, 0.84);
  blob(head, 0.3, [1.05, 1, 1], SKIN, 0, 0, 0);
  // Pelo de lado
  const hair = put(head, toonMesh(new THREE.SphereGeometry(0.315, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), 0x6a4226, { outline: 0.02 }), 0, 0.03, -0.02);
  hair.rotation.z = -0.12;
  put(head, toonMesh(cone(0.09, 0.2), 0x6a4226, { outline: 0.015 }), 0.14, 0.3, 0.1).rotation.z = -1.0;
  const eyes = [-1, 1].map((side) => makeEye(head, side * 0.115, 0.02, 0.26, 0.065));
  for (const side of [-1, 1]) {
    const frame = put(head, toonMesh(new THREE.TorusGeometry(0.1, 0.014, 8, 20), 0x2a2a30, { outline: 0 }), side * 0.115, 0.02, 0.285);
    frame.scale.set(1, 1.1, 1);
  }
  put(head, toonMesh(box(0.07, 0.014, 0.014), 0x2a2a30, { outline: 0 }), 0, 0.04, 0.29);
  const mouth = makeMouth(head, 0, -0.14, 0.27, 0.13, 0x7a2a1a);

  const parts = {
    leftArm: makeLimb(rig, -0.33, 0.5, 0xf4f4ee, SKIN, 0.42, 0.065),
    rightArm: makeLimb(rig, 0.33, 0.5, 0xf4f4ee, SKIN, 0.42, 0.065),
    leftLeg: makeLeg(rig, -0.12, 0.04, 0x4a3a66, 0x222222, 0.52, 0.075),
    rightLeg: makeLeg(rig, 0.12, 0.04, 0x4a3a66, 0x222222, 0.52, 0.075),
  };
  group.scale.setScalar(0.75);
  return { group, rig, parts, head, eyes, mouth };
}
