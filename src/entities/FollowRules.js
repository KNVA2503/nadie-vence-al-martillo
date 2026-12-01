/** Reglas puras para que un compañero siga al jugador (sin Three.js). */

/** Distancia a la que se queda cerca del jugador, y a la que se teletransporta. */
export const FOLLOW_STANDOFF = 2.4;
export const TELEPORT_DISTANCE = 22;
const STUCK_TIME = 2.2;
const STUCK_MIN_DISTANCE = 4;
const STUCK_PROGRESS = 0.25;

/** Punto al que debe caminar el compañero, o null si ya está lo bastante cerca. */
export function followGoal(self, target, standoff = FOLLOW_STANDOFF) {
  const dx = target.x - self.x;
  const dz = target.z - self.z;
  const dist = Math.hypot(dx, dz);
  if (dist <= standoff) return null;
  const k = (dist - standoff * 0.7) / dist;
  return { x: self.x + dx * k, z: self.z + dz * k };
}

/** Detecta que el compañero lleva rato sin avanzar pese a estar lejos del jugador. */
export class StuckDetector {
  constructor() {
    this.timer = 0;
    this.anchor = null;
  }

  /** @returns {boolean} true cuando conviene teletransportarlo. */
  update(dt, position, distanceToTarget) {
    const moved = this.anchor ? Math.hypot(position.x - this.anchor.x, position.z - this.anchor.z) : Infinity;
    if (distanceToTarget < STUCK_MIN_DISTANCE || moved > STUCK_PROGRESS) {
      this.timer = 0;
      this.anchor = { x: position.x, z: position.z };
      return false;
    }
    this.timer += dt;
    return this.timer > STUCK_TIME;
  }
}

/** ¿Hay que teletransportarlo? Muy lejos o atascado. */
export function shouldTeleport(distance, stuck) {
  return distance > TELEPORT_DISTANCE || stuck;
}
