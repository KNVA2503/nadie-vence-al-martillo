import * as THREE from 'three';
import { ARCADE_ASPECT } from '../../render/RetroPipeline.js';

/**
 * Pantalla completa del arcade: un quad con la textura 320x180 (sin filtrar)
 * dentro de una escena ortográfica. Se dibuja a través del composer, así el
 * pase CRT y el glitch se aplican encima.
 */
export class ScreenView {
  /** @param {THREE.Texture} texture */
  constructor(texture) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000000);
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
    this.scene.add(this.quad);
  }

  /** Mantiene la imagen en 16:9 dentro de la ventana, con barras negras. */
  fit(aspect) {
    const k = aspect / ARCADE_ASPECT;
    this.quad.scale.set(k > 1 ? 1 / k : 1, k > 1 ? 1 : k, 1);
  }
}
