import * as THREE from 'three';
import vertexShader from './shaders/sky.vert.glsl?raw';
import fragmentShader from './shaders/sky.frag.glsl?raw';

const RADIUS = 300;

const srgb = (rgb, out) => out.setRGB(rgb[0], rgb[1], rgb[2], THREE.SRGBColorSpace);

/**
 * Cúpula de cielo con shader de degradado. Sigue a la cámara y se dibuja
 * primero y sin profundidad, así que nunca tapa nada ni se recorta.
 */
export class SkyDome {
  constructor() {
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTop: { value: new THREE.Color() },
        uHorizon: { value: new THREE.Color() },
        uSunDir: { value: new THREE.Vector3(0, 1, 0) },
        uSunColor: { value: new THREE.Color() },
        uStars: { value: 0 },
      },
      vertexShader,
      fragmentShader,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false,
      fog: false,
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(RADIUS, 32, 16), this.material);
    this.mesh.renderOrder = -1000;
    this.mesh.frustumCulled = false;
  }

  /** Aplica los parámetros de TimeOfDay.sampleTimeOfDay. */
  apply(sample) {
    const u = this.material.uniforms;
    srgb(sample.skyTop, u.uTop.value);
    srgb(sample.skyHorizon, u.uHorizon.value);
    srgb(sample.sunColor, u.uSunColor.value);
    u.uSunDir.value.set(sample.sunDirection.x, sample.sunDirection.y, sample.sunDirection.z);
    u.uStars.value = sample.stars;
  }

  /** Centra la cúpula en la cámara. */
  follow(camera) {
    this.mesh.position.copy(camera.position);
  }
}
