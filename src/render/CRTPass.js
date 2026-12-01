import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import vertexShader from './shaders/glitch.vert.glsl?raw';
import fragmentShader from './shaders/crt.frag.glsl?raw';

/**
 * Pase de post-proceso propio: tubo CRT (curvatura, líneas de barrido,
 * aberración cromática, brillo de fósforo y viñeta). Va apagado hasta que
 * el Acto 1 pasa a pantalla completa.
 */
export class CRTPass extends ShaderPass {
  constructor() {
    super(
      new THREE.ShaderMaterial({
        uniforms: {
          tDiffuse: { value: null },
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

  /** Avanza el reloj del parpadeo. */
  update(dt) {
    this.time += dt;
    this.uniforms.uTime.value = this.time;
  }

  setSize(width, height) {
    super.setSize(width, height);
    this.uniforms.uResolution.value.set(width, height);
  }
}
