import { describe, expect, it } from 'vitest';
import { noteFreq } from '../src/core/notes.js';
import { parseChannel } from '../src/core/Music.js';
import { TRACKS } from '../src/data/musicTracks.js';

describe('notas', () => {
  it('A4 vale 440 Hz y una octava arriba el doble', () => {
    expect(noteFreq('A4')).toBeCloseTo(440);
    expect(noteFreq('A5')).toBeCloseTo(880);
  });

  it('entiende sostenidos y bemoles; lo demás es silencio', () => {
    expect(noteFreq('C#4')).toBeCloseTo(noteFreq('Db4'));
    expect(noteFreq('.')).toBe(0);
  });
});

describe('pistas', () => {
  it('todos los canales de todas las pistas tienen compases de 16 pasos', () => {
    for (const track of Object.values(TRACKS)) {
      for (const channel of track.channels) expect(() => parseChannel(channel)).not.toThrow();
    }
  });

  it('las notas ligadas alargan la anterior y el silencio la corta', () => {
    const cells = parseChannel({ bars: ['A3 _ _ . _ B3 . . . . . . . . . .'] });
    expect(cells[0].steps).toBe(3);
    expect(cells[3]).toBeNull();
    expect(cells[5].steps).toBe(1);
  });
});
