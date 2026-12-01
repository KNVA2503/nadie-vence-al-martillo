/** Semitonos desde C de cada letra de nota. */
const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/**
 * Frecuencia (Hz) de una nota escrita como "A4", "C#3" o "Bb2" (A4 = 440 Hz).
 * Devuelve 0 si el texto no es una nota (silencio).
 */
export function noteFreq(name) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) return 0;
  const accidental = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
  const midi = 12 * (Number(m[3]) + 1) + SEMITONES[m[1]] + accidental;
  return 440 * 2 ** ((midi - 69) / 12);
}
