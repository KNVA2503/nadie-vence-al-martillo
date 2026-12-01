import * as THREE from 'three';
import { toonMesh } from '../render/ToonMaterials.js';

/**
 * Modelos de los muebles lanzables, armados con primitivas.
 * El origen de cada grupo está en el suelo, centrado.
 */

const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const cyl = (rt, rb, h) => new THREE.CylinderGeometry(rt, rb, h, 14);

function put(group, mesh, x, y, z) {
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}

/** Cuatro patas en las esquinas de un rectángulo. */
function legs(group, w, d, h, color, r = 0.04) {
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      put(group, toonMesh(cyl(r, r, h), color, { outline: 0.02 }), (sx * w) / 2, h / 2, (sz * d) / 2);
    }
  }
}

const WOOD = 0x8a5a2b;

const builders = {
  chair() {
    const g = new THREE.Group();
    legs(g, 0.6, 0.6, 0.5, WOOD);
    put(g, toonMesh(box(0.7, 0.08, 0.7), 0xb03a3a), 0, 0.52, 0);
    put(g, toonMesh(box(0.7, 0.6, 0.08), WOOD), 0, 0.86, -0.31);
    return g;
  },
  stool() {
    const g = new THREE.Group();
    legs(g, 0.4, 0.4, 0.55, WOOD, 0.035);
    put(g, toonMesh(cyl(0.33, 0.33, 0.1), 0xd9a441), 0, 0.6, 0);
    return g;
  },
  lamp() {
    const g = new THREE.Group();
    put(g, toonMesh(cyl(0.25, 0.25, 0.08), 0x333333), 0, 0.04, 0);
    put(g, toonMesh(cyl(0.04, 0.04, 1.5), 0x333333, { outline: 0.02 }), 0, 0.8, 0);
    put(g, toonMesh(cyl(0.17, 0.27, 0.4), 0xffe2a0, { emissive: 0xffc860, emissiveIntensity: 0.8 }), 0, 1.7, 0);
    return g;
  },
  table() {
    const g = new THREE.Group();
    legs(g, 1.2, 0.6, 0.45, 0x5a3a20);
    put(g, toonMesh(box(1.4, 0.1, 0.8), 0x7a4e2a), 0, 0.5, 0);
    return g;
  },
  armchair() {
    const g = new THREE.Group();
    put(g, toonMesh(box(1.2, 0.45, 1.1), 0x4d7c5a), 0, 0.3, 0);
    put(g, toonMesh(box(1.2, 0.8, 0.25), 0x3f6a4c), 0, 0.7, -0.42);
    for (const s of [-1, 1]) put(g, toonMesh(box(0.2, 0.4, 1.0), 0x3f6a4c), s * 0.5, 0.65, 0.02);
    return g;
  },
};

/** Construye el modelo del mueble `kind`. */
export function buildPropModel(kind) {
  return builders[kind]();
}
