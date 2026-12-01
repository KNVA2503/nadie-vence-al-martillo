/**
 * Melodías originales del juego, escritas como patrones de pasos (semicorcheas).
 * Cada compás tiene 16 pasos separados por espacios:
 *   "A3"  nota que suena (la octava va incluida)    "_"  la nota anterior sigue
 *   "."   silencio                                   "k s h"  bombo, caja y hi-hat (canal 'drums')
 * Cada canal repite su lista de compases; los canales con `from` solo suenan
 * cuando la intensidad (setIntensity) llega a ese valor.
 *
 * Canal: { wave: 'square'|'triangle'|'sawtooth'|'drums', gain, gate (fracción de la nota que suena), from?, bars: string[] }
 */

/** Tema del menú: misterioso, en La menor frigio, lento. */
const MENU = {
  bpm: 92,
  channels: [
    { wave: 'triangle', gain: 0.5, gate: 1, bars: [
      'A2 _ _ _ _ _ _ _ A2 _ _ _ E3 _ _ _',
      'A2 _ _ _ _ _ _ _ Bb2 _ _ _ _ _ _ _',
      'F2 _ _ _ _ _ _ _ F2 _ _ _ C3 _ _ _',
      'E2 _ _ _ _ _ _ _ E2 _ _ _ B2 _ _ _',
    ] },
    { wave: 'square', gain: 0.07, gate: 0.45, bars: [
      'A4 . C5 . E5 . C5 . A4 . C5 . E5 . C5 .',
      'Bb4 . D5 . F5 . D5 . Bb4 . D5 . F5 . D5 .',
      'F4 . A4 . C5 . A4 . F4 . A4 . C5 . A4 .',
      'E4 . G#4 . B4 . G#4 . E4 . G#4 . B4 . G#4 .',
    ] },
    { wave: 'square', gain: 0.11, gate: 0.9, bars: [
      '. . . . . . . . E5 _ _ _ D5 _ C5 _',
      'Bb4 _ _ _ _ _ _ _ . . . . . . . .',
      '. . . . A5 _ _ _ G5 _ F5 _ E5 _ _ _',
      'E5 _ _ _ _ _ _ _ G#5 _ _ _ . . . .',
    ] },
    { wave: 'drums', gain: 0.5, bars: [
      'k . . . . . . . . . . . h . . h',
      '. . . . . . h . k . . . . . . .',
    ] },
  ],
};

/** Bucle del arcade (Acto 1): rápido y enérgico, estilo 8 bits. */
const ARCADE = {
  bpm: 156,
  channels: [
    { wave: 'square', gain: 0.12, gate: 0.6, bars: [
      'E2 . E2 . E2 . E3 . E2 . E2 . E2 . G2 .',
      'C2 . C2 . C2 . C3 . C2 . C2 . C2 . E2 .',
      'D2 . D2 . D2 . D3 . D2 . D2 . D2 . F#2 .',
      'B1 . B1 . B1 . B2 . B1 . B1 . B2 . A2 .',
    ] },
    { wave: 'square', gain: 0.09, gate: 0.75, bars: [
      'E5 . G5 . B5 _ A5 G5 . E5 . G5 _ _ _ .',
      'G5 . E5 . C5 _ E5 G5 . A5 _ G5 _ _ _ .',
      'F#5 . A5 . D6 _ C#6 A5 . F#5 . A5 _ _ _ .',
      'D#5 . F#5 . B5 _ A5 F#5 _ _ B4 _ _ _ _ .',
    ] },
    { wave: 'drums', gain: 0.55, bars: [
      'k . h . s . h . k . h k s . h h',
      'k . h . s . h . k k h . s . s s',
    ] },
  ],
};

