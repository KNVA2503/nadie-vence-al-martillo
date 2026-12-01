import { clamp01 } from '../../fx/Easing.js';

/** Tiempos (segundos) del armado de la tele; las partes vuelan una tras otra. */
export const TIMELINE = {
  firstFlight: 0.5,
  stagger: 0.6,
  flightTime: 1.5,
  screenOn: 3.9,
  blackWhiteTime: 1.2,
  zoomStart: 3.4,
  zoomEnd: 6.4,
};

/** Progreso (0..1) del vuelo de la parte `index` en el instante `t`. */
export function flightProgress(t, index) {
  return clamp01((t - TIMELINE.firstFlight - index * TIMELINE.stagger) / TIMELINE.flightTime);
}

/**
 * Estado de la secuencia de armado en el instante `t` (lógica pura).
 * @param {number} t Segundos desde que se interactuó con la tele.
 * @param {number} partCount Partes que vuelan.
 */
export function assemblyState(t, partCount = 4) {
  const flights = Array.from({ length: partCount }, (_, i) => flightProgress(t, i));
  return {
    flights,
    screenOn: t >= TIMELINE.screenOn,
    blackWhite: clamp01((t - TIMELINE.screenOn) / TIMELINE.blackWhiteTime),
    zoom: clamp01((t - TIMELINE.zoomStart) / (TIMELINE.zoomEnd - TIMELINE.zoomStart)),
    done: t >= TIMELINE.zoomEnd,
  };
}
