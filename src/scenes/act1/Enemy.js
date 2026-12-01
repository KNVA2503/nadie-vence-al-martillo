import { ENEMIES } from './params.js';
import { EnemyFsm, STATE } from './enemyFsm.js';
import { attackBox, bodyBox } from './hitboxes.js';
import { LANE, stepLane } from './lanes.js';
import { poseModel } from './ArcadePoses.js';

const UNBOUNDED = { min: -Infinity, max: Infinity };
/** Con el mini jefe agachado su caja de cuerpo es más baja (por eso la patada baja le llega). */
const CROUCH_HEIGHT = 0.65;

/** Enemigo del arcade: una FSM pura más su modelo, posición y cajas de colisión. */
export class Enemy {
  /**
   * @param {'thug'|'miniBoss'|'martillo'} kind
   * @param {import('./ArcadeModels.js').ArcadeModel} model
   */
  constructor(kind, model, x, z) {
    this.kind = kind;
    this.def = ENEMIES[kind];
    this.model = model;
    this.fsm = new EnemyFsm(this.def);
    this.pos = { x, y: 0, z };
    this.facing = x > 0 ? -1 : 1;
    this.hitConsumed = false;
    this.clock = Math.random() * 10;
    this.flash = 0;
    this.announcedDeath = false;
    this.lastX = x;
  }

  /** Cuerpo para recibir golpes. */
  bodyBox() {
    const crouched = this.model.windupStyle === 'crouch' && this.fsm.state === STATE.WINDUP;
    const height = this.def.height * (crouched ? CROUCH_HEIGHT : 1);
    return bodyBox(this.pos, { halfW: this.def.halfW, halfD: this.def.halfD, height });
  }

  /** Caja de daño si está en su ventana de ataque y todavía no conectó. */
  attackBox() {
    if (!this.fsm.hitActive || this.hitConsumed) return null;
    return attackBox(this.pos, this.facing, { reach: this.def.attackReach, low: false });
  }

  /** Destello breve al recibir daño. */
  flashHit() {
    this.flash = 0.12;
  }

  /** @param {{x: number, z: number}} target Posición del jugador. @returns {string[]} eventos de la FSM */
  update(dt, target) {
    this.clock += dt;
    this.flash = Math.max(0, this.flash - dt);
    const view = { dx: target.x - this.pos.x, dz: target.z - this.pos.z };
    const { fsm, def } = this;
    const out = fsm.update(dt, view);

    if (out.events.includes('windup')) this.facing = Math.sign(view.dx) || this.facing;
    if (out.events.includes('attack')) this.hitConsumed = false;

    if (fsm.state === STATE.APPROACH) {
      if (Math.abs(view.dx) > 0.3) this.facing = Math.sign(view.dx);
      stepLane(this.pos, { x: out.moveX, z: out.moveZ }, def.speed, dt, UNBOUNDED);
    } else if (fsm.state === STATE.KNOCKBACK) {
      this.pos.x += fsm.knockDir * def.knockSpeed * (fsm.timer / def.knockback) * dt;
      this.pos.z = Math.min(LANE.zMax, Math.max(LANE.zMin, this.pos.z));
    }
    return out.events;
  }

  /** Pose, parpadeos (telegrafía, daño, muerte) y posición del modelo. */
  sync() {
    const { fsm, model } = this;
    const t = fsm.def.windup > 0 ? Math.min(1, fsm.elapsed / fsm.def.windup) : 0;
    switch (fsm.state) {
      case STATE.WINDUP: poseModel(model, 'windup', t); break;
      case STATE.ATTACK: poseModel(model, 'attack', fsm.elapsed / fsm.def.attackTime); break;
      case STATE.RECOVER: poseModel(model, 'recover'); break;
      case STATE.HITSTUN: poseModel(model, 'hurt'); break;
      case STATE.KNOCKBACK:
      case STATE.KNOCKDOWN:
      case STATE.DEAD: poseModel(model, 'down', fsm.state === STATE.KNOCKBACK ? fsm.elapsed : 1); break;
      default: poseModel(model, Math.abs(this.pos.x - this.lastX) > 0.001 ? 'walk' : 'idle', this.clock);
    }
    this.lastX = this.pos.x;

    // Telegrafía: parpadea en blanco mientras se prepara; rojo breve al recibir un golpe
    let flash = null;
    if (fsm.state === STATE.WINDUP && Math.floor(fsm.elapsed * 14) % 2 === 0) flash = 0xffffff;
    else if (this.flash > 0) flash = 0xf83800;
    model.setFlash(flash);
    model.group.visible = fsm.state !== STATE.DEAD || Math.floor(fsm.timer * 18) % 2 === 0;
    model.place(this.pos.x, 0, this.pos.z, this.facing);
  }
}
