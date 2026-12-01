import * as THREE from 'three';
import vertexShader from './shaders/hologram.vert.glsl?raw';
import fragmentShader from './shaders/hologram.frag.glsl?raw';

/**
 * Material holográfico propio (GLSL): borde con fresnel, líneas de escaneo,
 * parpadeo temporal y mezcla aditiva para que el bloom lo haga brillar.
 * Uniforms que la escena actualiza cada cuadro: uTime, uFlicker, uGlitch, uHit.
 */
export function createHologramMaterial(color = 0x1f8fff, rim = 0x8fe9ff) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uFlicker: { value: 1 },
      uGlitch: { value: 0 },
      uHit: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uRim: { value: new THREE.Color(rim) },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}
