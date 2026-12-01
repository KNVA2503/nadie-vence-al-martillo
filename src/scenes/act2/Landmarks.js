import * as THREE from 'three';
import { toonMaterial } from '../../render/ToonMaterials.js';
import { Builder } from './Builder.js';
import { LAYOUT, ROOF_STEPS, ROOF_STEPS_Z } from './layout.js';
import { lakeColliders } from './lakeShape.js';
import { Water } from './Water.js';

/** Textura de tablones para cajas y escalones (canvas, sin archivos externos). */
export function crateTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#b98a50';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#6a4522';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, size - 6, size - 6);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(8, 8);
  ctx.lineTo(size - 8, size - 8);
  ctx.moveTo(size - 8, 8);
  ctx.lineTo(8, size - 8);
  ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Fuente: base de piedra, agua y un chorro central. */
export function buildFountain() {
  const b = new Builder();
  const { x, z, half } = LAYOUT.fountain;
  b.cylinder(x, 0.35, z, 3.6, 0.7, 0xa9a49a, { segments: 12 });
  const water = b.cylinder(x, 0.62, z, 3.0, 0.1, 0x4aa8e8, { segments: 24, outline: 0, cast: false, emissive: 0x1a5a8a, emissiveIntensity: 0.6 });
  water.receiveShadow = false;
  b.cylinder(x, 1.3, z, 0.55, 1.4, 0xbab5aa, { segments: 10 });
  b.cylinder(x, 2.1, z, 1.5, 0.25, 0xa9a49a, { segments: 14, topRadius: 1.9 });
  b.collider(x, 1.1, z, half, 1.1, half);
  return b;
}

/** Lago elíptico con orilla de arena, agua con shader propio (`water`), muelle de tablones y sus colisiones. */
export function buildLake() {
  const b = new Builder();
  const { x, z, a, b: semiB } = LAYOUT.lake;
  const dock = LAYOUT.dock;

  const shore = new THREE.Mesh(new THREE.CircleGeometry(1, 48), toonMaterial(0xd8c48a));
  shore.scale.set(a + 1.6, semiB + 1.6, 1);
  shore.rotation.x = -Math.PI / 2;
  shore.position.set(x, 0.03, z);
  shore.receiveShadow = true;
  b.water = new Water();
  b.group.add(shore, b.water.mesh);

  const zEnd = dock.zStart - dock.length;
  const midZ = (dock.zStart + zEnd) / 2;
  b.box(dock.x, dock.height / 2, midZ, dock.halfWidth * 2, dock.height, dock.length, 0x9a6a3c, { solid: true });
  for (let i = 0; i < dock.length; i += 1.2) {
    b.box(dock.x, dock.height + 0.01, dock.zStart - i - 0.6, dock.halfWidth * 2 + 0.1, 0.04, 0.08, 0x5a3a1c, { outline: 0, cast: false });
  }
  for (const side of [-1, 1]) {
    for (const t of [0.1, 0.5, 0.9]) {
      b.box(dock.x + side * (dock.halfWidth - 0.1), dock.height + 0.5, dock.zStart - dock.length * t, 0.14, 1, 0.14, 0x6a4624);
    }
  }
  b.colliders.push(...lakeColliders(LAYOUT.lake, { x: dock.x, halfWidth: dock.halfWidth, zEnd }));
  return b;
}

/** Remolque de Musculoso y Fantasmín: caja larga con ruedas, ventanas y escalón. */
export function buildTrailer() {
  const b = new Builder();
  const { x, z, w, d } = LAYOUT.trailer;
  b.box(x, 1.9, z, w, 2.4, d, 0xe8e0c8);
  b.box(x, 3.15, z, w + 0.4, 0.2, d + 0.4, 0x3c8a6a);
  b.box(x, 1.2, z + d / 2 + 0.02, w - 0.4, 0.5, 0.06, 0x3c8a6a, { outline: 0 });
  b.collider(x, 1.65, z, w / 2, 1.65, d / 2);
  for (const dx of [-3.2, 0.2, 3.2]) {
    b.box(x + dx, 2.3, z + d / 2 + 0.03, 1.5, 0.9, 0.06, 0x6fb4e8, { outline: 0.02, emissive: 0x1a3a5a, emissiveIntensity: 0.5 });
  }
  b.box(x - 1.6, 1.5, z + d / 2 + 0.04, 1.0, 1.9, 0.08, 0x7a4a28, { outline: 0.02 });
  b.box(x - 1.6, 0.25, z + d / 2 + 0.7, 1.3, 0.5, 1.1, 0x9a9a9a, { solid: true });
  for (const dx of [-3.5, 3.5]) {
    for (const side of [-1, 1]) {
      const wheel = b.cylinder(x + dx, 0.55, z + side * (d / 2 + 0.05), 0.55, 0.3, 0x1c1c22, { segments: 14 });
      wheel.rotation.x = Math.PI / 2;
    }
  }
  const hitch = b.cylinder(x + w / 2 + 1.2, 0.4, z, 0.12, 2.4, 0x555a63, { cast: false });
  hitch.rotation.z = Math.PI / 2;
  return b;
}

/** Roca con el saliente donde está la perilla (solo se alcanza saltando desde la caja). */
export function buildRock() {
  const b = new Builder();
  const { x, z, w, d, h } = LAYOUT.rock;
  b.box(x, h / 2, z, w, h, d, 0x8b8f98, { solid: true });
  b.box(x + 0.6, h + 0.55, z - 0.9, w - 2.2, 1.1, d - 2.2, 0x9a9ea6, { solid: true });
  b.box(x - 1.8, 0.9, z + d / 2 + 0.3, 1.4, 1.8, 0.8, 0x7a7e86, { solid: true });
  return b;
}

/** Escalera de cajas hacia el techo de la casa: una pila de cajas por peldaño. */
export function buildRoofStairs() {
  const b = new Builder();
  const material = toonMaterial(0xffffff);
  material.map = crateTexture();
  const { z0, z1 } = ROOF_STEPS_Z;
  for (const { x0, x1, top } of ROOF_STEPS) {
    const crates = Math.round(top / 1.4);
    for (let i = 0; i < crates; i++) {
      const mesh = b.box((x0 + x1) / 2, 0.7 + i * 1.4, (z0 + z1) / 2, x1 - x0, 1.4, z1 - z0, 0xffffff, { outline: 0.025 });
      mesh.material = material;
    }
    b.collider((x0 + x1) / 2, top / 2, (z0 + z1) / 2, (x1 - x0) / 2, top / 2, (z1 - z0) / 2);
  }
  return b;
}
