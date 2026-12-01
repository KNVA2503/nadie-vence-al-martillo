/** Funciones de suavizado (t en 0..1). Puras. */

export const clamp01 = (t) => Math.min(1, Math.max(0, t));

export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
