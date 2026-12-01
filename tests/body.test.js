import { describe, it, expect } from 'vitest';
import { Body, ballisticVelocity } from '../src/physics/Body.js';
import { createAABB } from '../src/physics/Collision.js';

const run = (body, seconds, boxes = [], dt = 1 / 60) => {
  for (let t = 0; t < seconds; t += dt) body.step(dt, boxes);
};

describe('Body', () => {
  it('cae por gravedad y aterriza en el suelo', () => {
    const b = new Body({ y: 5, radius: 0.4, height: 1.7 });
    run(b, 2);
    expect(b.position.y).toBe(0);
    expect(b.velocity.y).toBe(0);
    expect(b.onGround).toBe(true);
  });

  it('integración balística coincide con la fórmula analítica', () => {
    const b = new Body({ y: 10, radius: 0.3, height: 0.6 });
    b.velocity = { x: 4, y: 6, z: 0 };
    run(b, 0.5, [], 1 / 100);
    expect(b.position.x).toBeCloseTo(2, 5);
    expect(b.position.y).toBeCloseTo(10 + 6 * 0.5 - 0.5 * 22 * 0.25, 4);
  });

  it('se detiene contra una pared y no la atraviesa', () => {
    const wall = createAABB(5, 2, 0, 0.5, 2, 5);
    const b = new Body({ radius: 0.4, height: 1.7 });
    b.velocity.x = 10;
    run(b, 1, [wall]);
    expect(b.position.x).toBeLessThanOrEqual(4.1 + 1e-6);
    expect(b.velocity.x).toBeLessThanOrEqual(0.001);
  });

  it('aterriza sobre una caja', () => {
    const crate = createAABB(0, 0.5, 0, 1, 0.5, 1);
    const b = new Body({ y: 3, radius: 0.4, height: 1.7 });
    run(b, 2, [crate]);
    expect(b.position.y).toBeCloseTo(1, 1);
    expect(b.onGround).toBe(true);
  });

  it('la fricción frena un cuerpo que se desliza', () => {
    const b = new Body({ radius: 0.4, height: 1, friction: 6 });
    b.velocity.x = 5;
    run(b, 2);
    expect(Math.abs(b.velocity.x)).toBeLessThan(0.05);
  });

  it('ballisticVelocity llega al objetivo', () => {
    const from = { x: 0, y: 2, z: 0 };
    const to = { x: 0, y: 3, z: -12 };
    const b = new Body({ x: 0, y: 2, z: 0, radius: 0.2, height: 0.4 });
    b.velocity = ballisticVelocity(from, to, 20);
    const t = Math.max(0.25, Math.hypot(0, 1, 12) / 20);
    run(b, t, [], 1 / 240);
    expect(b.position.z).toBeCloseTo(-12, 1);
    expect(b.position.y).toBeCloseTo(3, 1);
  });
});
