/**
 * Hora del día del Acto 2 (lógica pura). Un solo valor `t` en 0..1 (tarde →
 * atardecer → noche) determina el sol, la luz ambiente, la niebla y el cielo.
 * Los colores son sRGB en 0..1; la escena los convierte a Three.js.
 */

const DEG = Math.PI / 180;

/** Fotogramas clave del día. `sun` es el sol y, de noche, la luna (misma luz). */
const KEYS = [
  { t: 0, elevation: 48, azimuth: 140, sun: [1, 0.93, 0.78], sunIntensity: 2.4, hemiSky: [0.62, 0.78, 1], hemiGround: [0.45, 0.38, 0.28], hemiIntensity: 1.15, fog: [0.72, 0.84, 0.96], skyTop: [0.25, 0.52, 0.92], skyHorizon: [0.78, 0.88, 0.98], stars: 0 },
  { t: 0.5, elevation: 8, azimuth: 230, sun: [1, 0.55, 0.24], sunIntensity: 2.2, hemiSky: [0.95, 0.62, 0.55], hemiGround: [0.35, 0.22, 0.22], hemiIntensity: 1.0, fog: [0.95, 0.6, 0.42], skyTop: [0.32, 0.28, 0.55], skyHorizon: [1, 0.55, 0.3], stars: 0.1 },
  { t: 0.78, elevation: 12, azimuth: 255, sun: [0.7, 0.4, 0.6], sunIntensity: 1.5, hemiSky: [0.5, 0.4, 0.65], hemiGround: [0.2, 0.16, 0.26], hemiIntensity: 0.95, fog: [0.35, 0.25, 0.42], skyTop: [0.1, 0.1, 0.28], skyHorizon: [0.55, 0.32, 0.45], stars: 0.6 },
  { t: 1, elevation: 34, azimuth: 300, sun: [0.55, 0.66, 1], sunIntensity: 1.9, hemiSky: [0.5, 0.6, 0.95], hemiGround: [0.2, 0.2, 0.34], hemiIntensity: 1.45, fog: [0.1, 0.13, 0.26], skyTop: [0.02, 0.04, 0.14], skyHorizon: [0.08, 0.12, 0.28], stars: 1 },
];

/** Hora objetivo según las partes recogidas (0 = tarde, 1 = noche). */
const TIME_BY_PARTS = [0, 0.3, 0.55, 0.8, 1];

const mix = (a, b, k) => a + (b - a) * k;
const mixColor = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

/** Hora del día que corresponde al progreso: antes del paso 3 sigue la tarde. */
export function timeForProgress(step, parts) {
  if (step < 3) return 0;
  if (step >= 4) return 1;
  return TIME_BY_PARTS[Math.min(parts, TIME_BY_PARTS.length - 1)];
}

/** Dirección unitaria hacia el sol desde el origen (elevación y azimut en radianes). */
export function sunDirection(elevation, azimuth) {
  const c = Math.cos(elevation);
  return { x: c * Math.sin(azimuth), y: Math.sin(elevation), z: c * Math.cos(azimuth) };
}

/** Todos los parámetros de luz y cielo para la hora `t` (0..1, se recorta). */
export function sampleTimeOfDay(t) {
  const time = Math.min(1, Math.max(0, t));
  let i = 0;
  while (i < KEYS.length - 2 && time > KEYS[i + 1].t) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const u = Math.min(1, Math.max(0, (time - a.t) / (b.t - a.t)));
  const k = u * u * (3 - 2 * u);
  return {
    sunDirection: sunDirection(mix(a.elevation, b.elevation, k) * DEG, mix(a.azimuth, b.azimuth, k) * DEG),
    sunColor: mixColor(a.sun, b.sun, k),
    sunIntensity: mix(a.sunIntensity, b.sunIntensity, k),
    hemiSky: mixColor(a.hemiSky, b.hemiSky, k),
    hemiGround: mixColor(a.hemiGround, b.hemiGround, k),
    hemiIntensity: mix(a.hemiIntensity, b.hemiIntensity, k),
    fog: mixColor(a.fog, b.fog, k),
    skyTop: mixColor(a.skyTop, b.skyTop, k),
    skyHorizon: mixColor(a.skyHorizon, b.skyHorizon, k),
    stars: mix(a.stars, b.stars, k),
  };
}

/** Acerca `current` a `target` a velocidad máxima `rate` (unidades/s). */
export function approachTime(current, target, rate, dt) {
  const step = rate * dt;
  if (Math.abs(target - current) <= step) return target;
  return current + Math.sign(target - current) * step;
}
