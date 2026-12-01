/**
 * Reglas puras de los muebles lanzables (sin Three.js).
 */

/** Daño base por impacto: 8 + 9 por unidad de masa. */
export const BASE_DAMAGE = 8;
export const DAMAGE_PER_MASS = 9;
/** Segundos tras aterrizar antes de poder volver a agarrar el mueble. */
export const GRAB_COOLDOWN = 0.6;

/**
 * Daño que un mueble causa al jefe. Solo un mueble en estado 'thrown'
 * (lanzado) hace daño; cualquier otro estado devuelve 0.
 * @param {string} state idle | carried | thrown | resting
 * @param {number} mass Masa del mueble.
 * @param {number} [factor] Multiplicador (los amigos hacen menos daño).
 */
export function propDamage(state, mass, factor = 1) {
  if (state !== 'thrown') return 0;
  return Math.round((BASE_DAMAGE + DAMAGE_PER_MASS * mass) * factor);
}

/** Un mueble se puede agarrar si está quieto y ya pasó el enfriamiento. */
export function canGrab(state, cooldown) {
  return state === 'idle' && cooldown <= 0;
}
