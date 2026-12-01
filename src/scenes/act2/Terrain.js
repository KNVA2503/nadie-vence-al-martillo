import * as THREE from 'three';
import { createAABB } from '../../physics/Collision.js';
import { toonMaterial, toonMesh } from '../../render/ToonMaterials.js';
import { LAYOUT, PARK_HALF } from './layout.js';

/** Senderos de tierra: [x1, z1, x2, z2, ancho]. */
export const PATHS = [
  [0, 9, 0, 41, 3.6],
  [0, 18, -21, 19, 2.8],
  [0, 12, 12, 12, 2.6],
  [12, 12, 32, -14, 2.6],
  [0, 12, -12, 12, 2.6],
  [-12, 12, -36, -17, 2.6],
  [-8, -9, -8, -31, 2.6],
  [0, 47, 0, 50, 3.6],
];

/** Textura de pasto dibujada en un canvas: base verde con manchas y briznas. */
function grassTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#6aae45';
  ctx.fillRect(0, 0, size, size);
  const shades = ['#5d9c3b', '#78bb50', '#4f8a33', '#86c85c'];
  for (let i = 0; i < 700; i++) {
    ctx.fillStyle = shades[i % shades.length];
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 2 + Math.random() * 7;
    ctx.fillRect(x, y, w, 2);
    ctx.fillRect(x + w / 3, y - 2, 1.5, 4);
  }
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 ? '#fff4b0' : '#ffd0e0';
    ctx.beginPath();
    ctx.arc(Math.random() * size, Math.random() * size, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.repeat.set(90, 90);
  return texture;
}

/** Tira plana (senderos, calle) sobre el suelo, de un punto a otro. */
function strip(x1, z1, x2, z2, width, color, y) {
  const length = Math.hypot(x2 - x1, z2 - z1);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, 0.04, length), toonMaterial(color));
  mesh.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
  mesh.rotation.y = Math.atan2(x2 - x1, z2 - z1);
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Suelo con textura de pasto, senderos, calle con rayas, banqueta y cerca
 * perimetral (con colisiones que limitan el parque).
 * @returns {{group: THREE.Group, colliders: object[]}}
 */
export function buildTerrain() {
  const group = new THREE.Group();
  const colliders = [];

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), toonMaterial(0xffffff));
  ground.material.map = grassTexture();
  ground.rotation.x = -Math.PI / 2;
  // Un poco abajo para no pelear en profundidad con el piso de la sala (y = 0)
  ground.position.y = -0.04;
  ground.receiveShadow = true;
  group.add(ground);

  for (const [x1, z1, x2, z2, w] of PATHS) group.add(strip(x1, z1, x2, z2, w, 0xcaa56c, 0.02));

  const { z0, z1 } = LAYOUT.road;
  const mid = (z0 + z1) / 2;
  group.add(strip(-PARK_HALF, mid, PARK_HALF, mid, z1 - z0, 0x3a3d46, 0.025));
  group.add(strip(-PARK_HALF, z0 - 1, PARK_HALF, z0 - 1, 2, 0xb9b7ae, 0.03));
  group.add(strip(-PARK_HALF, z1 + 1.5, PARK_HALF, z1 + 1.5, 3, 0xb9b7ae, 0.03));
  for (let x = -56; x < PARK_HALF; x += 8) group.add(strip(x, mid, x + 4, mid, 0.3, 0xf0d24a, 0.05));

  buildFence(group, colliders);
  return { group, colliders };
}

/** Cerca de madera: rieles, postes instanciados y cuatro muros invisibles. */
function buildFence(group, colliders) {
  const edge = PARK_HALF - 0.5;
  const rail = (cx, cz, sx, sz, y) => {
    const mesh = toonMesh(new THREE.BoxGeometry(sx, 0.18, sz), 0x9a6a3c, { outline: 0.02, cast: false });
    mesh.position.set(cx, y, cz);
    group.add(mesh);
  };
  const length = PARK_HALF * 2;
  for (const y of [0.55, 1.1]) {
    rail(0, -edge, length, 0.12, y);
    rail(0, edge, length, 0.12, y);
    rail(-edge, 0, 0.12, length, y);
    rail(edge, 0, 0.12, length, y);
  }

  const posts = [];
  for (let t = -PARK_HALF; t <= PARK_HALF; t += 4) {
    posts.push([t, -edge], [t, edge], [-edge, t], [edge, t]);
  }
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 1.5, 0.22), toonMaterial(0x7a5028), posts.length);
  const m = new THREE.Matrix4();
  posts.forEach(([x, z], i) => mesh.setMatrixAt(i, m.makeTranslation(x, 0.75, z)));
  mesh.castShadow = true;
  group.add(mesh);

  const thick = 1;
  const wall = (cx, cz, hx, hz) => colliders.push(createAABB(cx, 2, cz, hx, 2, hz));
  wall(0, -PARK_HALF - thick / 2 + 0.5, PARK_HALF + thick, thick / 2);
  wall(0, PARK_HALF + thick / 2 - 0.5, PARK_HALF + thick, thick / 2);
  wall(-PARK_HALF - thick / 2 + 0.5, 0, thick / 2, PARK_HALF + thick);
  wall(PARK_HALF + thick / 2 - 0.5, 0, thick / 2, PARK_HALF + thick);
}
