/**
 * Geometría de carriles del beat 'em up (lógica pura, sin Three.js).
 * El mundo avanza en X; Z es la profundidad del carril.
 */

export const LANE = { zMin: -2, zMax: 2 };
/** Mitad del ancho visible de la cámara ortográfica. */
export const HALF_VIEW = 8;
const EDGE_MARGIN = 0.6;
/** Desplazarse en profundidad es más lento que a lo ancho. */
const DEPTH_FACTOR = 0.7;

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * Límites en X del jugador. Con la arena bloqueada solo cabe una pantalla;
 * libre, no puede salirse por la izquierda de la cámara ni de la sección.
 */
export function playerLimits(section, locked, cleared, camX) {
  if (locked) {
    return { min: section.arenaX - HALF_VIEW + EDGE_MARGIN, max: section.arenaX + HALF_VIEW - EDGE_MARGIN };
  }
  return {
    min: Math.max(section.xStart, camX - HALF_VIEW + EDGE_MARGIN),
    max: cleared ? section.xEnd + 2 : section.arenaX,
  };
}

/** Rango en que puede centrarse la cámara. Bloqueada, queda fija en la arena. */
export function cameraLimits(section, locked, cleared) {
  if (locked) return { min: section.arenaX, max: section.arenaX };
  return { min: section.xStart + HALF_VIEW, max: cleared ? section.xEnd + HALF_VIEW : section.arenaX };
}

/** Un paso de la cámara hacia el objetivo (suavizado exponencial) respetando límites. */
export function followCamera(camX, targetX, limits, dt) {
  const goal = clamp(targetX, limits.min, limits.max);
  return camX + (goal - camX) * Math.min(1, dt * 5);
}

/** Mueve `pos` (x, z) según `dir` (-1..1 por eje) y la recorta a los carriles. */
export function stepLane(pos, dir, speed, dt, limits) {
  pos.x = clamp(pos.x + dir.x * speed * dt, limits.min, limits.max);
  pos.z = clamp(pos.z + dir.z * speed * DEPTH_FACTOR * dt, LANE.zMin, LANE.zMax);
}
