import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import vertexShader from './shaders/glitch.vert.glsl?raw';
import fragmentShader from './shaders/blackwhite.frag.glsl?raw';

/**
 * Pase de post-proceso propio: blanco y negro con efecto de tubo CRT
 * (escaneo, viñeta, nieve). Está apagado mientras `amount` sea 0.
 */
export class BlackWhitePass extends ShaderPass {
  constructor() {
    super(
      new THREE.ShaderMaterial({
        uniforms: {
          tDiffuse: { value: null },
          uAmount: { value: 0 },
          uTime: { value: 0 },
          uResolution: { value: new THREE.Vector2(1, 1) },
        },
        vertexShader,
        fragmentShader,
      })
    );
    this.enabled = false;
    this.time = 0;
  }

  /** Fija cuánto blanco y negro se aplica (0..1) y avanza el reloj del efecto. */
  set(amount, dt) {
    this.time += dt;
    this.enabled = amount > 0.001;
    this.uniforms.uAmount.value = amount;
    this.uniforms.uTime.value = this.time;
  }

  setSize(width, height) {
    super.setSize(width, height);
    this.uniforms.uResolution.value.set(width, height);
  }
}
