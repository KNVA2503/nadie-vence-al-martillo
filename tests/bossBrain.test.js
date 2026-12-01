import { describe, it, expect } from 'vitest';
import { BossBrain } from '../src/boss/BossBrain.js';
import { BOSS_PARAMS } from '../src/data/bossParams.js';

/** Avanza la FSM en pasos pequeños. */
const tick = (brain, seconds, dist = 8) => {
  for (let t = 0; t < seconds; t += 0.05) brain.update(0.05, dist);
};

const awake = (rng = () => 0) => {
  const brain = new BossBrain(BOSS_PARAMS, rng);
  brain.wake();
  return brain;
};

describe('BossBrain', () => {
  it('permanece en idle hasta despertar y entonces persigue', () => {
    const brain = new BossBrain();
    tick(brain, 5);
    expect(brain.state).toBe('idle');
    brain.wake();
    expect(brain.state).toBe('chase');
  });

  it('es inmune mientras duerme', () => {
    const brain = new BossBrain();
    expect(brain.takeDamage(50)).toBe(false);
    expect(brain.health.current).toBe(BOSS_PARAMS.maxHealth);
  });

  it('cerca del jugador elige barrido, y sigue chase → sweep → recover → chase', () => {
    const brain = awake(() => 0);
    tick(brain, BOSS_PARAMS.firstAttackDelay + 0.1, 3);
    expect(brain.state).toBe('sweep');
    tick(brain, BOSS_PARAMS.attacks.sweep.windup + 0.1, 3);
    expect(brain.drainEvents().some((e) => e.type === 'sweepHit')).toBe(true);
    tick(brain, 0.6, 3);
    expect(brain.state).toBe('recover');
    tick(brain, BOSS_PARAMS.recoverTime + 0.1, 3);
    expect(brain.state).toBe('chase');
  });

  it('a distancia media elige martillazo o bola de energía según el azar', () => {
    const slam = awake(() => 0);
    tick(slam, BOSS_PARAMS.firstAttackDelay + 0.1, 8);
    expect(slam.state).toBe('slam');
    const ball = awake(() => 0.9);
    tick(ball, BOSS_PARAMS.firstAttackDelay + 0.1, 8);
    expect(ball.state).toBe('energyBall');
  });

  it('el martillazo golpea justo al terminar su telegrafía (>= 1.0 s)', () => {
    const windup = BOSS_PARAMS.attacks.slam.windup;
    expect(windup).toBeGreaterThanOrEqual(1);
    const brain = awake(() => 0);
    tick(brain, BOSS_PARAMS.firstAttackDelay + 0.1, 8);
    brain.drainEvents();
    tick(brain, windup - 0.2, 8);
    expect(brain.drainEvents()).toHaveLength(0);
    tick(brain, 0.4, 8);
    expect(brain.drainEvents().map((e) => e.type)).toContain('slamImpact');
  });

  it('un mueble aturde y luego vuelve a perseguir', () => {
    const brain = awake();
    expect(brain.takeDamage(17)).toBe(true);
    expect(brain.state).toBe('stunned');
    tick(brain, BOSS_PARAMS.stunTime + 0.1);
    expect(brain.state).toBe('chase');
  });

  it('no se puede encadenar aturdimiento (inmunidad breve)', () => {
    const brain = awake();
    brain.takeDamage(10);
    tick(brain, BOSS_PARAMS.stunTime + 0.1);
    brain.takeDamage(10);
    expect(brain.state).not.toBe('stunned');
  });

  it('cambia a fase 2 con 66 % de vida y a fase 3 con 33 %', () => {
    const brain = awake();
    brain.takeDamage(BOSS_PARAMS.maxHealth * 0.35);
    expect(brain.phase).toBe(2);
    expect(brain.drainEvents().some((e) => e.type === 'phase' && e.phase === 2)).toBe(true);
    tick(brain, 5);
    brain.takeDamage(BOSS_PARAMS.maxHealth * 0.35);
    expect(brain.phase).toBe(3);
  });

  it('la fase 3 lanza tres bolas de energía', () => {
    const brain = awake(() => 0.5);
    brain.takeDamage(BOSS_PARAMS.maxHealth * 0.7);
    tick(brain, 8, 20);
    const events = brain.drainEvents().filter((e) => e.type === 'fireBalls');
    expect(events.length).toBeGreaterThan(0);
    expect(events[0].count).toBe(3);
  });

  it('muere con vida 0 y deja de actualizarse', () => {
    const brain = awake();
    brain.takeDamage(BOSS_PARAMS.maxHealth);
    expect(brain.state).toBe('dead');
    expect(brain.drainEvents().some((e) => e.type === 'died')).toBe(true);
    tick(brain, 3);
    expect(brain.state).toBe('dead');
    expect(brain.takeDamage(10)).toBe(false);
  });
});
