import { createAABB } from '../../physics/Collision.js';

/** Tolerancia en profundidad: un golpe alcanza a quien está en un carril cercano. */
const ATTACK_HALF_DEPTH = 0.8;

/** Caja de daño de un ataque frente a `pos` (facing = ±1). Las patadas bajas van a ras de piso. */
export function attackBox(pos, facing, { reach, low }) {
  const half = reach / 2;
  return createAABB(
    pos.x + facing * (0.2 + half),
    pos.y + (low ? 0.5 : 1.2),
    pos.z,
    half,
    low ? 0.5 : 0.7,
    ATTACK_HALF_DEPTH
  );
}

/** Caja de impacto del cuerpo (pies en pos). */
export function bodyBox(pos, { halfW, halfD, height }) {
  return createAABB(pos.x, pos.y + height / 2, pos.z, halfW, height / 2, halfD);
}
