import * as THREE from 'three';

/** Un solo material negro compartido por todos los contornos. */
const outlineMaterial = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide });

/**
 * Contorno por casco invertido: agrega como hijo una copia del mesh, un poco más
 * grande y dibujada solo por sus caras traseras en negro. Funciona con primitivas
 * centradas en su origen (cajas, esferas, cilindros, cápsulas).
 * @param {THREE.Mesh} mesh Mesh al que se le agrega el contorno.
 * @param {number} [thickness] Grosor en metros.
 * @returns {THREE.Mesh} El mismo mesh, para poder encadenar.
 */
export function addOutline(mesh, thickness = 0.04) {
  mesh.geometry.computeBoundingBox();
  const size = mesh.geometry.boundingBox.getSize(new THREE.Vector3());
  const hull = new THREE.Mesh(mesh.geometry, outlineMaterial);
  const grow = (s) => (s > 1e-4 ? (s + 2 * thickness) / s : 1);
  hull.scale.set(grow(size.x), grow(size.y), grow(size.z));
  mesh.add(hull);
  return mesh;
}
