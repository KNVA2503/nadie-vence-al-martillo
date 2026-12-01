import { createAABB } from '../../physics/Collision.js';
import { PROP } from './params.js';
import { buildProp } from './ArcadeModels.js';

const HELD_HEIGHT = 2.1;

/**
 * Muebles lanzables de la azotea: se agarran con E, se lanzan en la dirección
 * a la que mira el jugador, hacen daño al pegar y reaparecen donde estaban.
 * Estados: idle → carried → flying → gone → (respawn) idle.
 */
export class ArcadeProps {
  /** @param {THREE.Scene} scene */
  constructor(scene) {
    this.scene = scene;
    this.items = [];
  }

  /** Reemplaza los muebles por los de la sección ([tipo, dx, z] relativos a la arena). */
  setup(section) {
    this.clear();
    for (const [kind, dx, z] of section.props) {
      const model = buildProp(kind);
      this.scene.add(model);
      const item = { kind, home: { x: section.arenaX + dx, z }, pos: { x: 0, y: 0, z: 0 }, state: 'idle', vx: 0, life: 0, respawn: 0, model };
      this.reset(item);
      this.items.push(item);
    }
  }

  clear() {
    for (const item of this.items) this.scene.remove(item.model);
    this.items = [];
  }

  reset(item) {
    item.pos.x = item.home.x;
    item.pos.y = 0;
    item.pos.z = item.home.z;
    item.state = 'idle';
    item.model.visible = true;
    item.model.rotation.set(0, 0, 0);
    this.place(item);
  }

  place(item) {
    item.model.position.set(item.pos.x, item.pos.y, item.pos.z);
  }

  /** Mueble libre más cercano a `pos` dentro del alcance, o null. */
  nearest(pos) {
    let best = null;
    let bestD = PROP.grabReach;
    for (const item of this.items) {
      if (item.state !== 'idle') continue;
      const d = Math.hypot(item.pos.x - pos.x, item.pos.z - pos.z);
      if (d < bestD) {
        best = item;
        bestD = d;
      }
    }
    return best;
  }

  pickUp(item) {
    item.state = 'carried';
  }

  /** Lo lanza desde la mano de `hero` en su dirección. */
  throwFrom(item, hero) {
    item.state = 'flying';
    item.vx = hero.facing * PROP.throwSpeed;
    item.life = PROP.flightTime;
    item.pos.x = hero.pos.x + hero.facing * 0.8;
    item.pos.y = hero.pos.y + 1;
    item.pos.z = hero.pos.z;
  }

  /** El mueble se rompe: desaparece y reaparece en su lugar tras unos segundos. */
  breakItem(item) {
    item.state = 'gone';
    item.respawn = PROP.respawn;
    item.model.visible = false;
  }

  /** Cajas de los muebles en vuelo: [{ item, box }]. */
  flying() {
    return this.items
      .filter((i) => i.state === 'flying')
      .map((item) => ({ item, box: createAABB(item.pos.x, item.pos.y + 0.5, item.pos.z, 0.5, 0.5, 0.6) }));
  }

  update(dt, carrier) {
    for (const item of this.items) {
      switch (item.state) {
        case 'carried':
          item.pos.x = carrier.pos.x;
          item.pos.y = carrier.pos.y + HELD_HEIGHT;
          item.pos.z = carrier.pos.z;
          this.place(item);
          break;
        case 'flying':
          item.pos.x += item.vx * dt;
          item.model.rotation.z -= Math.sign(item.vx) * 14 * dt;
          item.life -= dt;
          if (item.life <= 0) this.breakItem(item);
          this.place(item);
          break;
        case 'gone':
          item.respawn -= dt;
          if (item.respawn <= 0) this.reset(item);
          break;
      }
    }
  }
}
