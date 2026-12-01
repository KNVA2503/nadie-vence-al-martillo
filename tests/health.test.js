import { describe, it, expect } from 'vitest';
import { Health } from '../src/entities/Health.js';
import { propDamage, canGrab } from '../src/entities/PropRules.js';

describe('Health', () => {
  it('descuenta daño y reporta muerte', () => {
    const h = new Health(2, 0);
    expect(h.damage(1)).toBe(true);
    expect(h.current).toBe(1);
    h.damage(5);
    expect(h.current).toBe(0);
    expect(h.isDead).toBe(true);
    expect(h.damage(1)).toBe(false);
  });

  it('los i-frames bloquean el daño hasta que se agotan', () => {
    const h = new Health(5, 1);
    expect(h.damage(1)).toBe(true);
    expect(h.invulnerable).toBe(true);
    expect(h.damage(1)).toBe(false);
    h.update(0.5);
    expect(h.damage(1)).toBe(false);
    h.update(0.6);
    expect(h.damage(1)).toBe(true);
    expect(h.current).toBe(3);
  });

  it('la invulnerabilidad extra (voltereta) también bloquea', () => {
    const h = new Health(5, 0);
    h.grantInvulnerability(0.4);
    expect(h.damage(1)).toBe(false);
    h.update(0.5);
    expect(h.damage(1)).toBe(true);
  });
});

describe('Reglas de muebles', () => {
  it('solo un mueble lanzado hace daño al jefe', () => {
    for (const state of ['idle', 'carried', 'resting']) {
      expect(propDamage(state, 3)).toBe(0);
    }
    expect(propDamage('thrown', 1)).toBe(17);
  });

  it('más masa causa más daño y el factor lo reduce', () => {
    expect(propDamage('thrown', 3)).toBeGreaterThan(propDamage('thrown', 1));
    expect(propDamage('thrown', 1, 0.5)).toBeLessThan(propDamage('thrown', 1));
  });

  it('solo se agarra un mueble quieto y sin enfriamiento', () => {
    expect(canGrab('idle', 0)).toBe(true);
    expect(canGrab('idle', 0.3)).toBe(false);
    expect(canGrab('thrown', 0)).toBe(false);
    expect(canGrab('carried', 0)).toBe(false);
  });
});
