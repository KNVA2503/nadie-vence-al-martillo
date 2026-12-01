import * as THREE from 'three';
import { rayVsAabb } from '../physics/Collision.js';
import { bossFramingAssist } from './bossFraming.js';

const DISTANCE = 7;
/** Al cargar un mueble la cámara se aleja y sube un poco más. */
const CARRY_EXTRA_DISTANCE = 1.6;
const CARRY_EXTRA_HEIGHT = 0.8;
const MIN_DISTANCE = 1.2;
const MARGIN = 0.4;
const SHOULDER = 0.7;
const HEAD_HEIGHT = 1.8;
/** Ángulo reservado arriba del cuadro para la barra de vida del jefe (rad). */
const HUD_MARGIN = 0.15;

/**
 * Cámara en tercera persona: orbita al jugador con el ratón y se acerca
 * cuando una pared o un mueble quedaría entre ambos (rayo contra AABB).
 * Con un jefe como `focus` hace de "lock-on" suave: sube la mirada lo justo
 * para que su cabeza no quede cortada por el HUD (ver bossFraming.js).
 */
export class FollowCamera {
  /** @param {THREE.PerspectiveCamera} camera */
  constructor(camera) {
    this.camera = camera;
    this.yaw = 0;
    this.pitch = 0.38;
    /** 0 = normal, 1 = cargando (se interpola para un cambio suave). */
    this.carryBlend = 0;
    /** Cuánto se subió la mirada para encuadrar al jefe (rad, se suaviza). */
    this.assist = 0;
    this.pivot = new THREE.Vector3();
    this.direction = new THREE.Vector3(0, 0, -1);
    this.offset = new THREE.Vector3();
  }

  /** Aplica el giro del ratón o del stick derecho. */
  rotate(dx, dy) {
    this.yaw -= dx;
    this.pitch = THREE.MathUtils.clamp(this.pitch + dy, -0.35, 1.2);
  }

  /** Punto que la cámara sigue: hombro derecho del jugador a la altura de la cabeza. */
  pivotFor(target, out) {
    return out.set(
      target.x + Math.cos(this.yaw) * SHOULDER,
      target.y + HEAD_HEIGHT + CARRY_EXTRA_HEIGHT * this.carryBlend,
      target.z - Math.sin(this.yaw) * SHOULDER
    );
  }

  /** Coloca la cámara de inmediato (sin suavizado). */
  snapTo(target, colliders) {
    this.pivotFor(target, this.pivot);
    this.place(colliders);
  }

  /**
   * @param {boolean} [carrying] true mientras el jugador carga un mueble.
   * @param {{x:number,z:number,topY:number}|null} [focus] Jefe a encuadrar (topY = altura de su cabeza).
   */
  update(dt, target, colliders, carrying = false, focus = null) {
    this.carryBlend += ((carrying ? 1 : 0) - this.carryBlend) * (1 - Math.exp(-4 * dt));
    this.pivotFor(target, this.offset);
    this.pivot.lerp(this.offset, 1 - Math.exp(-18 * dt));
    this.assist += (this.wantedAssist(focus) - this.assist) * (1 - Math.exp(-5 * dt));
    this.place(colliders);
  }

  /** Corrección de inclinación que pide el encuadre del jefe (0 sin jefe). */
  wantedAssist(focus) {
    if (!focus) return 0;
    return bossFramingAssist({
      pivot: this.pivot,
      yaw: this.yaw,
      pitch: this.pitch,
      distance: DISTANCE + CARRY_EXTRA_DISTANCE * this.carryBlend,
      focus,
      halfFov: THREE.MathUtils.degToRad(this.camera.fov / 2),
      margin: HUD_MARGIN,
    });
  }

  place(colliders) {
    const pitch = this.pitch - this.assist;
    const cp = Math.cos(pitch);
    // Dirección de mirada: pitch positivo = mirar hacia abajo
    this.direction.set(-Math.sin(this.yaw) * cp, -Math.sin(pitch), -Math.cos(this.yaw) * cp);

    const back = { x: -this.direction.x, y: -this.direction.y, z: -this.direction.z };
    const wanted = DISTANCE + CARRY_EXTRA_DISTANCE * this.carryBlend;
    let distance = wanted;
    for (const box of colliders) {
      const t = rayVsAabb(this.pivot, back, box, wanted + MARGIN);
      if (t !== null) distance = Math.min(distance, t - MARGIN);
    }
    distance = Math.max(MIN_DISTANCE, distance);

    this.camera.position.copy(this.pivot).addScaledVector(this.direction, -distance);
    this.camera.position.y = Math.max(0.3, this.camera.position.y);
    this.camera.lookAt(this.pivot);
  }
}
