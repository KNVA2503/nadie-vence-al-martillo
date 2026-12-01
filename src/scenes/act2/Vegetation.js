import * as THREE from 'three';
import { createAABB } from '../../physics/Collision.js';
import { toonMaterial } from '../../render/ToonMaterials.js';
import { LAYOUT, PARK_HALF } from './layout.js';
import { PATHS } from './Terrain.js';
import { buildGrass } from './Grass.js';
import { applyWind } from './Wind.js';

const INNER_TREES = 34;
const OUTER_TREES = 240;
const BUSHES = 60;
const OUTLINE = 0.08;

/** Generador pseudoaleatorio con semilla: el parque queda igual en cada partida. */
function rng(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function distanceToSegment(px, pz, [x1, z1, x2, z2]) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(px - (x1 + dx * t), pz - (z1 + dz * t));
}

/** ¿Es un lugar ocupado (edificios, senderos, lago, personajes...)? */
function isReserved(x, z) {
  const inRect = (x0, x1, z0, z1) => x > x0 && x < x1 && z > z0 && z < z1;
  const { shed, trailer, lake, fountain, store, rock, crate } = LAYOUT;
  if (inRect(-15, 24, -12, 13)) return true;
  if (inRect(shed.x - shed.w / 2 - 3, shed.x + shed.w / 2 + 8, shed.z - shed.d / 2 - 3, shed.z + shed.d / 2 + 3)) return true;
  if (inRect(trailer.x - trailer.w / 2 - 3, trailer.x + trailer.w / 2 + 3, trailer.z - 4, trailer.z + 10)) return true;
  if (inRect(store.x - store.w / 2 - 3, store.x + store.w / 2 + 3, 38, PARK_HALF)) return true;
  if (inRect(rock.x - 9, rock.x + 5, crate.z - 5, rock.z + 5)) return true;
  if (Math.hypot(x - fountain.x, z - fountain.z) < 8) return true;
  if (((x - lake.x) / (lake.a + 4)) ** 2 + ((z - lake.z) / (lake.b + 4)) ** 2 < 1) return true;
  return PATHS.some((p) => distanceToSegment(x, z, p) < p[4] / 2 + 2);
}

/** Matriz de posición, giro en Y y escala por eje. */
function matrixAt(x, y, z, sx, sy, sz, rotY = 0) {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY),
    new THREE.Vector3(sx, sy, sz)
  );
}

/** InstancedMesh toon con color por instancia y su contorno (casco invertido instanciado). */
function instanced(group, geometry, color, entries, { outline = true, cast = true, sway = 0 } = {}) {
  const material = toonMaterial(0xffffff);
  if (sway) applyWind(material, { sway, flutter: sway * 0.5 });
  const mesh = new THREE.InstancedMesh(geometry, material, entries.length);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  const tint = new THREE.Color();
  entries.forEach((e, i) => {
    mesh.setMatrixAt(i, e.matrix);
    mesh.setColorAt(i, tint.setHex(color).offsetHSL(0, 0, e.shade));
  });
  group.add(mesh);
  if (!outline) return;
  // El contorno se mece igual que la copa para no despegarse de ella
  const hullMaterial = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide });
  if (sway) applyWind(hullMaterial, { sway, flutter: sway * 0.5 });
  const hull = new THREE.InstancedMesh(geometry, hullMaterial, entries.length);
  entries.forEach((e, i) => hull.setMatrixAt(i, e.hullMatrix));
  group.add(hull);
}

/**
 * Árboles y arbustos en InstancedMesh (unas pocas llamadas de dibujo para
 * cientos de copias). Los de dentro del parque tienen colisión; el bosque de
 * afuera de la cerca es solo decoración.
 * @returns {{group: THREE.Group, colliders: object[]}}
 */
export function buildVegetation() {
  const group = new THREE.Group();
  const colliders = [];
  const random = rng(7);
  const trees = [];
  const bushes = [];

  const spot = (range, minGap, list, reject) => {
    for (let tries = 0; tries < 60; tries++) {
      const x = (random() * 2 - 1) * range;
      const z = (random() * 2 - 1) * range;
      if (reject(x, z) || list.some((o) => Math.hypot(o.x - x, o.z - z) < minGap)) continue;
      return { x, z };
    }
    return null;
  };

  while (trees.length < INNER_TREES) {
    const p = spot(PARK_HALF - 3, 5, trees, isReserved);
    if (!p) break;
    trees.push({ ...p, s: 0.9 + random() * 0.5, solid: true });
  }
  const outerTrees = [];
  while (outerTrees.length < OUTER_TREES) {
    const p = spot(115, 3.2, outerTrees, (x, z) => Math.abs(x) < PARK_HALF + 3 && Math.abs(z) < PARK_HALF + 3);
    if (!p) break;
    outerTrees.push({ ...p, s: 1.1 + random() * 0.9, solid: false });
  }
  while (bushes.length < BUSHES) {
    const p = spot(PARK_HALF - 2, 2.5, [...bushes, ...trees], isReserved);
    if (!p) break;
    bushes.push({ ...p, s: 0.8 + random() * 0.5 });
  }

  const all = [...trees, ...outerTrees];
  const entry = (matrix, hullMatrix) => ({ matrix, hullMatrix, shade: (random() - 0.5) * 0.08 });
  const trunk = all.map((t) => entry(matrixAt(t.x, 1.6 * t.s, t.z, t.s, t.s, t.s), matrixAt(t.x, 1.6 * t.s, t.z, t.s * 1.12, t.s * 1.03, t.s * 1.12)));
  const lower = all.map((t) => entry(matrixAt(t.x, 4.3 * t.s, t.z, 2.3 * t.s, 2 * t.s, 2.3 * t.s), matrixAt(t.x, 4.3 * t.s, t.z, 2.3 * t.s + OUTLINE * 2, 2 * t.s + OUTLINE * 2, 2.3 * t.s + OUTLINE * 2)));
  const upper = all.map((t) => entry(matrixAt(t.x + 0.3 * t.s, 5.9 * t.s, t.z, 1.5 * t.s, 1.4 * t.s, 1.5 * t.s), matrixAt(t.x + 0.3 * t.s, 5.9 * t.s, t.z, 1.5 * t.s + OUTLINE * 2, 1.4 * t.s + OUTLINE * 2, 1.5 * t.s + OUTLINE * 2)));
  const bush = bushes.map((b) => entry(matrixAt(b.x, 0.55 * b.s, b.z, 1.1 * b.s, 0.8 * b.s, 1.1 * b.s), matrixAt(b.x, 0.55 * b.s, b.z, 1.1 * b.s + OUTLINE * 1.4, 0.8 * b.s + OUTLINE * 1.4, 1.1 * b.s + OUTLINE * 1.4)));

  instanced(group, new THREE.CylinderGeometry(0.28, 0.4, 3.2, 8), 0x7a4e2a, trunk);
  const ball = new THREE.IcosahedronGeometry(1, 1);
  instanced(group, ball, 0x3f9a45, lower, { sway: 0.05 });
  instanced(group, ball, 0x57b45a, upper, { sway: 0.08 });
  instanced(group, ball, 0x4aa84e, bush, { sway: 0.03 });
  group.add(buildGrass((x, z) => isReserved(x, z) || Math.hypot(x, z) < 1, random, PARK_HALF - 2));

  for (const t of trees) colliders.push(createAABB(t.x, 2, t.z, 0.45 * t.s, 2, 0.45 * t.s));
  for (const b of bushes) colliders.push(createAABB(b.x, 0.55, b.z, 0.75 * b.s, 0.55, 0.75 * b.s));
  return { group, colliders };
}
