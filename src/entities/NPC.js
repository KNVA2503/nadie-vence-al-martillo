import { createAABB } from '../physics/Collision.js';
import { CharacterAnimator } from './CharacterAnimator.js';

/** Distancia a la que el personaje voltea a ver al jugador. */
const NOTICE_DISTANCE = 8;
/** Distancia a la que aparece "E: hablar". */
export const TALK_DISTANCE = 3.4;

/** Giro más corto de `from` a `to` (radianes). */
const angleDelta = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/**
 * Personaje no jugable: respira y parpadea, voltea hacia el jugador cuando
 * está cerca, gesticula mientras platica y tiene una colisión fija para que
 * no se le pueda atravesar.
 */
export class NPC {
  /**
   * @param {string} id Clave del personaje (ver data/dialogues.js).
   * @param {{group: THREE.Group, rig: THREE.Group, parts: object, hovers?: boolean}} model
   * @param {{x:number,z:number,facing:number}} spot
   */
  constructor(id, model, spot) {
    this.id = id;
    this.group = model.group;
    this.animator = new CharacterAnimator(model);
    /** La escena lo activa mientras el diálogo con este personaje está abierto. */
    this.talking = false;
    this.home = spot.facing;
    this.facing = spot.facing;
    this.position = { x: spot.x, z: spot.z };
    this.group.position.set(spot.x, 0, spot.z);
    this.group.rotation.y = this.facing;
    this.collider = createAABB(spot.x, 0.9, spot.z, 0.5, 0.9, 0.5);
  }

  distanceTo(point) {
    return Math.hypot(point.x - this.position.x, point.z - this.position.z);
  }

  /** ¿Está el jugador lo bastante cerca para hablar? */
  canTalk(playerPosition) {
    return this.distanceTo(playerPosition) < TALK_DISTANCE;
  }

  update(dt, playerPosition) {
    const near = this.distanceTo(playerPosition) < NOTICE_DISTANCE;
    const target = near
      ? Math.atan2(playerPosition.x - this.position.x, playerPosition.z - this.position.z)
      : this.home;
    this.facing += angleDelta(this.facing, target) * (1 - Math.exp(-6 * dt));
    this.group.rotation.y = this.facing;

    this.animator.update(dt, { talking: this.talking, greeting: !this.talking && this.canTalk(playerPosition) });
  }
}
