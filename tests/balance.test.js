import { describe, it, expect } from 'vitest';
import { BOSS_PARAMS, PLAYER_PARAMS } from '../src/data/bossParams.js';
import { BossBrain } from '../src/boss/BossBrain.js';
import { Health } from '../src/entities/Health.js';
import { HeartSpawnTimer } from '../src/entities/PickupRules.js';
import { ballisticArc, occludesView } from '../src/physics/Trajectory.js';
import { Body, ballisticVelocity } from '../src/physics/Body.js';

describe('equilibrio de la pelea (jugador casual)', () => {
  it('el jefe empieza lejos y tarda en atacar', () => {
    const d = Math.hypot(PLAYER_PARAMS.startX - BOSS_PARAMS.spawn.x, PLAYER_PARAMS.startZ - BOSS_PARAMS.spawn.z);
    expect(d).toBeGreaterThanOrEqual(9);
    expect(BOSS_PARAMS.firstAttackDelay).toBeGreaterThanOrEqual(2.5);
  });

  it('parámetros de la fase 1 son indulgentes', () => {
    expect(BOSS_PARAMS.attacks.slam.windup).toBeGreaterThanOrEqual(1.0);
    expect(BOSS_PARAMS.recoverTime).toBeGreaterThanOrEqual(2);
    expect(BOSS_PARAMS.ballSpeed).toBeLessThanOrEqual(6);
    expect(PLAYER_PARAMS.hitInvulnerable).toBeGreaterThanOrEqual(1.2);
    expect(PLAYER_PARAMS.maxDamagePerHit).toBe(1);
    expect(BOSS_PARAMS.phaseSpeed[0]).toBe(1);
    expect(BOSS_PARAMS.phaseSpeed[2]).toBeGreaterThan(BOSS_PARAMS.phaseSpeed[1]);
  });

  it('un jugador inmóvil sobrevive al menos 30 s aunque todo ataque lo alcance (fase 1)', () => {
    const brain = new BossBrain(BOSS_PARAMS, () => 0.5);
    brain.wake();
    const health = new Health(PLAYER_PARAMS.hearts, PLAYER_PARAMS.hitInvulnerable);
    let t = 0;
    let deadAt = Infinity;
    for (; t < 60; t += 0.05) {
      brain.update(0.05, 6);
      health.update(0.05);
      for (const e of brain.drainEvents()) {
        if (['slamImpact', 'sweepHit', 'fireBalls'].includes(e.type)) health.damage(PLAYER_PARAMS.maxDamagePerHit);
      }
      if (health.isDead) { deadAt = t; break; }
    }
    expect(deadAt).toBeGreaterThanOrEqual(30);
  });
});

describe('corazón de ayuda', () => {
  it('aparece tras el intervalo solo si hay pocos corazones', () => {
    const timer = new HeartSpawnTimer(40, 3);
    expect(timer.update(39, 2, false)).toBe(false);
    expect(timer.update(2, 5, false)).toBe(false); // sano: espera
    expect(timer.update(0.1, 2, false)).toBe(true);
    expect(timer.update(10, 2, false)).toBe(false); // reiniciado
  });

  it('no aparece otro si ya hay uno en el suelo', () => {
    const timer = new HeartSpawnTimer(40, 3);
    expect(timer.update(50, 1, true)).toBe(false);
    expect(timer.update(0.1, 1, false)).toBe(true);
  });

  it('Health.heal no pasa del máximo', () => {
    const h = new Health(5, 0);
    h.damage(2);
    expect(h.heal(1)).toBe(true);
    expect(h.current).toBe(4);
    h.heal(5);
    expect(h.current).toBe(5);
    expect(h.heal(1)).toBe(false);
  });
});

describe('guía de tiro', () => {
  it('el arco coincide con la trayectoria que simula Body', () => {
    const from = { x: 0, y: 1.5, z: 0 };
    const v = ballisticVelocity(from, { x: 0, y: 2, z: -12 }, 24, -22);
    const arc = ballisticArc(from, v, -22, { step: 0.05, maxPoints: 8 });
    const body = new Body({ x: from.x, y: from.y, z: from.z, radius: 0.1, height: 0.2 });
    Object.assign(body.velocity, v);
    for (let i = 0; i < 8; i++) {
      body.step(0.05);
      expect(arc[i].x).toBeCloseTo(body.position.x, 6);
      expect(arc[i].y).toBeCloseTo(body.position.y, 6);
      expect(arc[i].z).toBeCloseTo(body.position.z, 6);
    }
  });

  it('se corta en el suelo y en obstáculos', () => {
    const arc = ballisticArc({ x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: -10 }, -22);
    expect(arc.at(-1).y).toBeCloseTo(0.05);
    const cut = ballisticArc({ x: 0, y: 5, z: 0 }, { x: 0, y: 0, z: -10 }, -1, { blocked: (p) => p.z < -2 });
    expect(cut.at(-1).z).toBeGreaterThanOrEqual(-2);
  });
});

describe('oclusión de cámara', () => {
  const cam = { x: 0, y: 3, z: 8 };
  const player = { x: 0, y: 1, z: 0 };
  it('un mueble sobre la línea cámara-jugador estorba', () => {
    expect(occludesView({ x: 0, y: 2, z: 4 }, 0.6, cam, player)).toBe(true);
  });
  it('uno a un lado o detrás del jugador no', () => {
    expect(occludesView({ x: 3, y: 1, z: 4 }, 0.6, cam, player)).toBe(false);
    expect(occludesView({ x: 0, y: 1, z: -3 }, 0.6, cam, player)).toBe(false);
  });
});