/** Bucle del parque (Acto 2): tranquilo, en Do mayor. */
const PARK = {
  bpm: 84,
  channels: [
    { wave: 'triangle', gain: 0.45, gate: 1, bars: [
      'C3 _ _ _ _ _ G2 _ C3 _ _ _ _ _ _ _',
      'A2 _ _ _ _ _ E3 _ A2 _ _ _ _ _ _ _',
      'F2 _ _ _ _ _ C3 _ F2 _ _ _ _ _ _ _',
      'G2 _ _ _ _ _ D3 _ G2 _ _ _ B2 _ _ _',
    ] },
    { wave: 'square', gain: 0.045, gate: 0.4, bars: [
      'E4 . G4 . C5 . G4 . E4 . G4 . C5 . G4 .',
      'E4 . A4 . C5 . A4 . E4 . A4 . C5 . A4 .',
      'F4 . A4 . C5 . A4 . F4 . A4 . C5 . A4 .',
      'D4 . G4 . B4 . G4 . D4 . G4 . B4 . G4 .',
    ] },
    { wave: 'triangle', gain: 0.32, gate: 0.95, bars: [
      'E5 _ _ _ G5 _ E5 _ D5 _ _ _ . . . .',
      'C5 _ _ _ E5 _ A5 _ G5 _ _ _ . . . .',
      'A5 _ _ _ G5 _ F5 _ E5 _ C5 _ _ _ . .',
      'D5 _ _ _ F5 _ G5 _ B5 _ _ _ _ _ . .',
    ] },
    { wave: 'drums', gain: 0.3, bars: [
      'k . . . . . h . . . . . h . . .',
      'k . . . . . h . . . k . h . . h',
    ] },
  ],
};

/**
 * Bucle del jefe (Acto 3): intenso, en Re menor. Con la intensidad sube el
 * tempo y entran más canales (estocadas a 0.5, arpegio rápido a 1).
 */
const BOSS = {
  bpm: 150,
  tempoBoost: 0.3,
  channels: [
    { wave: 'sawtooth', gain: 0.1, gate: 0.55, bars: [
      'D2 D2 D3 D2 D2 D3 D2 D2 D2 D2 D3 D2 F2 F2 G2 A2',
      'Bb1 Bb1 Bb2 Bb1 Bb1 Bb2 Bb1 Bb1 Bb1 Bb1 Bb2 Bb1 D2 D2 F2 G2',
      'C2 C2 C3 C2 C2 C3 C2 C2 C2 C2 C3 C2 E2 E2 G2 Bb2',
      'A1 A1 A2 A1 A1 A2 A1 A1 A1 A1 A2 A1 C#2 C#2 E2 G2',
    ] },
    { wave: 'drums', gain: 0.65, bars: [
      'k . h . s . h k k . h . s . h h',
      'k . h k s . h . k . h . s . s s',
    ] },
    { wave: 'square', gain: 0.1, gate: 0.8, from: 0.5, bars: [
      'D5 _ _ D5 F5 _ A5 _ G5 _ F5 _ E5 _ D5 _',
      'D5 _ _ D5 F5 _ Bb5 _ A5 _ F5 _ D5 _ _ _',
      'E5 _ _ E5 G5 _ C6 _ Bb5 _ G5 _ E5 _ G5 _',
      'E5 _ _ E5 A5 _ C#6 _ E6 _ D6 _ C#6 _ A5 _',
    ] },
    { wave: 'square', gain: 0.06, gate: 0.4, from: 1, bars: [
      'A4 D5 F5 D5 A4 D5 F5 D5 A4 D5 F5 D5 A4 D5 F5 D5',
      'Bb4 D5 F5 D5 Bb4 D5 F5 D5 Bb4 D5 F5 D5 Bb4 D5 F5 D5',
      'G4 C5 E5 C5 G4 C5 E5 C5 G4 C5 E5 C5 G4 C5 E5 C5',
      'A4 C#5 E5 C#5 A4 C#5 E5 C#5 A4 C#5 E5 C#5 A4 C#5 E5 C#5',
    ] },
  ],
};

export const TRACKS = { menu: MENU, arcade: ARCADE, park: PARK, boss: BOSS };
