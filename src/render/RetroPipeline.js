import * as THREE from 'three';
import { PaletteDitherPass } from './PaletteDitherPass.js';

export const ARCADE_W = 320;
export const ARCADE_H = 180;
export const ARCADE_ASPECT = ARCADE_W / ARCADE_H;

/** Objetivo de render sin filtrado (cada texel es un píxel del juego). */
function makeTarget(depthBuffer) {
  return new THREE.WebGLRenderTarget(ARCADE_W, ARCADE_H, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    type: THREE.HalfFloatType,
    depthBuffer,
  });
}

/**
 * Cadena del Acto 1: escena del arcade (+ capa del HUD) → objetivo 320x180 →
 * pase de paleta con dithering → objetivo 320x180 final, que sirve de
 * textura de la tele o se amplía a pantalla completa con el pase CRT.
 */
export class RetroPipeline {
  constructor() {
    this.sceneTarget = makeTarget(true);
    this.paletteTarget = makeTarget(false);
    this.palette = new PaletteDitherPass();
  }

  /** Imagen final del arcade (ya cuantizada). */
  get texture() {
    return this.paletteTarget.texture;
  }

  /**
   * Dibuja el arcade y su HUD, y lo cuantiza. Deja el render target como estaba.
   * @param {THREE.WebGLRenderer} webgl
   */
  render(webgl, scene, camera, hudScene, hudCamera) {
    const previous = webgl.getRenderTarget();
    const autoClear = webgl.autoClear;
    webgl.setRenderTarget(this.sceneTarget);
    webgl.clear();
    webgl.render(scene, camera);
    webgl.autoClear = false;
    webgl.render(hudScene, hudCamera);
    webgl.autoClear = autoClear;
    this.palette.render(webgl, this.sceneTarget, this.paletteTarget);
    webgl.setRenderTarget(previous);
  }

  dispose() {
    this.sceneTarget.dispose();
    this.paletteTarget.dispose();
    this.palette.dispose();
  }
}
