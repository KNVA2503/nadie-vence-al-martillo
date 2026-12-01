import { describe, it, expect } from 'vitest';
import { GRADES, mixGrade } from '../src/render/ColorGrade.js';
import { bossFramingAssist } from '../src/entities/bossFraming.js';

describe('Etalonaje de color', () => {
  it('mezcla en los extremos y a la mitad', () => {
    const a = GRADES.parkDay;
    const b = GRADES.parkNight;
    expect(mixGrade(a, b, 0).saturation).toBeCloseTo(a.saturation);
    expect(mixGrade(a, b, 1).gain[2]).toBeCloseTo(b.gain[2]);
    expect(mixGrade(a, b, 0.5).vignette).toBeCloseTo((a.vignette + b.vignette) / 2);
  });

  it('recorta k fuera de 0..1 y reutiliza el objeto de salida', () => {
    const out = mixGrade(GRADES.neutral, GRADES.parkNight, 0);
    const again = mixGrade(GRADES.neutral, GRADES.parkNight, 5, out);
    expect(again).toBe(out);
    expect(out.gain[2]).toBeCloseTo(GRADES.parkNight.gain[2]);
  });
});

describe('Encuadre de la cámara con el jefe', () => {
  const base = {
    pivot: { x: 0, y: 1.8, z: 0 },
    yaw: 0,
    pitch: 0.38,
    distance: 7,
    halfFov: (65 / 2) * (Math.PI / 180),
    margin: 0.15,
  };
  // yaw 0 mira hacia -Z: el jefe está delante cuando z es negativa
  const boss = (z) => ({ x: 0, z, topY: 5.2 });

  /** Elevación (rad) de la cabeza del jefe respecto a la horizontal de la cámara tras aplicar la corrección. */
  function headElevation(z, assist) {
    const pitch = base.pitch - assist;
    const cam = { y: base.pivot.y + Math.sin(pitch) * base.distance, z: base.pivot.z + Math.cos(pitch) * base.distance };
    return Math.atan2(5.2 - cam.y, cam.z - z);
  }

  it('no corrige si el jefe queda a la espalda de la cámara', () => {
    expect(bossFramingAssist({ ...base, focus: boss(8) })).toBe(0);
  });

  it('sube la mirada cuando la cabeza del jefe quedaría cortada', () => {
    const assist = bossFramingAssist({ ...base, focus: boss(-4) });
    expect(assist).toBeGreaterThan(0.05);
    // Sin corrección la cabeza se sale del cuadro; con ella cabe con el margen del HUD
    const topEdge = base.halfFov - base.pitch;
    expect(headElevation(-4, 0)).toBeGreaterThan(topEdge - base.margin);
    expect(headElevation(-4, assist)).toBeLessThanOrEqual(base.halfFov - (base.pitch - assist) - base.margin + 0.03);
  });

  it('no corrige de más cuando el jefe está lejos y ya se ve', () => {
    expect(bossFramingAssist({ ...base, focus: boss(-30) })).toBe(0);
  });

  it('la corrección nunca pasa del tope', () => {
    const assist = bossFramingAssist({ ...base, focus: { x: 0, z: -2, topY: 30 } });
    expect(assist).toBeLessThanOrEqual(0.6);
  });
});
