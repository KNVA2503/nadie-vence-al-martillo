/**
 * Plano del parque (metros). x crece al este, z al sur (hacia la calle).
 * La casa es la sala de Room.js, centrada en el origen: x ±11, z ±8, 8 de alto.
 */

export const PARK_HALF = 60;

export const LAYOUT = {
  spawn: { x: 0, z: 2 },
  rigby: { x: -2.5, z: 3.5 },
  road: { z0: 41, z1: 47 },
  fountain: { x: -24, z: 20, half: 3.3 },
  shed: { x: -42, z: -18, w: 8, d: 7, h: 3.2 },
  trailer: { x: 38, z: -22, w: 10, d: 3.4 },
  lake: { x: -8, z: -42, a: 14, b: 9 },
  dock: { x: -8, halfWidth: 1.2, zStart: -32.4, length: 8.4, height: 0.5 },
  rock: { x: -30, z: -34, w: 5, d: 4, h: 2.9 },
  crate: { x: -30, z: -24, size: 1.4 },
  store: { x: 0, z: 54, w: 14, d: 8, h: 3.4 },
  /** Dónde está cada personaje (ver también `facing`: hacia dónde miran en reposo). */
  npcs: {
    skips: { x: -35, z: -18, facing: Math.PI / 2 },
    papaleta: { x: -24, z: 26.5, facing: Math.PI },
    musculoso: { x: 35, z: -17, facing: Math.PI },
    fantasmin: { x: 40.5, z: -16.5, facing: Math.PI },
    benson: { x: 6, z: 14, facing: Math.PI },
    jimmy: { x: 0, z: 56, facing: Math.PI },
  },
  /** Partes de la tele (y = altura a la que flotan). El adaptador aparece junto a Fantasmín. */
  parts: {
    antenna: { x: 3, y: 9.3, z: -2 },
    bulb: { x: -44.2, y: 1.5, z: -19 },
    adapter: { x: 38.5, y: 1.0, z: -14.8 },
    knob: { x: -30.2, y: 3.6, z: -32.8 },
  },
  tv: { x: 0, z: -6 },
};

/** Escalera de cajas hacia el techo de la casa: cada peldaño sube 1.4 m (el salto llega a ~1.8). */
export const ROOF_STEPS = [
  { x0: 19, x1: 21, top: 1.4 },
  { x0: 17, x1: 19, top: 2.8 },
  { x0: 15, x1: 17, top: 4.2 },
  { x0: 13, x1: 15, top: 5.6 },
  { x0: 11, x1: 13, top: 7.0 },
];
export const ROOF_STEPS_Z = { z0: -1.5, z1: 1.5 };
