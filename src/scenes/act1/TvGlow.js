import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import fragmentShader from '../../render/shaders/average.frag.glsl?raw';

/** Cada cuántos cuadros se mide la imagen. */
const SAMPLE_EVERY = 6;

/**
 * Mide el color promedio de la imagen del arcade (un objetivo de 1x1 que
 * promedia 64 muestras) para que la luz de la tele siga lo que se ve en
 * pantalla. La lectura es asíncrona: no detiene la GPU.
 */
export class TvGlow {
  /** @param {THREE.Texture} texture Imagen del arcade. */
  constructor(texture) {
    this.target = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
    this.quad = new FullScreenQuad(
      new THREE.ShaderMaterial({
        uniforms: { tMap: { value: texture } },
        vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        fragmentShader,
      })
    );
    this.pixel = new Uint8Array(4);
    this.pending = false;
    this.frame = 0;
    /** Color promedio (RGB lineal 0..1) de la última medición. */
    this.color = new THREE.Color(0.1, 0.15, 0.3);
  }

  /** Mide la imagen cada pocos cuadros. Llamar después de dibujar el arcade. */
  sample(webgl) {
    if (this.pending || ++this.frame % SAMPLE_EVERY !== 0) return;
    const previous = webgl.getRenderTarget();
    webgl.setRenderTarget(this.target);
    this.quad.render(webgl);
    webgl.setRenderTarget(previous);
    this.pending = true;
    webgl.readRenderTargetPixelsAsync(this.target, 0, 0, 1, 1, this.pixel).then(() => {
      this.color.setRGB(this.pixel[0] / 255, this.pixel[1] / 255, this.pixel[2] / 255);
      this.pending = false;
    });
  }

  dispose() {
    this.target.dispose();
    this.quad.material.dispose();
    this.quad.dispose();
  }
}
