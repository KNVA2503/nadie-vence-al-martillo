import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import vertexShader from './shaders/glitch.vert.glsl?raw';
import fragmentShader from './shaders/glitch.frag.glsl?raw';

/**
 * Pase de post-proceso propio: glitch de pantalla. Se activa solo cuando
 * `intensity > 0` para no costar nada el resto del tiempo.
 */
export class GlitchPass extends ShaderPass {
  constructor() {
    super(
      new THREE.ShaderMaterial({
        uniforms: {
          tDiffuse: { value: null },
          uTime: { value: 0 },
          uIntensity: { value: 0 },
        },
        vertexShader,
        fragmentShader,
      })
    );
    this.enabled = false;
    this.time = 0;
  }

  /** Fija la intensidad (0..1) y avanza el reloj interno del efecto. */
  set(intensity, dt) {
    this.time += dt;
    this.enabled = intensity > 0.01;
    this.uniforms.uIntensity.value = intensity;
    this.uniforms.uTime.value = this.time;
  }
}
