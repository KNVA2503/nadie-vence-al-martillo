import { ballisticVelocity } from '../physics/Body.js';

const GRAB_RANGE = 2.4;
/** Altura de la base del mueble: a la altura del pecho, bajo la cabeza. */
const CARRY_HEIGHT = 0.95;
/** Desplazamiento lateral (izquierda de la cámara) y hacia atrás, para no tapar la mira. */
const CARRY_SIDE = 0.95;
const CARRY_BACK = 0.3;
export const THROW_SPEED = 24;

/** Velocidad inicial del tiro desde el mueble hasta el punto apuntado (la usan el tiro real y la guía de arco). */
export function throwVelocity(prop, aimPoint) {
  return ballisticVelocity(prop.hitSphere.center, aimPoint, THROW_SPEED, prop.body.gravity);
}

/**
 * Agarrar y lanzar muebles. E agarra el mueble más cercano y lo lleva a un
 * costado, a la altura del pecho (así no tapa la vista); clic lo lanza en arco hacia donde apunta la cámara; E de nuevo lo suelta.
 */
export class CarryController {
  constructor() {
    this.carried = null;
  }

  /**
   * @param {import('./Player.js').Player} player
   * @param {import('./ThrowableProp.js').ThrowableProp[]} props
   * @param {import('../core/Input.js').Input} input
   * @param {{x:number,y:number,z:number}} aimPoint Punto al que apunta la cámara.
   * @param {number} [camYaw] Giro horizontal de la cámara (para colocar el mueble en el costado).
   * @returns {{action: 'grab'|'throw'|'drop'|null, prompt: string|null}}
   */
  update(player, props, input, aimPoint, camYaw = 0) {
    let action = null;
    const near = this.carried ? null : this.nearestGrabbable(player, props);

    if (!this.carried && near && input.justPressed('grab')) {
      this.carried = near;
      near.pickUp();
      action = 'grab';
    } else if (this.carried && player.isRolling) {
      action = this.drop();
    } else if (this.carried && input.justPressed('attack')) {
      action = this.throwAt(aimPoint);
    } else if (this.carried && input.justPressed('grab')) {
      action = this.drop();
    }

    player.carrying = this.carried !== null;
    player.speedFactor = this.carried ? 1 / (1 + this.carried.mass * 0.12) : 1;
    if (this.carried) {
      const p = player.position;
      // Costado izquierdo y un poco atrás respecto a la cámara (la cámara va sobre el hombro derecho)
      const fx = -Math.sin(camYaw);
      const fz = -Math.cos(camYaw);
      const lx = -Math.cos(camYaw);
      const lz = Math.sin(camYaw);
      this.carried.carryTo(p.x + lx * CARRY_SIDE - fx * CARRY_BACK, p.y + CARRY_HEIGHT, p.z + lz * CARRY_SIDE - fz * CARRY_BACK);
    }

    const prompt = this.carried ? 'Clic: lanzar    E: soltar' : near ? 'E: agarrar' : null;
    return { action, prompt };
  }

  nearestGrabbable(player, props) {
    const p = player.position;
    let best = null;
    let bestDist = GRAB_RANGE;
    for (const prop of props) {
      if (!prop.canBeGrabbed) continue;
      const d = Math.hypot(prop.position.x - p.x, prop.position.z - p.z);
      if (d < bestDist) {
        best = prop;
        bestDist = d;
      }
    }
    return best;
  }

  throwAt(aimPoint) {
    const prop = this.carried;
    prop.throw(throwVelocity(prop, aimPoint), 'player');
    this.carried = null;
    return 'throw';
  }

  drop() {
    this.carried.drop();
    this.carried = null;
    return 'drop';
  }
}
