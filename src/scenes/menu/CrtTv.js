import * as THREE from 'three';
import { toonMesh } from '../../render/ToonMaterials.js';

/** Medidas (m) del frente de la tele y su pantalla. */
const FRONT_W = 2.2;
const FRONT_H = 1.7;
const SCREEN_W = 1.6;
const SCREEN_H = 1.2;
/** Cuánto abomba el cristal hacia afuera en el centro. */
const BULGE = 0.07;

/** Plano de pantalla con el centro abombado, como el cristal de un tubo de rayos catódicos. */
function bulgedScreen(texture) {
  const geometry = new THREE.PlaneGeometry(SCREEN_W, SCREEN_H, 16, 12);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const nx = pos.getX(i) / (SCREEN_W / 2);
    const ny = pos.getY(i) / (SCREEN_H / 2);
    pos.setZ(i, BULGE * (1 - nx * nx * 0.55) * (1 - ny * ny * 0.55));
  }
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
}

/**
 * Tele de tubo vieja sobre su mueble: gabinete de madera sintética, cristal
 * abombado, perillas y antena de conejo. Mira hacia +Z.
 * @param {THREE.Texture} screenTexture Imagen de la pantalla.
 * @returns {{group: THREE.Group, screen: THREE.Mesh}}
 */
export function buildCrtTv(screenTexture) {
  const group = new THREE.Group();
  const add = (mesh, x, y, z) => {
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };

  // Mueble
  add(toonMesh(new THREE.BoxGeometry(2.9, 0.9, 1.5), 0x4a2f1c), 0, 0.45, 0);
  add(toonMesh(new THREE.BoxGeometry(2.5, 0.06, 1.3), 0x5a3a24, { outline: 0 }), 0, 0.93, 0);

  // Gabinete: frente con marco, y el tubo (más angosto) hacia atrás
  const cabinet = new THREE.Group();
  cabinet.position.y = 0.96 + FRONT_H / 2;
  group.add(cabinet);
  const part = (mesh, x, y, z) => {
    mesh.position.set(x, y, z);
    cabinet.add(mesh);
    return mesh;
  };
  part(toonMesh(new THREE.BoxGeometry(FRONT_W, FRONT_H, 0.5), 0x6b5a45), 0, 0, 0.1);
  part(toonMesh(new THREE.BoxGeometry(1.6, 1.3, 0.9), 0x3d3a36), 0, -0.05, -0.5);
  part(toonMesh(new THREE.BoxGeometry(SCREEN_W + 0.16, SCREEN_H + 0.16, 0.06), 0x111114, { outline: 0.02 }), 0, 0.12, 0.36);
  const screen = part(bulgedScreen(screenTexture), 0, 0.12, 0.4);

  // Panel de control a la derecha: perillas y rejilla del altavoz
  for (let i = 0; i < 2; i++) {
    const knob = part(toonMesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 16), 0xc9b88a, { outline: 0.015 }), 0.9, 0.48 - i * 0.28 - 0.1, 0.38);
    knob.rotation.x = Math.PI / 2;
  }
  for (let i = 0; i < 6; i++) part(toonMesh(new THREE.BoxGeometry(0.22, 0.02, 0.03), 0x1a1612, { outline: 0 }), 0.9, -0.25 - i * 0.07, 0.36);
  part(new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3030 })), -0.9, -0.62, 0.37);

  // Antena de conejo
  const base = part(toonMesh(new THREE.SphereGeometry(0.16, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x222222, { outline: 0.015 }), 0, FRONT_H / 2, -0.4);
  for (const side of [-1, 1]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.1, 6), new THREE.MeshToonMaterial({ color: 0xcfd3d8 }));
    rod.position.set(side * 0.28, 0.5, 0);
    rod.rotation.z = -side * 0.5;
    base.add(rod);
  }
  return { group, screen };
}
