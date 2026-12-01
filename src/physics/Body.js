import { capsuleVsAabb, verticalCapsule } from './Collision.js';

/**
 * Cuerpo físico simple (sin Three.js): una cápsula vertical con gravedad,
 * integración balística y resolución contra el suelo (y = 0) y cajas estáticas.
 * `position` son los pies del cuerpo.
 */
export class Body {
  /**
   * @param {object} o
   * @param {number} o.radius Radio de la cápsula.
   * @param {number} o.height Altura total.
   * @param {number} [o.gravity] Aceleración vertical (negativa).
   * @param {number} [o.bounce] Coeficiente de rebote (0 = no rebota).
   * @param {number} [o.friction] Frenado horizontal en el suelo (1/s).
   */
  constructor({ x = 0, y = 0, z = 0, radius, height, gravity = -22, bounce = 0, friction = 0 }) {
    this.position = { x, y, z };
    this.velocity = { x: 0, y: 0, z: 0 };
    this.radius = radius;
    this.height = height;
    this.gravity = gravity;
    this.bounce = bounce;
    this.friction = friction;
    this.onGround = false;
    /** true si en el último paso tocó el suelo o una caja. */
    this.collided = false;
  }

  /** Cápsula de colisión en la posición actual. */
  get capsule() {
    const p = this.position;
    return verticalCapsule(p.x, p.y, p.z, this.radius, this.height);
  }

  /** Avanza dt segundos: integración balística y resolución de colisiones. */
  step(dt, boxes = []) {
    const p = this.position;
    const v = this.velocity;
    // Posición exacta bajo aceleración constante: p += v·dt + ½·g·dt²
    p.x += v.x * dt;
    p.y += v.y * dt + 0.5 * this.gravity * dt * dt;
    p.z += v.z * dt;
    v.y += this.gravity * dt;

    this.onGround = false;
    this.collided = false;
    if (p.y <= 0) this.landOnFloor();
    for (let pass = 0; pass < 2; pass++) {
      for (const box of boxes) this.resolveBox(box);
    }
    if (this.onGround && this.friction > 0) {
      const k = Math.max(0, 1 - this.friction * dt);
      v.x *= k;
      v.z *= k;
    }
  }

  landOnFloor() {
    const v = this.velocity;
    this.position.y = 0;
    this.onGround = true;
    this.collided = true;
    v.y = v.y < -2 ? -v.y * this.bounce : 0;
  }

  resolveBox(box) {
    const c = capsuleVsAabb(this.capsule, box);
    if (!c) return;
    const p = this.position;
    const v = this.velocity;
    p.x += c.nx * c.depth;
    p.y += c.ny * c.depth;
    p.z += c.nz * c.depth;
    const vn = v.x * c.nx + v.y * c.ny + v.z * c.nz;
    if (vn < 0) {
      const k = (1 + this.bounce) * vn;
      v.x -= c.nx * k;
      v.y -= c.ny * k;
      v.z -= c.nz * k;
    }
    this.collided = true;
    if (c.ny > 0.6) this.onGround = true;
  }
}

/**
 * Velocidad inicial para ir de `from` a `to` a rapidez aproximada `speed`,
 * compensando la gravedad (tiro parabólico con tiempo de vuelo fijo).
 */
export function ballisticVelocity(from, to, speed, gravity = -22) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dz = to.z - from.z;
  const dist = Math.hypot(dx, dy, dz);
  const t = Math.max(0.25, dist / speed);
  return { x: dx / t, y: (dy - 0.5 * gravity * t * t) / t, z: dz / t };
}
