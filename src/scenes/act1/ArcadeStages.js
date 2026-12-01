import * as THREE from 'three';
import { SECTIONS } from './sections.js';

/**
 * Decorado de cada sección (calle, callejón, azotea) y capas de fondo.
 * Todo con materiales planos sin luz (MeshBasicMaterial) o Lambert barato.
 */

const flat = (color) => new THREE.MeshBasicMaterial({ color });

/** Caja plana de color en un grupo; (x, y, z) es su centro. */
export function slab(parent, [w, h, d], color, x, y, z, lit = false) {
  const material = lit ? new THREE.MeshLambertMaterial({ color }) : flat(color);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

/** Generador pseudoaleatorio determinista (el fondo no cambia entre partidas). */
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Ventanas encendidas: una sola InstancedMesh por conjunto de edificios. */
function windows(parent, spots, color, size = [0.34, 0.44]) {
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(...size), flat(color), spots.length);
  const m = new THREE.Matrix4();
  spots.forEach(([x, y, z], i) => mesh.setMatrixAt(i, m.makeTranslation(x, y, z)));
  parent.add(mesh);
}

/** Hilera de edificios (silueta) con ventanas al azar. Devuelve el grupo. */
function skyline({ seed, from, to, z, y, minH, maxH, color, windowColor, litChance }) {
  const rand = seeded(seed);
  const group = new THREE.Group();
  const spots = [];
  for (let x = from; x < to; ) {
    const w = 2 + rand() * 2.2;
    const h = minH + rand() * (maxH - minH);
    slab(group, [w, h, 0.6], color, x + w / 2, y + h / 2, z);
    for (let wy = 0.8; wy < h - 0.4; wy += 0.9) {
      for (let wx = 0.5; wx < w - 0.3; wx += 0.7) {
        if (rand() < litChance) spots.push([x + wx, y + wy, z + 0.31]);
      }
    }
    x += w + rand() * 0.3;
  }
  if (spots.length) windows(group, spots, windowColor, [0.3, 0.38]);
  return group;
}

/** Capas con parallax: `f` = qué fracción del movimiento de la cámara siguen (0 fija al mundo). */
export function buildParallax(scene, worldEnd) {
  const layers = [];
  const add = (f, options) => {
    const group = skyline({ from: -12, to: worldEnd * (1 - f) + 14, ...options });
    scene.add(group);
    layers.push({ group, f });
  };
  add(0.85, { seed: 11, z: -12, y: -1.8, minH: 2, maxH: 3.6, color: 0x0c0c50, windowColor: 0x0000bc, litChance: 0.12 });
  add(0.5, { seed: 23, z: -8, y: -0.6, minH: 2.4, maxH: 4.4, color: 0x004058, windowColor: 0xf8b800, litChance: 0.3 });
  return layers;
}

/** Estrellas y luna pegadas a la cámara (no se mueven con el mundo). */
export function buildSky(camera) {
  const rand = seeded(5);
  const sky = new THREE.Group();
  for (let i = 0; i < 40; i++) slab(sky, [0.1, 0.1, 0.1], i % 5 ? 0xfcfcfc : 0xa4e4fc, (rand() - 0.5) * 16, 1 + rand() * 3.4, -60);
  slab(sky, [1.5, 1.5, 0.1], 0xa4e4fc, 5.5, 2.9, -60.1);
  slab(sky, [1.1, 1.1, 0.1], 0xfcfcfc, 5.5, 2.9, -60);
  camera.add(sky);
}

/** Textura de ladrillos de píxeles para el callejón. */
function brickTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#503000';
  ctx.fillRect(0, 0, 16, 16);
  ctx.fillStyle = '#a05828';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 2; col++) ctx.fillRect(((col * 8 + (row % 2) * 4) % 16), row * 4, 7, 3);
    if (row % 2) ctx.fillRect(0, row * 4, 3, 3);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** Edificio de la calle con puerta, letrero y ventanas encendidas. */
function shop(group, x, w, h, color, signColor) {
  const rand = seeded(Math.floor(x * 100) + 7);
  slab(group, [w, h, 0.6], color, x, h / 2, -4.4);
  slab(group, [0.9, 1.8, 0.1], 0x000000, x - w / 4, 0.9, -4.05);
  slab(group, [w * 0.6, 0.45, 0.12], signColor, x, 2.45, -4.06);
  const spots = [];
  for (let wx = -w / 2 + 0.6; wx < w / 2 - 0.3; wx += 0.9) {
    for (let wy = 3.3; wy < h - 0.3; wy += 0.9) if (rand() < 0.7) spots.push([x + wx, wy, -4.08]);
  }
  windows(group, spots, 0xf8b800);
}

