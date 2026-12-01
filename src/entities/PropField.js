import { ThrowableProp } from './ThrowableProp.js';

/** Si quedan menos muebles que esto, caen otros desde el techo. */
const MIN_PROPS = 6;
const RESPAWN_INTERVAL = 2.5;
const KINDS = ['chair', 'chair', 'stool', 'table', 'armchair', 'lamp'];

/**
 * Conjunto de muebles lanzables de la sala. Los actualiza, retira los que se
 * rompen y repone nuevos junto a las paredes para que la pelea no se quede sin
 * munición (evita el softlock).
 */
export class PropField {
  /** @param {THREE.Scene} scene Escena a la que se agregan los modelos. */
  constructor(scene) {
    this.scene = scene;
    this.props = [];
    this.respawnTimer = RESPAWN_INTERVAL;
  }

  add(kind, x, z, y = 0) {
    const prop = new ThrowableProp(kind, x, z, y);
    this.props.push(prop);
    this.scene.add(prop.group);
    return prop;
  }

  /** Muebles lanzados que podrían golpear al jefe. */
  get thrown() {
    return this.props.filter((p) => p.state === 'thrown');
  }

  /**
   * @param {number} dt
   * @param {object[]} colliders AABB estáticas.
   * @param {(prop: ThrowableProp) => void} onBreak Se llama al romperse un mueble.
   * @param {{x:number,z:number}} avoid Posición que no debe ocupar un mueble nuevo (el jugador).
   */
  update(dt, colliders, onBreak, avoid) {
    for (const prop of this.props) prop.update(dt, colliders);

    for (const prop of this.props.filter((p) => p.isBroken)) {
      this.props.splice(this.props.indexOf(prop), 1);
      this.scene.remove(prop.group);
      onBreak(prop);
    }

    this.respawnTimer -= dt;
    if (this.props.length < MIN_PROPS && this.respawnTimer <= 0) {
      this.respawnTimer = RESPAWN_INTERVAL;
      this.spawnNearWall(avoid);
    }
  }

  /** Deja caer un mueble desde el techo en un punto cercano a una pared. */
  spawnNearWall(avoid) {
    const kind = KINDS[Math.floor(Math.random() * KINDS.length)];
    for (let attempt = 0; attempt < 8; attempt++) {
      const alongX = Math.random() < 0.5;
      const side = Math.random() < 0.5 ? -1 : 1;
      const x = alongX ? (Math.random() * 2 - 1) * 7 : side * 8.6;
      const z = alongX ? side * 5.4 : (Math.random() * 2 - 1) * 4.5;
      if (Math.hypot(x - avoid.x, z - avoid.z) > 3) {
        this.add(kind, x, z, 5);
        return;
      }
    }
  }
}
