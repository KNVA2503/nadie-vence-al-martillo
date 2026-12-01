import * as THREE from 'three';
import { CameraPath } from '../../fx/CameraPath.js';
import { BOSS_PARAMS } from '../../data/bossParams.js';

/** Instantes de la cinemática (segundos). */
const T = { glitchStart: 0.4, emerge: 1.4, land: 3.6, banner: 3.9, end: 6.8 };
const SPAWN = new THREE.Vector3(BOSS_PARAMS.spawn.x, 0, BOSS_PARAMS.spawn.z);

const smooth = (a, b, t) => {
  const u = THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
};

/**
 * Cinemática de entrada: la tele hace glitch, se apaga la luz, y El Martillo
 * sale de la pantalla creciendo hasta su tamaño real mientras la cámara sigue
 * una ruta por keyframes. Termina devolviendo la cámara al jugador.
 */
export class IntroSequence {
  /**
   * @param {object} ctx
   * @param {THREE.PerspectiveCamera} ctx.camera
   * @param {import('../../boss/MartilloBoss.js').MartilloBoss} ctx.boss
   * @param {THREE.Mesh} ctx.tvScreen Pantalla de la tele vieja.
   * @param {THREE.Vector3} ctx.tvPosition
   * @param {import('./Act3Lights.js').Act3Lights} ctx.lights
   * @param {import('../../render/GlitchPass.js').GlitchPass} ctx.glitch
   * @param {THREE.Vector3} ctx.endPosition Dónde queda la cámara al terminar.
   * @param {THREE.Vector3} ctx.endLook Hacia dónde mira al terminar.
   */
  constructor(ctx) {
    Object.assign(this, ctx);
    this.time = 0;
    this.bannerShown = false;
    this.landed = false;
    this.path = new CameraPath([
      { t: 0, pos: new THREE.Vector3(7, 2.2, 3.5), look: new THREE.Vector3(0, 1.6, -5.5) },
      { t: 3, pos: new THREE.Vector3(4.5, 2.6, 0.5), look: new THREE.Vector3(0, 2.2, -4) },
      { t: 5.2, pos: new THREE.Vector3(3.2, 3.4, 3.2), look: new THREE.Vector3(0, 3.2, -2.5) },
      { t: T.end, pos: this.endPosition, look: this.endLook },
    ]);
    this.lights.level = 0.25;
  }

  /**
   * @param {number} dt
   * @param {{shake: object, audio: object, hud: object}} fx
   * @returns {boolean} true al terminar la cinemática.
   */
  update(dt, { shake, audio, hud }) {
    this.time += dt;
    const t = this.time;
    this.path.apply(this.camera, t);

    // Pantalla de la tele: parpadea y se enciende de cian
    const flick = 0.6 + 0.4 * Math.sin(t * 50);
    this.tvScreen.material.color.setRGB(0.1 * flick, 0.5 * flick * smooth(0, 1.4, t), 0.9 * flick * smooth(0, 1.4, t));

    // Glitch de pantalla: sube, se mantiene y baja
    const glitch = smooth(T.glitchStart, T.glitchStart + 0.8, t) * (1 - smooth(T.land, T.land + 1.4, t));
    this.glitch.set(glitch, dt);

    // La sala se ilumina de golpe con parpadeos mientras sale el jefe
    this.lights.level = t < T.emerge ? 0.25 : 0.25 + 0.75 * smooth(T.emerge, T.land, t) * (0.8 + 0.2 * Math.sin(t * 40));

    this.moveBoss(t);
    if (!this.landed && t >= T.land) {
      this.landed = true;
      shake.addTrauma(0.9);
      audio.play('slam');
    }
    if (!this.bannerShown && t >= T.banner) {
      this.bannerShown = true;
      hud.showBanner('Nadie vence al Martillo.', 2600);
      audio.play('zap');
    }
    return t >= T.end;
  }

  /** El jefe sale de la tele (escala 0.05 → 1) y cae hasta el piso. */
  moveBoss(t) {
    const k = smooth(T.emerge, T.land, t);
    const scale = THREE.MathUtils.lerp(0.05, 1, k);
    this.boss.group.scale.setScalar(scale);
    this.boss.position.lerpVectors(this.tvPosition, SPAWN, k);
    this.boss.position.y = this.tvPosition.y * (1 - k);
  }
}