function buildStreet(scene, from, to) {
  const g = new THREE.Group();
  const len = to - from;
  const cx = (from + to) / 2;
  slab(g, [len, 0.2, 7.4], 0x3c3c3c, cx, -0.1, 0.9); // asfalto
  slab(g, [len, 0.3, 1.5], 0x7c7c7c, cx, -0.01, -3.5); // banqueta
  slab(g, [len, 0.1, 0.1], 0xbcbcbc, cx, 0.2, -2.78); // borde de la banqueta
  for (let x = from + 1; x < to; x += 3) slab(g, [1.4, 0.02, 0.18], 0xf8b800, x, 0.01, 3.2); // línea de la calle
  const colors = [0xa80020, 0x004058, 0x3c3c3c, 0xa05828, 0x0c0c50];
  const signs = [0xf8b800, 0x00a800, 0xf83800, 0x3cbcfc, 0xd8307c];
  let i = 0;
  for (let x = from + 3; x < to - 2; x += 6) {
    shop(g, x, 5.4, 4 + (i % 3) * 0.6, colors[i % colors.length], signs[i % signs.length]);
    i++;
  }
  for (let x = from + 9; x < to; x += 14) { // farolas
    slab(g, [0.12, 3.2, 0.12], 0x3c3c3c, x, 1.6, -2.9);
    slab(g, [0.6, 0.24, 0.3], 0xf8b800, x, 3.3, -2.9);
  }
  scene.add(g);
}

function buildAlley(scene, from, to) {
  const g = new THREE.Group();
  const len = to - from;
  const cx = (from + to) / 2;
  slab(g, [len, 0.2, 7.4], 0x3c3c3c, cx, -0.1, 0.9);
  const tex = brickTexture();
  tex.repeat.set(len / 2, 4);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(len, 8), new THREE.MeshBasicMaterial({ map: tex }));
  wall.position.set(cx, 4, -3.5);
  g.add(wall);
  for (let x = from + 4; x < to - 2; x += 9) { // tubos y ventanas tapiadas
    slab(g, [0.25, 8, 0.25], 0x7c7c7c, x, 4, -3.3);
    slab(g, [1, 1.4, 0.1], 0x000000, x + 3, 3.6, -3.4);
    slab(g, [1.2, 0.12, 0.3], 0x3c3c3c, x + 3, 2.8, -3.3);
  }
  slab(g, [1.8, 1.1, 1], 0x005800, from + 8, 0.55, -2.6, true); // contenedor
  slab(g, [1.8, 0.14, 1.1], 0x003000, from + 8, 1.15, -2.6);
  slab(g, [1, 1, 1], 0xa05828, to - 6, 0.5, -2.7, true); // cajas
  slab(g, [0.8, 0.8, 0.8], 0xa05828, to - 5, 0.4, -2.6, true);
  slab(g, [0.14, 3, 0.14], 0x3c3c3c, cx + 2, 1.5, -3.2); // lámpara
  slab(g, [0.8, 0.3, 0.4], 0xf8b800, cx + 2, 3.1, -3.0);
  scene.add(g);
}

function buildRoof(scene, from, to) {
  const g = new THREE.Group();
  const len = to - from;
  const cx = (from + to) / 2;
  slab(g, [len, 0.3, 8.6], 0x3c3c3c, cx, -0.15, 0.6); // azotea
  for (let x = from + 4; x < to; x += 4) slab(g, [0.06, 0.02, 8.6], 0x7c7c7c, x, 0.01, 0.6); // juntas
  slab(g, [len, 0.9, 0.4], 0x7c7c7c, cx, 0.45, -3.6); // barda
  slab(g, [len, 0.12, 0.6], 0xbcbcbc, cx, 0.95, -3.6); // remate de la barda
  for (const dx of [4, 17]) { // aires acondicionados
    slab(g, [2.2, 1.3, 1.4], 0xbcbcbc, from + dx, 0.65, -2.6, true);
    slab(g, [1.2, 0.1, 1.2], 0x3c3c3c, from + dx, 1.33, -2.6);
  }
  const tower = new THREE.Group(); // tinaco con patas
  slab(tower, [2.6, 2.2, 2.6], 0xa05828, 0, 3.6, 0);
  slab(tower, [2.9, 0.3, 2.9], 0x503000, 0, 4.85, 0);
  for (const sx of [-1, 1]) slab(tower, [0.2, 2.6, 0.2], 0x503000, sx * 1.1, 1.3, 0);
  tower.position.set(to - 5, 0, -3.8);
  g.add(tower);
  slab(g, [0.12, 4, 0.12], 0x3c3c3c, from + 11, 2.9, -3.5); // antena
  slab(g, [0.8, 0.1, 0.1], 0x3c3c3c, from + 11, 4.4, -3.5);
  scene.add(g);
}

/** Construye el decorado de las tres secciones en sus rangos de X. */
export function buildStages(scene) {
  const [street, alley, roof] = SECTIONS;
  buildStreet(scene, street.xStart - 4, street.xEnd);
  buildAlley(scene, alley.xStart, alley.xEnd);
  buildRoof(scene, roof.xStart, roof.xEnd + 6);
}
