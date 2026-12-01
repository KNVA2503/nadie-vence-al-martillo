import * as THREE from 'three';
import { capsuleVsAabb, createAABB } from '../../physics/Collision.js';
import { pushCrate, pushDirection } from '../../entities/PushRules.js';
import { toonMesh } from '../../render/ToonMaterials.js';
import { LAYOUT } from './layout.js';
import { crateTexture } from './Landmarks.js';

/** Velocidad de empuje (m/s): más lenta que caminar, para que se sienta pesada. */
const PUSH_SPEED = 2.4;
/** Holgura al detectar el contacto: la colisión normal deja al jugador justo pegado a la caja. */
const CONTACT_SKIN = 0.08;
/** Zona del lago donde la caja puede estar: nunca se pierde en una esquina inalcanzable. */
const BOUNDS = { minX: -42, maxX: -20, minZ: -33, maxZ: -12 };

/**
 * Caja que se empuja caminando contra ella (sobre el suelo, por ejes) hasta
 * la roca; desde su tapa se salta al saliente de la perilla. Su AABB está en
 * la lista de colisiones y se mueve en el lugar.
 */
export class PushCrate {
  constructor() {
    const { x, z, size } = LAYOUT.crate;
    this.size = size;
    this.box = createAABB(x, size / 2, z, size / 2, size / 2, size / 2);
    this.mesh = toonMesh(new THREE.BoxGeometry(size, size, size), 0xffffff, { outline: 0.03 });
    this.mesh.material.map = crateTexture();
    this.mesh.position.set(x, size / 2, z);
  }

  /**
   * Empuja la caja si el jugador camina contra ella.
   * @returns {boolean} true si se movió en este cuadro.
   */
  update(dt, player, wish, obstacles) {
    const capsule = player.body.capsule;
    const contact = capsuleVsAabb({ ...capsule, radius: capsule.radius + CONTACT_SKIN }, this.box);
    if (!contact || player.position.y > this.size - 0.3) return false;
    const dir = pushDirection(contact, wish);
    if (!dir) return false;
    const moved = pushCrate(this.box, dir, PUSH_SPEED * dt, obstacles, BOUNDS);
    this.mesh.position.set((this.box.min.x + this.box.max.x) / 2, this.size / 2, (this.box.min.z + this.box.max.z) / 2);
    return moved > 0;
  }
}
