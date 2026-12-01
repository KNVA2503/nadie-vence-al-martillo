import * as THREE from 'three';
import { Body } from '../physics/Body.js';
import { PROP_TYPES } from '../data/props.js';
import { buildPropModel } from './PropModels.js';
import { propDamage, canGrab, GRAB_COOLDOWN } from './PropRules.js';

/** Golpes que aguanta un mueble antes de romperse. */
const DURABILITY = 2;

/**
 * Mueble que se puede agarrar y lanzar. Estados:
 *   idle → carried → thrown → resting → idle
 * Solo en 'thrown' hace daño al jefe (ver PropRules).
 */
export class ThrowableProp {
  /**
   * @param {string} kind Clave de PROP_TYPES (chair, stool, lamp, table, armchair).
   */
  constructor(kind, x, z, y = 0) {
    const type = PROP_TYPES[kind];
    this.kind = kind;
    this.mass = type.mass;
    this.group = buildPropModel(kind);
    this.body = new Body({ x, y, z, radius: type.radius, height: type.height, bounce: 0.25, friction: 3 });
    this.state = 'idle';
    this.grabCooldown = 0;
    this.hitsLeft = DURABILITY;
    /** Quién lo lanzó: 'player' o 'companion' (los amigos hacen menos daño). */
    this.thrownBy = null;
    this.flightTime = 0;
    this.spin = new THREE.Vector3();
    /** Opacidad actual (se atenúa si tapa la vista de la cámara). */
    this.opacity = 1;
    this.ownMaterials = false;
    this.sync();
  }

  get position() {
    return this.body.position;
  }

  get canBeGrabbed() {
    return canGrab(this.state, this.grabCooldown);
  }

  get isBroken() {
    return this.hitsLeft <= 0 && this.state !== 'thrown';
  }

  /** Esfera de impacto contra el jefe. */
  get hitSphere() {
    const p = this.body.position;
    const r = Math.max(this.body.radius, this.body.height * 0.4);
    return { center: { x: p.x, y: p.y + this.body.height / 2, z: p.z }, radius: r };
  }

  /** Daño que causaría ahora mismo al jefe. */
  damage(factor = 1) {
    return propDamage(this.state, this.mass, factor);
  }

  /**
   * Atenúa el mueble hacia `target` (1 = opaco). La primera vez clona sus
   * materiales: los contornos y otros muebles comparten materiales.
   */
  fadeTo(target, dt) {
    if (this.opacity === target) return;
    this.opacity += (target - this.opacity) * Math.min(1, dt * 10);
    if (Math.abs(this.opacity - target) < 0.01) this.opacity = target;
    if (!this.ownMaterials) {
      this.ownMaterials = true;
      this.group.traverse((o) => {
        if (o.isMesh) o.material = o.material.clone();
      });
    }
    const solid = this.opacity >= 1;
    this.group.traverse((o) => {
      if (!o.isMesh) return;
      o.material.transparent = !solid;
      o.material.opacity = this.opacity;
      o.material.depthWrite = solid;
    });
  }

  pickUp() {
    this.state = 'carried';
    this.body.velocity.x = this.body.velocity.y = this.body.velocity.z = 0;
  }

  /** Mientras se carga, el mueble sigue la posición indicada. */
  carryTo(x, y, z) {
    Object.assign(this.body.position, { x, y, z });
  }

  throw(velocity, thrower) {
    this.state = 'thrown';
    this.thrownBy = thrower;
    this.flightTime = 0;
    Object.assign(this.body.velocity, velocity);
    this.spin.set(Math.random() * 8 - 4, Math.random() * 4 - 2, Math.random() * 8 - 4);
  }

  /** Suelta el mueble sin lanzarlo. */
  drop() {
    this.state = 'resting';
    this.grabCooldown = GRAB_COOLDOWN;
  }

  /** Registra un impacto contra el jefe: rebota y queda en reposo. */
  registerHit() {
    this.hitsLeft -= 1;
    const v = this.body.velocity;
    v.x *= -0.25;
    v.z *= -0.25;
    v.y = 4;
    this.drop();
  }

  update(dt, colliders) {
    this.grabCooldown = Math.max(0, this.grabCooldown - dt);
    if (this.state === 'carried') {
      this.sync();
      return;
    }
    this.body.step(dt, colliders);
    if (this.state === 'thrown') {
      this.flightTime += dt;
      this.group.rotation.x += this.spin.x * dt;
      this.group.rotation.y += this.spin.y * dt;
      this.group.rotation.z += this.spin.z * dt;
      // Un cuerpo recién lanzado puede rozar el suelo en el primer instante.
      if (this.flightTime > 0.12 && this.body.collided) this.drop();
    } else {
      // Al reposar, el mueble se endereza poco a poco.
      const k = Math.exp(-8 * dt);
      this.group.rotation.x *= k;
      this.group.rotation.z *= k;
      if (this.state === 'resting' && this.grabCooldown <= 0) this.state = 'idle';
    }
    this.sync();
  }

  sync() {
    const p = this.body.position;
    this.group.position.set(p.x, p.y, p.z);
  }
}
