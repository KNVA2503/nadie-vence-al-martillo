import { Body, ballisticVelocity } from '../physics/Body.js';
import { closestPointOnAabb } from '../physics/Collision.js';
import { CharacterAnimator } from './CharacterAnimator.js';
import { followGoal, shouldTeleport, StuckDetector } from './FollowRules.js';

const SPEED = 4.6;
const THROW_SPEED = 20;
const GRAB_DISTANCE = 1.3;
const THROW_DISTANCE = 9;
const AVOID_RADIUS = 1.1;
const COOLDOWN_MIN = 9;
const COOLDOWN_RANGE = 5;
const POP_TIME = 0.5;
const THROW_TIME = 0.32;

/**
 * Amigo que ayuda en la fase 2: busca un mueble, lo carga y lo lanza al jefe
 * desde lejos. Es simple a propósito (máquina de modos + steering con evasión
 * de cajas), y sus lanzamientos hacen menos daño que los del jugador.
 * Modos: entering → fetch → aim → rest → fetch ...
 * En el Acto 2 usa solo el modo `follow`: camina tras el jugador evitando cajas
 * y se teletransporta a su lado si se queda lejos o atascado.
 */
export class Companion {
  /**
   * @param {{group: THREE.Group, rig: THREE.Group, parts: object}} model Modelo de CharacterModels.
   * @param {number} x
   * @param {number} z
   * @param {string} [mode] Modo inicial ('entering' hace una aparición con rebote).
   */
  constructor(model, x, z, mode = 'entering') {
    this.group = model.group;
    this.animator = new CharacterAnimator(model);
    this.baseScale = model.group.scale.x;
    this.body = new Body({ x, z, radius: 0.35, height: 1.1 });
    this.mode = mode;
    this.modeTime = 0;
    this.stuck = new StuckDetector();
    /** true durante el cuadro en que se teletransportó. */
    this.teleported = false;
    this.target = null;
    this.carried = null;
    this.cooldown = 0;
    this.orbit = Math.random() * 6.28;
    this.facing = 0;
    this.throwTimer = 0;
    if (mode === 'entering') this.group.scale.setScalar(0.001);
  }

  get position() {
    return this.body.position;
  }

  /**
   * @param {number} dt
   * @param {{props?: object[], boss?: {x:number,z:number}, follow?: {x:number,z:number}, colliders: object[]}} ctx
   * @returns {boolean} true si lanzó un mueble en este cuadro.
   */
  update(dt, ctx) {
    this.modeTime += dt;
    this.teleported = false;
    let threw = false;
    let moveTarget = null;
    let speed = SPEED;

    switch (this.mode) {
      case 'entering':
        if (this.modeTime > POP_TIME) this.setMode('fetch');
        break;
      case 'follow':
        ({ moveTarget, speed } = this.followTarget(dt, ctx));
        break;
      case 'fetch':
        moveTarget = this.fetchTarget(ctx);
        break;
      case 'aim':
        ({ moveTarget, threw } = this.aim(ctx));
        break;
      case 'rest':
        this.cooldown -= dt;
        moveTarget = this.orbitPoint(ctx.boss);
        speed *= 0.5;
        if (this.cooldown <= 0) this.setMode('fetch');
        break;
    }

    if (threw) this.throwTimer = THROW_TIME;
    this.throwTimer -= dt;
    this.steer(dt, moveTarget, speed, ctx);
    this.animate(dt);
    return threw;
  }

  setMode(mode) {
    this.mode = mode;
    this.modeTime = 0;
  }

  /** Camina hacia el jugador (más rápido si va lejos); lo alcanza por teletransporte si se atasca. */
  followTarget(dt, ctx) {
    const p = this.position;
    const dist = Math.hypot(ctx.follow.x - p.x, ctx.follow.z - p.z);
    if (shouldTeleport(dist, this.stuck.update(dt, p, dist))) this.teleportNear(ctx.follow);
    return { moveTarget: followGoal(p, ctx.follow), speed: SPEED * Math.min(1.8, 0.8 + dist / 8) };
  }

  /** Reaparece a un par de metros del jugador (`teleported` avisa a la escena para que haga un efecto). */
  teleportNear(target) {
    const angle = Math.random() * Math.PI * 2;
    this.body.position.x = target.x + Math.cos(angle) * 2.2;
    this.body.position.z = target.z + Math.sin(angle) * 2.2;
    this.body.position.y = target.y ?? 0;
    this.body.velocity.x = this.body.velocity.z = 0;
    this.stuck.timer = 0;
    this.teleported = true;
  }

