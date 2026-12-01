import * as THREE from 'three';
import { addOutline } from './Outline.js';

let gradient = null;

/**
 * Mapa de gradiente de 3 tonos (sombra, medio, luz) para el cel shading.
 * NearestFilter evita que se interpole y se vean bandas planas.
 */
export function gradientMap() {
  if (!gradient) {
    gradient = new THREE.DataTexture(new Uint8Array([70, 160, 255]), 3, 1, THREE.RedFormat);
    gradient.minFilter = THREE.NearestFilter;
    gradient.magFilter = THREE.NearestFilter;
    gradient.needsUpdate = true;
  }
  return gradient;
}

/**
 * Material toon de color plano.
 * @param {number} color Color base (hex).
 * @param {object} [opts]
 * @param {number} [opts.emissive] Color de emisión (para que no se pierda en la oscuridad).
 * @param {number} [opts.emissiveIntensity]
 */
export function toonMaterial(color, { emissive = 0x000000, emissiveIntensity = 1 } = {}) {
  return new THREE.MeshToonMaterial({
    color,
    emissive,
    emissiveIntensity,
    gradientMap: gradientMap(),
  });
}

/**
 * Crea un mesh toon con contorno, listo para agregar a la escena.
 * @param {THREE.BufferGeometry} geometry
 * @param {number} color
 * @param {object} [o]
 * @param {number} [o.outline] Grosor del contorno (0 = sin contorno).
 * @param {number} [o.emissive]
 * @param {number} [o.emissiveIntensity]
 * @param {boolean} [o.cast] Proyecta sombra.
 */
export function toonMesh(geometry, color, { outline = 0.03, emissive, emissiveIntensity, cast = true } = {}) {
  const mesh = new THREE.Mesh(geometry, toonMaterial(color, { emissive, emissiveIntensity }));
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  return outline > 0 ? addOutline(mesh, outline) : mesh;
}

/**
 * Luz de contorno (rim) falsa para despegar a un personaje del fondo oscuro:
 * suma color emisivo en los bordes que miran de lado a la cámara (fresnel).
 * Todos los materiales toon del grupo comparten los mismos uniformes, así
 * que se puede cambiar el color o la fuerza en cualquier momento.
 * @param {THREE.Object3D} root
 * @param {{color: THREE.Color, strength: {value: number}}} [rim] Uniformes compartidos (se crean si no se pasan).
 * @returns {{uRimColor: {value: THREE.Color}, uRimStrength: {value: number}}}
 */
export function applyRim(root, rim = { uRimColor: { value: new THREE.Color(0x7fa8ff) }, uRimStrength: { value: 0.4 } }) {
  root.traverse((object) => {
    const material = object.material;
    if (!material?.isMeshToonMaterial) return;
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, rim);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uRimColor;\nuniform float uRimStrength;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          totalEmissiveRadiance += uRimColor * uRimStrength * pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.5);`);
    };
    material.customProgramCacheKey = () => 'rim';
    material.needsUpdate = true;
  });
  return rim;
}
