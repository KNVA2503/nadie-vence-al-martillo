/**
 * Máquina de estados de un enemigo del arcade (lógica pura, sin Three.js).
 *
 *   approach → windup (telegrafía) → attack → recover → approach
 *   cualquier estado vulnerable --golpe--> hitstun | knockback → knockdown → approach | dead
 */

export const STATE = Object.freeze({
  APPROACH: 'approach',
  WINDUP: 'windup',
  ATTACK: 'attack',
  RECOVER: 'recover',
  HITSTUN: 'hitstun',
  KNOCKBACK: 'knockback',
  KNOCKDOWN: 'knockdown',
  DEAD: 'dead',
});

const DOWN = new Set([STATE.KNOCKBACK, STATE.KNOCKDOWN, STATE.DEAD]);

export class EnemyFsm {
  /**
   * @param {object} def Parámetros de ENEMIES.
   * @param {() => number} [rng] Aleatorio en [0,1) (inyectable para pruebas).
   */
  constructor(def, rng = Math.random) {
    this.def = def;
    this.rng = rng;
    this.health = def.health;
    this.state = STATE.APPROACH;
    this.timer = 0;
    /** Segundos desde que entró al estado actual. */
    this.elapsed = 0;
    this.cooldown = def.cooldown * 0.5;
    this.combo = 0;
    this.knockDir = 1;
    /** true cuando terminó el parpadeo de muerte y hay que quitarlo. */
    this.removed = false;
  }

  /** ¿Puede recibir golpes? (no mientras vuela, yace o muere) */
  get vulnerable() {
    return !DOWN.has(this.state);
  }

  get isDead() {
    return this.health <= 0;
  }

  /** ¿Está en el tramo del ataque que lastima? */
  get hitActive() {
    return this.state === STATE.ATTACK && this.elapsed >= this.def.hitStart && this.elapsed <= this.def.hitEnd;
  }

  enter(state, duration = 0) {
    this.state = state;
    this.timer = duration;
    this.elapsed = 0;
  }

  /**
   * Avanza la FSM.
   * @param {number} dt
   * @param {{dx: number, dz: number}} view Vector del enemigo hacia su objetivo.
   * @returns {{moveX: number, moveZ: number, events: string[]}} Intención de movimiento y eventos ('windup', 'attack', 'dying').
   */
  update(dt, view) {
    const out = { moveX: 0, moveZ: 0, events: [] };
    const { def } = this;
    this.elapsed += dt;
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.timer -= dt;

    switch (this.state) {
      case STATE.APPROACH: {
        const inRange = Math.abs(view.dx) <= def.attackRange && Math.abs(view.dz) <= def.laneTol;
        if (inRange) {
          if (this.cooldown <= 0) {
            this.enter(STATE.WINDUP, def.windup);
            out.events.push('windup');
          }
        } else {
          out.moveX = Math.abs(view.dx) > def.attackRange * 0.7 ? Math.sign(view.dx) : 0;
          out.moveZ = Math.abs(view.dz) > def.laneTol * 0.5 ? Math.sign(view.dz) : 0;
        }
        break;
      }
      case STATE.WINDUP:
        if (this.timer <= 0) {
          this.enter(STATE.ATTACK, def.attackTime);
          out.events.push('attack');
        }
        break;
      case STATE.ATTACK:
        if (this.timer <= 0) this.enter(STATE.RECOVER, def.recover);
        break;
      case STATE.RECOVER:
      case STATE.HITSTUN:
        if (this.timer <= 0) this.resume();
        break;
      case STATE.KNOCKBACK:
        if (this.timer <= 0) this.enter(STATE.KNOCKDOWN, def.knockdown);
        break;
      case STATE.KNOCKDOWN:
        if (this.timer > 0) break;
        if (this.isDead) {
          this.enter(STATE.DEAD, def.deathTime);
          out.events.push('dying');
        } else {
          this.resume();
        }
        break;
      case STATE.DEAD:
        if (this.timer <= 0) this.removed = true;
        break;
    }
    return out;
  }

  /** Vuelve a acercarse con una pausa aleatoria antes del siguiente ataque. */
  resume() {
    this.enter(STATE.APPROACH);
    this.cooldown = this.def.cooldown * (0.7 + 0.6 * this.rng());
  }

  /**
   * Recibe un golpe. Devuelve false si no pudo (está en el piso o muriendo).
   * Con vida 0, con `knockdown` o al llegar al límite de combo sale volando.
   */
  hit(damage, { dir = 1, knockdown = false } = {}) {
    if (!this.vulnerable) return false;
    this.health = Math.max(0, this.health - damage);
    this.knockDir = dir;
    this.combo += 1;
    if (this.isDead || knockdown || this.combo >= this.def.comboLimit) {
      this.combo = 0;
      this.enter(STATE.KNOCKBACK, this.def.knockback);
    } else {
      this.enter(STATE.HITSTUN, this.def.hitstun);
    }
    return true;
  }
}
