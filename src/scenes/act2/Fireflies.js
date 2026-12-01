import * as THREE from 'three';
import vertexShader from '../../render/shaders/firefly.vert.glsl?raw';
import fragmentShader from '../../render/shaders/firefly.frag.glsl?raw';

const COUNT = 140;
/** Medio lado (m) de la caja de luciérnagas alrededor del jugador. */
const RANGE = 24;

/**
 * Luciérnagas nocturnas: un Points propio (no usa el sistema de partículas).
 * Aparecen cuando el cielo oscurece; el vuelo y el parpadeo viven en el shader.
 */
export class Fireflies {
  constructor() {
    const positions = new Float32Array(COUNT * 3);
    const seeds = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      positions.set([(Math.random() * 2 - 1) * RANGE, 0, (Math.random() * 2 - 1) * RANGE], i * 3);
      seeds[i] = Math.random();
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uCenter: { value: new THREE.Vector3() },
        uRange: { value: RANGE },
        uVisible: { value: 0 },
        uScale: { value: 160 },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(geometry, this.material);
    this.points.frustumCulled = false;
    this.points.visible = false;
  }

  /**
   * @param {number} time Segundos.
   * @param {number} stars Oscuridad del cielo 0..1.
   * @param {{x: number, z: number}} focus Jugador (centro de la caja).
   */
  update(time, stars, focus) {
    const visible = THREE.MathUtils.smoothstep(stars, 0.5, 0.9);
    this.points.visible = visible > 0.01;
    const u = this.material.uniforms;
    u.uTime.value = time;
    u.uVisible.value = visible;
    u.uCenter.value.set(focus.x, 0, focus.z);
  }
}
