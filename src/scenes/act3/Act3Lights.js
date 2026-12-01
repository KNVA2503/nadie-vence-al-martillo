import * as THREE from 'three';

const COLD = { sky: new THREE.Color(0x4f6bb0), ground: new THREE.Color(0x1a1230), moon: new THREE.Color(0x6f8cff) };
const WARM = { sky: new THREE.Color(0xffe2b0), ground: new THREE.Color(0x6a4a30), moon: new THREE.Color(0xfff0d0) };
const BASE = { hemi: 1.05, moon: 1.9, fill: 0.55, emergency: 14 };
const WARM_BASE = { hemi: 2.4, moon: 2.2, fill: 0.5 };

/**
 * Luces de la sala durante el apagón: ambiente tenue, luna azulada con sombra,
 * un relleno azul desde el lado contrario (da luz de contorno a quien está de
 * espaldas a la luna) y una lámpara de emergencia que parpadea. Tres controles:
 *   - level: 0..1, brillo general (la intro enciende la sala poco a poco).
 *   - warm: 0..1, regreso de la luz cálida al derrotar al jefe.
 *   - fase 3: apagones breves aleatorios.
 */
export class Act3Lights {
  /**
   * @param {THREE.Scene} scene
   * @param {THREE.Vector3} emergencyPosition Posición de la lámpara de emergencia.
   */
  constructor(scene, emergencyPosition) {
    this.level = 1;
    this.warm = 0;
    this.blackoutTimer = 1;
    this.blackout = 0;

    this.hemi = new THREE.HemisphereLight(COLD.sky, COLD.ground, BASE.hemi);
    this.moon = new THREE.DirectionalLight(COLD.moon, BASE.moon);
    this.moon.position.set(-16, 12, 3);
    this.moon.castShadow = true;
    this.moon.shadow.mapSize.set(1024, 1024);
    Object.assign(this.moon.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 45 });
    this.moon.shadow.bias = -0.0005;
    this.moon.shadow.normalBias = 0.04;

    this.fill = new THREE.DirectionalLight(COLD.moon, BASE.fill);
    this.fill.position.set(14, 7, 9);

    this.emergency = new THREE.PointLight(0xff5a2a, BASE.emergency, 14, 2);
    this.emergency.position.copy(emergencyPosition);
    scene.add(this.hemi, this.moon, this.fill, this.emergency);
  }

  /**
   * @param {number} dt
   * @param {number} time Tiempo de la escena.
   * @param {number} phase Fase del jefe (en la 3 la casa parpadea).
   */
  update(dt, time, phase) {
    if (phase === 3 && this.warm === 0) this.updateBlackouts(dt);
    const dim = this.blackout > 0 ? 0.08 : 1;
    const k = this.level * dim;
    const warm = this.warm;

    this.hemi.color.lerpColors(COLD.sky, WARM.sky, warm);
    this.hemi.groundColor.lerpColors(COLD.ground, WARM.ground, warm);
    this.moon.color.lerpColors(COLD.moon, WARM.moon, warm);
    this.hemi.intensity = THREE.MathUtils.lerp(BASE.hemi, WARM_BASE.hemi, warm) * k;
    this.moon.intensity = THREE.MathUtils.lerp(BASE.moon, WARM_BASE.moon, warm) * k;
    this.fill.color.copy(this.moon.color);
    this.fill.intensity = THREE.MathUtils.lerp(BASE.fill, WARM_BASE.fill, warm) * k;
    const flicker = 0.75 + 0.25 * Math.sin(time * 23) * Math.sin(time * 7.3);
    this.emergency.intensity = BASE.emergency * flicker * k * (1 - warm);
  }

  /** Apagones breves y aleatorios de la fase 3. */
  updateBlackouts(dt) {
    this.blackout -= dt;
    this.blackoutTimer -= dt;
    if (this.blackoutTimer <= 0) {
      this.blackoutTimer = 0.5 + Math.random() * 1.5;
      this.blackout = 0.1 + Math.random() * 0.25;
    }
  }
}