  /** Va al mueble libre más cercano y lo agarra al llegar. */
  fetchTarget(ctx) {
    if (!this.target || !this.target.canBeGrabbed) {
      this.target = this.nearestFreeProp(ctx.props);
      if (!this.target) return this.orbitPoint(ctx.boss);
    }
    const p = this.target.position;
    if (Math.hypot(p.x - this.position.x, p.z - this.position.z) < GRAB_DISTANCE) {
      this.carried = this.target;
      this.carried.pickUp();
      this.target = null;
      this.setMode('aim');
      return null;
    }
    return p;
  }

  nearestFreeProp(props) {
    let best = null;
    let bestDist = Infinity;
    for (const prop of props) {
      if (!prop.canBeGrabbed) continue;
      const d = Math.hypot(prop.position.x - this.position.x, prop.position.z - this.position.z);
      if (d < bestDist) {
        best = prop;
        bestDist = d;
      }
    }
    return best;
  }

  /** Con el mueble en brazos, se coloca a distancia de tiro y lo lanza al pecho del jefe. */
  aim(ctx) {
    const p = this.position;
    this.carried.carryTo(p.x, p.y + 1.4, p.z);
    const dx = p.x - ctx.boss.x;
    const dz = p.z - ctx.boss.z;
    const dist = Math.hypot(dx, dz) || 1;
    const inRange = dist > THROW_DISTANCE - 1.5 && dist < THROW_DISTANCE + 2.5;
    if (!inRange) {
      return {
        moveTarget: { x: ctx.boss.x + (dx / dist) * THROW_DISTANCE, z: ctx.boss.z + (dz / dist) * THROW_DISTANCE },
        threw: false,
      };
    }
    if (this.modeTime < 0.8) return { moveTarget: null, threw: false };

    // Apunta al pecho con un pequeño error para que no sea una puntería perfecta
    const aim = { x: ctx.boss.x + (Math.random() - 0.5) * 2, y: 2.8, z: ctx.boss.z + (Math.random() - 0.5) * 2 };
    const from = this.carried.hitSphere.center;
    this.carried.throw(ballisticVelocity(from, aim, THROW_SPEED, this.carried.body.gravity), 'companion');
    this.carried = null;
    this.cooldown = COOLDOWN_MIN + Math.random() * COOLDOWN_RANGE;
    this.setMode('rest');
    return { moveTarget: null, threw: true };
  }

  /** Punto en un círculo alrededor del jefe donde esperar el siguiente turno. */
  orbitPoint(boss) {
    this.orbit += 0.004;
    return { x: boss.x + Math.cos(this.orbit) * 11, z: boss.z + Math.sin(this.orbit) * 8 };
  }

  /** Avanza hacia moveTarget evitando las cajas cercanas; el Body resuelve el resto. */
  steer(dt, moveTarget, speed, ctx) {
    const p = this.position;
    const v = this.body.velocity;
    let wx = 0;
    let wz = 0;
    if (moveTarget) {
      const dx = moveTarget.x - p.x;
      const dz = moveTarget.z - p.z;
      const len = Math.hypot(dx, dz);
      if (len > 0.3) {
        wx = (dx / len) * speed;
        wz = (dz / len) * speed;
      }
    }
    // Evasión: cada caja baja cercana empuja en sentido contrario
    for (const box of ctx.colliders) {
      if (box.min.y > 1.5) continue;
      const q = closestPointOnAabb({ x: p.x, y: 0.5, z: p.z }, box);
      const ax = p.x - q.x;
      const az = p.z - q.z;
      const d = Math.hypot(ax, az);
      if (d < AVOID_RADIUS && d > 1e-4) {
        const push = ((AVOID_RADIUS - d) / AVOID_RADIUS) * speed * 1.5;
        wx += (ax / d) * push;
        wz += (az / d) * push;
      }
    }
    const k = 1 - Math.exp(-10 * dt);
    v.x += (wx - v.x) * k;
    v.z += (wz - v.z) * k;
    this.body.step(dt, ctx.colliders);
  }

  animate(dt) {
    const p = this.position;
    const v = this.body.velocity;
    const speed = Math.hypot(v.x, v.z);
    if (speed > 0.4) this.facing = Math.atan2(v.x, v.z);
    this.group.position.set(p.x, p.y, p.z);
    this.group.rotation.y = this.facing;

    // Aparición con rebote
    const pop = Math.min(1, this.modeTime / POP_TIME);
    const grow = this.mode === 'entering' ? 1 + 2.7 * Math.pow(pop - 1, 3) + 1.7 * Math.pow(pop - 1, 2) : 1;
    this.group.scale.setScalar(this.baseScale * Math.max(0.001, grow));

    this.animator.update(dt, {
      speed: speed / SPEED,
      grounded: this.body.onGround,
      vy: v.y,
      carrying: this.carried !== null,
      throwing: this.throwTimer > 0 ? 1 - this.throwTimer / THROW_TIME : -1,
    });
  }
}
