import * as THREE from 'three';
import { CameraPath } from '../../fx/CameraPath.js';
import { easeInOutCubic } from '../../fx/Easing.js';
import { pausedGameTexture } from './PausedScreen.js';
import { TIMELINE, assemblyState } from './assemblyTimeline.js';

/** Dónde queda cada parte sobre la tele vieja: posición local, giro (Euler) y escala final. */
const TV_SLOTS = {
  antenna: { pos: [0.3, 0.95, 0], rot: [0, 0, 0], scale: 0.85 },
  bulb: { pos: [-0.4, 1.13, -0.1], rot: [0, 0, 0], scale: 0.75 },
  adapter: { pos: [0, -0.2, -0.75], rot: [Math.PI / 2, 0, 0], scale: 0.8 },
  knob: { pos: [0.64, 0.25, 0.66], rot: [0, 0, 0], scale: 0.4 },
};
const ARC_HEIGHT = 1.3;

/**
 * Secuencia de armado de la tele (paso 4): las partes salen del jugador y
 * vuelan a su lugar con transformaciones interpoladas (posición en arco,
 * rotación con slerp y escala), la pantalla enciende con el juego en pausa,
 * entra el pase de blanco y negro y la cámara se acerca a la pantalla.
 */
export class Assembly {
  /**
   * @param {object} o
   * @param {THREE.Camera} o.camera
   * @param {THREE.Group} o.tv Grupo de la tele vieja (centro = origen local).
   * @param {THREE.Mesh} o.screen Pantalla de la tele.
   * @param {import('../../entities/TvPart.js').TvPart[]} o.parts Partes recogidas, en orden de vuelo.
   * @param {THREE.Vector3} o.from Dónde nacen las partes (el pecho del jugador).
   * @param {import('../../render/BlackWhitePass.js').BlackWhitePass} o.bwPass
   * @param {object} o.audio
   * @param {import('../../fx/ParticleSystem.js').ParticleSystem} o.particles
   */
  constructor({ camera, tv, screen, parts, from, bwPass, audio, particles }) {
    this.camera = camera;
    this.tv = tv;
    this.screen = screen;
    this.bwPass = bwPass;
    this.audio = audio;
    this.particles = particles;
    this.time = 0;
    this.screenIsOn = false;
    this.done = false;

    this.flights = parts.map((part, i) => {
      const slot = TV_SLOTS[part.id];
      part.beam.visible = false;
      part.active = false;
      part.group.visible = true;
      part.group.position.copy(from);
      const end = new THREE.Vector3(...slot.pos).add(tv.position);
      const spin = new THREE.Quaternion().setFromEuler(new THREE.Euler(i * 2.1, i * 1.3, 0));
      return {
        group: part.group,
        startPosition: from.clone().add(new THREE.Vector3((i - 1.5) * 0.4, 0.4, 0)),
        endPosition: end,
        startQuaternion: spin,
        endQuaternion: new THREE.Quaternion().setFromEuler(new THREE.Euler(...slot.rot)),
        endScale: slot.scale,
        landed: false,
      };
    });

    const look = camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(6).add(camera.position);
    const center = tv.position;
    this.path = new CameraPath([
      { t: 0, pos: camera.position.clone(), look },
      { t: 2.2, pos: new THREE.Vector3(2.6, 2.8, center.z + 4), look: center.clone() },
      { t: TIMELINE.zoomEnd, pos: new THREE.Vector3(center.x, center.y + 0.05, center.z + 2.2), look: new THREE.Vector3(center.x - 0.08, center.y, center.z) },
    ]);
  }

  /** Avanza la secuencia; `done` pasa a true cuando la cámara llegó a la pantalla. */
  update(dt) {
    this.time += dt;
    const state = assemblyState(this.time, this.flights.length);
    this.flights.forEach((flight, i) => this.fly(flight, state.flights[i]));
    if (state.screenOn && !this.screenIsOn) this.turnOnScreen();
    this.bwPass.set(state.blackWhite, dt);
    this.path.apply(this.camera, Math.min(this.time, TIMELINE.zoomEnd));
    this.done = state.done;
  }

  /** Coloca una parte en su vuelo: posición en arco, giro y escala suavizados con la misma curva. */
  fly(flight, progress) {
    const u = easeInOutCubic(progress);
    const { group } = flight;
    group.position.lerpVectors(flight.startPosition, flight.endPosition, u);
    group.position.y += Math.sin(u * Math.PI) * ARC_HEIGHT;
    group.quaternion.slerpQuaternions(flight.startQuaternion, flight.endQuaternion, u);
    group.scale.setScalar(THREE.MathUtils.lerp(0.9, flight.endScale, u));
    if (progress >= 1 && !flight.landed) {
      flight.landed = true;
      this.audio.play('zap');
      this.particles.emit({ position: group.position, count: 24, speed: 3, color: 0xffd45c, life: 0.5, size: 0.14 });
    }
  }

  /** La tele enciende mostrando el juego en pausa. */
  turnOnScreen() {
    this.screenIsOn = true;
    this.screen.material.dispose();
    this.screen.material = new THREE.MeshBasicMaterial({ map: pausedGameTexture(), color: new THREE.Color(1.4, 1.4, 1.4), toneMapped: false });
    this.audio.play('tvOn');
    this.particles.emit({ position: this.screen.getWorldPosition(new THREE.Vector3()), count: 40, speed: 4, color: 0xcfe8ff, life: 0.6, size: 0.12 });
  }
}
