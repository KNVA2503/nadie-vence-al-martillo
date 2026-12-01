import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toonMaterial } from '../../render/ToonMaterials.js';
import { applyWind } from './Wind.js';

const TUFTS = 1400;

/**
 * Matas de pasto en InstancedMesh: cada mata son tres hojas (conos) y se mecen
 * con el viento en el vertex shader. Sin contorno ni sombra para que cuesten poco.
 * @param {(x: number, z: number) => boolean} reject Lugares donde no va pasto.
 * @param {() => number} random Generador con semilla.
 * @param {number} range Medio lado (m) del área donde se reparten.
 */
export function buildGrass(reject, random, range) {
  const blade = new THREE.ConeGeometry(0.07, 0.55, 4, 1, true);
  blade.translate(0, 0.275, 0);
  const tuft = [];
  for (const [x, z, tilt] of [[0, 0, 0], [0.1, 0.05, 0.35], [-0.09, 0.07, -0.3]]) {
    const clone = blade.clone();
    clone.rotateZ(tilt);
    clone.translate(x, 0, z);
    tuft.push(clone);
  }
  const geometry = mergeGeometries(tuft);
  const material = toonMaterial(0xffffff);
  material.side = THREE.DoubleSide;
  applyWind(material, { sway: 0.16, flutter: 0.05, base: 0 });

  const mesh = new THREE.InstancedMesh(geometry, material, TUFTS);
  const matrix = new THREE.Matrix4();
  const color = new THREE.Color();
  let placed = 0;
  for (let tries = 0; placed < TUFTS && tries < TUFTS * 6; tries++) {
    const x = (random() * 2 - 1) * range;
    const z = (random() * 2 - 1) * range;
    if (reject(x, z)) continue;
    const s = 0.8 + random() * 0.9;
    matrix.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), random() * 6.28), new THREE.Vector3(s, s * (0.8 + random() * 0.6), s));
    mesh.setMatrixAt(placed, matrix);
    mesh.setColorAt(placed, color.setHex(0x4f9a3a).offsetHSL((random() - 0.5) * 0.04, 0, (random() - 0.4) * 0.14));
    placed++;
  }
  mesh.count = placed;
  return mesh;
}
