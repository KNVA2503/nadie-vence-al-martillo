import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import vertexShader from './shaders/glitch.vert.glsl?raw';
import fragmentShader from './shaders/palette.frag.glsl?raw';
import { DITHER_SPREAD, PALETTE_RGB } from './palette.js';

/**
 * Pase propio de cuantización: reduce la imagen a la paleta fija de 25 colores
 * con dithering ordenado Bayer 4x4. Trabaja a 320x180 de objetivo a objetivo
 * (no va dentro del EffectComposer), por eso expone `render(webgl, source, target)`.
 */
export class PaletteDitherPass {
  constructor() {
    this.material = new THREE.ShaderMaterial({
      defines: { PALETTE_SIZE: PALETTE_RGB.length },
      uniforms: {
        tDiffuse: { value: null },
        uPalette: { value: PALETTE_RGB.map(([r, g, b]) => new THREE.Vector3(r, g, b)) },
        uSpread: { value: DITHER_SPREAD },
      },
      vertexShader,
      fragmentShader,
    });
    this.quad = new FullScreenQuad(this.material);
  }

  /** Cuantiza `source` (WebGLRenderTarget) y lo escribe en `target`. */
  render(webgl, source, target) {
    this.material.uniforms.tDiffuse.value = source.texture;
    webgl.setRenderTarget(target);
    this.quad.render(webgl);
  }

  dispose() {
    this.material.dispose();
    this.quad.dispose();
  }
}
