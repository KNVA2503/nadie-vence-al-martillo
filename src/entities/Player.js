import * as THREE from 'three';
import { Body } from '../physics/Body.js';
import { Health } from './Health.js';
import { buildBlueJay } from './CharacterModels.js';
import { CharacterAnimator } from './CharacterAnimator.js';
import { PLAYER_PARAMS } from '../data/bossParams.js';

const WALK_SPEED = 6.5;
const JUMP_SPEED = 9;
const ROLL_SPEED = 11;
const ROLL_TIME = 0.5;
const ROLL_COOLDOWN = 0.9;
const ROLL_INVULNERABLE = 0.45;
const PUNCH_TIME = 0.3;
const THROW_TIME = 0.32;

/** Ángulo `to` visto desde `from`, por el camino corto (para girar suavemente). */
function angleDelta(from, to) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

/**
 * Jugador: pájaro azul en tercera persona. Camina, salta, rueda (con
 * invulnerabilidad breve), golpea y carga muebles (ver CarryController).
 */
export class Player {
  constructor(x, z) {
    const model = buildBlueJay();
    this.group = model.group;
    this.animator = new CharacterAnimator(model);
    this.body = new Body({ x, z, radius: 0.4, height: 1.7 });
    this.health = new Health(PLAYER_PARAMS.hearts, PLAYER_PARAMS.hitInvulnerable);
    this.facing = Math.PI;
    this.rollTimer = 0;
    this.rollCooldown = 0;
    this.rollDir = { x: 0, z: 0 };
    this.punchTimer = 0;
    this.throwTimer = 0;
    /** true durante el cuadro en que se lanzó un golpe. */
    this.punched = false;
    /** Lo ponen CarryController (carrying, speedFactor) y la escena (frozen). */
    this.carrying = false;
    this.speedFactor = 1;
    this.frozen = false;
    this.time = 0;
  }

  get position() {
    return this.body.position;
  }

  get isRolling() {
    return this.rollTimer > 0;
  }

  /**
   * @param {number} dt
   * @param {import('../core/Input.js').Input} input
   * @param {number} camYaw Giro horizontal de la cámara (el movimiento es relativo a ella).
   * @param {object[]} colliders AABB estáticas.
   */
  update(dt, input, camYaw, colliders) {
    this.time += dt;
    this.punched = false;
    this.health.update(dt);
    this.rollCooldown -= dt;
    this.punchTimer -= dt;
    this.throwTimer -= dt;

    const wish = this.frozen ? { x: 0, z: 0 } : this.wishDirection(input, camYaw);
    const v = this.body.velocity;

    if (this.isRolling) {
      this.rollTimer -= dt;
      v.x = this.rollDir.x * ROLL_SPEED;
      v.z = this.rollDir.z * ROLL_SPEED;
    } else {
      const k = 1 - Math.exp(-14 * dt);
      const speed = WALK_SPEED * this.speedFactor;
      v.x += (wish.x * speed - v.x) * k;
      v.z += (wish.z * speed - v.z) * k;
      if (!this.frozen) this.handleActions(input, wish);
    }

    this.body.step(dt, colliders);
    this.faceTowards(dt, camYaw, wish);
    this.animate(dt);
  }

  /** Dirección de movimiento en el plano, relativa a la cámara (módulo ≤ 1). */
  wishDirection(input, camYaw) {
    const m = input.move;
    const fx = -Math.sin(camYaw);
    const fz = -Math.cos(camYaw);
    return { x: m.x * -fz + m.y * fx, z: m.x * fx + m.y * fz };
  }

  handleActions(input, wish) {
    if (input.justPressed('jump') && this.body.onGround) this.body.velocity.y = JUMP_SPEED;
    if (input.justPressed('roll') && this.rollCooldown <= 0 && this.body.onGround) {
      const len = Math.hypot(wish.x, wish.z);
      this.rollDir = len > 0.1
        ? { x: wish.x / len, z: wish.z / len }
        : { x: Math.sin(this.facing), z: Math.cos(this.facing) };
      this.rollTimer = ROLL_TIME;
      this.rollCooldown = ROLL_COOLDOWN;
      this.health.grantInvulnerability(ROLL_INVULNERABLE);
    }
    if (input.justPressed('attack') && !this.carrying && this.punchTimer <= 0) {
      this.punchTimer = PUNCH_TIME;
      this.punched = true;
    }
  }

  /** Gira el modelo hacia donde camina; con un mueble en brazos mira hacia donde apunta la cámara. */
  faceTowards(dt, camYaw, wish) {
    let target = null;
    if (this.isRolling) target = Math.atan2(this.rollDir.x, this.rollDir.z);
    else if (this.carrying) target = Math.atan2(-Math.sin(camYaw), -Math.cos(camYaw));
    else if (Math.hypot(wish.x, wish.z) > 0.1) target = Math.atan2(wish.x, wish.z);
    if (target !== null) this.facing += angleDelta(this.facing, target) * (1 - Math.exp(-16 * dt));
    this.group.rotation.y = this.facing;
  }

  /** Chasquido de lanzamiento: la escena lo llama cuando el jugador suelta el mueble. */
  snapThrow() {
    this.throwTimer = THROW_TIME;
  }

  /** Animación procedural (ver CharacterAnimator): paso, salto, carga, golpe, lanzamiento y voltereta. */
  animate(dt) {
    const p = this.body.position;
    this.group.position.set(p.x, p.y, p.z);
    const { velocity: v, onGround } = this.body;

    this.animator.update(dt, {
      speed: Math.hypot(v.x, v.z) / WALK_SPEED,
      grounded: onGround,
      vy: v.y,
      carrying: this.carrying,
      punch: this.punchTimer > 0 ? 1 - this.punchTimer / PUNCH_TIME : -1,
      throwing: this.throwTimer > 0 ? 1 - this.throwTimer / THROW_TIME : -1,
      roll: this.isRolling ? 1 - this.rollTimer / ROLL_TIME : -1,
    });

    // Parpadeo mientras dura la invulnerabilidad por daño (no durante la voltereta)
    const blink = this.health.invulnerable && !this.isRolling && Math.floor(this.time * 10) % 2 === 0;
    this.group.visible = !blink;
  }

  /** Recibe un golpe desde `from` (máx. PLAYER_PARAMS.maxDamagePerHit). Devuelve true si hizo daño. */
  takeHit(amount, from) {
    if (!this.health.damage(Math.min(amount, PLAYER_PARAMS.maxDamagePerHit))) return false;
    const dx = this.body.position.x - from.x;
    const dz = this.body.position.z - from.z;
    const len = Math.hypot(dx, dz) || 1;
    this.rollTimer = 0;
    this.body.velocity.x = (dx / len) * 8;
    this.body.velocity.z = (dz / len) * 8;
    this.body.velocity.y = 5;
    return true;
  }

  /** Punto aproximado del pecho (objetivo de las bolas de energía). */
  chest(target = new THREE.Vector3()) {
    const p = this.body.position;
    return target.set(p.x, p.y + 1, p.z);
  }
}
