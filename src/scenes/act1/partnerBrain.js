/**
 * Cerebro del compañero CPU (Rigby): corre al enemigo más cercano y le pega con
 * un ritmo simple; sin enemigos, sigue al jugador. Devuelve una "intención" igual
 * a la que produce el teclado (lógica pura, sin Three.js).
 */

const ATTACK_COOLDOWN = 1.1;
const REACH_X = 1.2;
const REACH_Z = 0.45;
const FOLLOW_GAP = 1.8;

export class PartnerBrain {
  constructor() {
    this.cooldown = 0.6;
  }

  /**
   * @param {number} dt
   * @param {{pos: {x:number,z:number}}} me Compañero.
   * @param {{pos: {x:number,z:number}, facing: number}} player
   * @param {{pos: {x:number,z:number}, fsm: {vulnerable: boolean}}[]} enemies
   */
  think(dt, me, player, enemies) {
    this.cooldown = Math.max(0, this.cooldown - dt);
    const target = nearest(me.pos, enemies);
    const goal = target
      ? { x: target.pos.x - Math.sign(target.pos.x - me.pos.x || 1) * REACH_X * 0.8, z: target.pos.z }
      : { x: player.pos.x - player.facing * FOLLOW_GAP, z: player.pos.z + 0.8 };

    const dx = goal.x - me.pos.x;
    const dz = goal.z - me.pos.z;
    const intent = {
      moveX: Math.abs(dx) > 0.25 ? Math.sign(dx) : 0,
      moveZ: Math.abs(dz) > 0.2 ? Math.sign(dz) : 0,
      faceX: target ? Math.sign(target.pos.x - me.pos.x) : 0,
      punch: false,
    };
    const close = target && Math.abs(target.pos.x - me.pos.x) <= REACH_X + 0.3 && Math.abs(target.pos.z - me.pos.z) <= REACH_Z;
    if (close && this.cooldown <= 0) {
      intent.punch = true;
      this.cooldown = ATTACK_COOLDOWN;
    }
    return intent;
  }
}

/** Enemigo vulnerable más cercano (distancia en el plano) o null. */
function nearest(pos, enemies) {
  let best = null;
  let bestD = Infinity;
  for (const e of enemies) {
    if (!e.fsm.vulnerable) continue;
    const d = Math.hypot(e.pos.x - pos.x, e.pos.z - pos.z);
    if (d < bestD) {
      best = e;
      bestD = d;
    }
  }
  return best;
}
