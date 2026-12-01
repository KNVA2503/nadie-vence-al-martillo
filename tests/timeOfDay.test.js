import { describe, it, expect } from 'vitest';
import { approachTime, sampleTimeOfDay, sunDirection, timeForProgress } from '../src/core/TimeOfDay.js';
import { assemblyState, flightProgress } from '../src/scenes/act2/assemblyTimeline.js';
import { easeInOutCubic } from '../src/fx/Easing.js';
import { typewriter } from '../src/ui/Dialogue.js';

describe('Hora del día ligada al progreso', () => {
  it('antes de conseguir partes sigue la tarde y al armar es de noche', () => {
    expect(timeForProgress(0, 0)).toBe(0);
    expect(timeForProgress(2, 0)).toBe(0);
    expect(timeForProgress(4, 4)).toBe(1);
    expect(timeForProgress(5, 4)).toBe(1);
  });

  it('cada parte acerca la noche', () => {
    const times = [0, 1, 2, 3, 4].map((parts) => timeForProgress(3, parts));
    for (let i = 1; i < times.length; i++) expect(times[i]).toBeGreaterThan(times[i - 1]);
    expect(times[0]).toBe(0);
    expect(times[4]).toBe(1);
  });

  it('el sol baja de la tarde al atardecer', () => {
    const noon = sampleTimeOfDay(0);
    const sunset = sampleTimeOfDay(0.5);
    expect(noon.sunDirection.y).toBeGreaterThan(sunset.sunDirection.y);
    expect(sunset.sunColor[0]).toBeGreaterThan(sunset.sunColor[2]);
  });

  it('de noche hay estrellas, el cielo es oscuro y azul, y sigue habiendo luz suficiente', () => {
    const night = sampleTimeOfDay(1);
    expect(night.stars).toBe(1);
    expect(night.skyTop[2]).toBeGreaterThan(night.skyTop[0]);
    expect(night.skyTop[1]).toBeLessThan(0.2);
    expect(night.hemiIntensity + night.sunIntensity).toBeGreaterThan(2);
  });

  it('la dirección del sol es unitaria y se recorta la hora fuera de 0..1', () => {
    for (const t of [0, 0.2, 0.5, 0.78, 1]) {
      const d = sampleTimeOfDay(t).sunDirection;
      expect(Math.hypot(d.x, d.y, d.z)).toBeCloseTo(1, 5);
    }
    expect(sampleTimeOfDay(-3).stars).toBe(sampleTimeOfDay(0).stars);
    expect(sampleTimeOfDay(7).stars).toBe(sampleTimeOfDay(1).stars);
    expect(sunDirection(Math.PI / 2, 0).y).toBeCloseTo(1, 5);
  });

  it('la interpolación es continua entre fotogramas clave', () => {
    let prev = sampleTimeOfDay(0);
    for (let t = 0.01; t <= 1; t += 0.01) {
      const cur = sampleTimeOfDay(t);
      expect(Math.abs(cur.sunIntensity - prev.sunIntensity)).toBeLessThan(0.1);
      expect(Math.abs(cur.hemiIntensity - prev.hemiIntensity)).toBeLessThan(0.1);
      prev = cur;
    }
  });

  it('la hora se acerca al objetivo sin pasarse', () => {
    expect(approachTime(0, 1, 0.1, 1)).toBeCloseTo(0.1);
    expect(approachTime(0.95, 1, 0.1, 1)).toBe(1);
    expect(approachTime(1, 0.5, 0.1, 1)).toBeCloseTo(0.9);
  });
});

describe('Secuencia de armado', () => {
  it('las partes vuelan una tras otra y todas aterrizan antes de que encienda la pantalla', () => {
    expect(flightProgress(0, 0)).toBe(0);
    expect(flightProgress(1.0, 0)).toBeGreaterThan(flightProgress(1.0, 1));
    const s = assemblyState(3.8);
    expect(s.flights.every((f) => f === 1)).toBe(true);
    expect(s.screenOn).toBe(false);
  });

  it('el blanco y negro entra después de encender la pantalla y la cámara termina el zoom', () => {
    expect(assemblyState(2).blackWhite).toBe(0);
    const on = assemblyState(4.5);
    expect(on.screenOn).toBe(true);
    expect(on.blackWhite).toBeGreaterThan(0);
    const end = assemblyState(8);
    expect(end.blackWhite).toBe(1);
    expect(end.zoom).toBe(1);
    expect(end.done).toBe(true);
    expect(assemblyState(1).done).toBe(false);
  });

  it('el suavizado va de 0 a 1', () => {
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(1)).toBe(1);
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5);
  });
});

describe('Máquina de escribir', () => {
  it('muestra más letras con el tiempo y nunca pasa del texto', () => {
    expect(typewriter('Hola mundo', 0)).toBe('');
    expect(typewriter('Hola mundo', 0.05, 40)).toBe('Ho');
    expect(typewriter('Hola mundo', 100)).toBe('Hola mundo');
  });
});
