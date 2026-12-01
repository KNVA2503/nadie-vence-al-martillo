import { BOSS_PARAMS } from '../data/bossParams.js';
import { Health } from '../entities/Health.js';

/**
 * Máquina de estados finita de El Martillo (lógica pura, sin Three.js).
 *
 *   idle → chase → { slam | energyBall | sweep } → recover → chase
 *   cualquier estado activo → stunned (al recibir un mueble) → chase
 *   vida = 0 → dead
 *
 * La parte visual lee `state`, `phase` y `stateTime`, y reacciona a los
 * eventos de `drainEvents()` (slamImpact, fireBalls, sweepHit, phase, stunned, died).
 */
export class BossBrain {
  /**
   * @param {object} [params] Parámetros (por defecto BOSS_PARAMS).
   * @param {() => number} [rng] Generador aleatorio en [0,1); se inyecta en las pruebas.
   */
  constructor(params = BOSS_PARAMS, rng = Math.random) {
    this.params = params;
    this.rng = rng;
    this.health = new Health(params.maxHealth, 0);
    this.state = 'idle';
    this.stateTime = 0;
    this.phase = 1;
    this.attackCooldown = params.firstAttackDelay;
    this.stunImmunity = 0;
    this.actionDone = false;
    this.events = [];
  }

  /** Multiplicador de velocidad de la fase actual. */
  get speedScale() {
    return this.params.phaseSpeed[this.phase - 1];
  }

  get moveSpeed() {
    return this.params.chaseSpeed * this.speedScale;
  }

  /** Despierta al jefe: pasa de idle a chase (termina la intro). */
  wake() {
    if (this.state === 'idle') this.setState('chase');
  }

  /**
   * Recibe daño de un mueble lanzado. Devuelve true si se aplicó.
   * Un jefe dormido o muerto es inmune.
   */
  takeDamage(amount) {
    if (this.state === 'idle' || this.state === 'dead') return false;
    if (!this.health.damage(amount)) return false;
    this.updatePhase();
    if (this.health.isDead) {
      this.setState('dead');
      this.events.push({ type: 'died' });
    } else if (this.state !== 'stunned' && this.stunImmunity <= 0) {
      this.setState('stunned');
      this.stunImmunity = this.params.stunTime + this.params.stunImmunity;
      this.events.push({ type: 'stunned' });
    }
    return true;
  }

  /** Avanza la máquina de estados. playerDist = distancia horizontal al jugador. */
  update(dt, playerDist) {
    if (this.state === 'idle' || this.state === 'dead') return;
    this.stateTime += dt;
    this.stunImmunity = Math.max(0, this.stunImmunity - dt);

    switch (this.state) {
      case 'chase':
        this.attackCooldown -= dt;
        if (this.attackCooldown <= 0) this.setState(this.pickAttack(playerDist));
        break;
      case 'slam':
      case 'energyBall':
      case 'sweep':
        this.updateAttack();
        break;
      case 'recover':
        if (this.stateTime >= this.params.recoverTime / this.speedScale) this.endRecover();
        break;
      case 'stunned':
        if (this.stateTime >= this.params.stunTime) this.endRecover();
        break;
    }
  }

  /** Elige el ataque según la distancia al jugador. */
  pickAttack(dist) {
    const r = this.rng();
    if (dist < this.params.sweepRange) return r < 0.55 ? 'sweep' : 'slam';
    if (dist < this.params.slamRange) return r < 0.45 ? 'slam' : 'energyBall';
    return r < 0.8 ? 'energyBall' : 'slam';
  }

  /** Dispara el evento del ataque al terminar su preparación y cierra el ataque al final. */
  updateAttack() {
    const cfg = this.params.attacks[this.state];
    if (!this.actionDone && this.stateTime >= cfg.windup) {
      this.actionDone = true;
      this.events.push(this.attackEvent());
    }
    if (this.stateTime >= cfg.total) this.setState('recover');
  }

  attackEvent() {
    if (this.state === 'slam') return { type: 'slamImpact' };
    if (this.state === 'sweep') return { type: 'sweepHit' };
    return { type: 'fireBalls', count: this.phase === 3 ? 3 : 1 };
  }

  endRecover() {
    this.attackCooldown = this.params.attackInterval / this.speedScale;
    this.setState('chase');
  }

  updatePhase() {
    const f = this.health.fraction;
    const [t2, t3] = this.params.phaseThresholds;
    const phase = f <= t3 ? 3 : f <= t2 ? 2 : 1;
    if (phase !== this.phase) {
      this.phase = phase;
      this.events.push({ type: 'phase', phase });
    }
  }

  setState(state) {
    this.state = state;
    this.stateTime = 0;
    this.actionDone = false;
  }

  /** Devuelve y vacía la cola de eventos. */
  drainEvents() {
    const events = this.events;
    this.events = [];
    return events;
  }
}
