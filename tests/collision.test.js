import { describe, it, expect } from 'vitest';
import {
  createAABB, aabbOverlap, sphereOverlap, sphereVsAabb, capsuleVsAabb,
  sphereVsCapsule, rayVsAabb, verticalCapsule, closestPointOnSegment,
} from '../src/physics/Collision.js';

describe('Collision', () => {
  const box = createAABB(0, 1, 0, 1, 1, 1); // de (-1,0,-1) a (1,2,1)

  it('AABB: detecta traslape y separación', () => {
    expect(aabbOverlap(box, createAABB(1.5, 1, 0, 1, 1, 1))).toBe(true);
    expect(aabbOverlap(box, createAABB(3, 1, 0, 1, 1, 1))).toBe(false);
  });

  it('esfera contra esfera', () => {
    expect(sphereOverlap({ x: 0, y: 0, z: 0 }, 1, { x: 1.5, y: 0, z: 0 }, 1)).toBe(true);
    expect(sphereOverlap({ x: 0, y: 0, z: 0 }, 1, { x: 3, y: 0, z: 0 }, 1)).toBe(false);
  });

  it('esfera contra AABB devuelve normal y profundidad', () => {
    const c = sphereVsAabb({ x: 1.4, y: 1, z: 0 }, 0.5, box);
    expect(c.nx).toBeCloseTo(1);
    expect(c.depth).toBeCloseTo(0.1);
    expect(sphereVsAabb({ x: 3, y: 1, z: 0 }, 0.5, box)).toBeNull();
  });

  it('esfera dentro de la caja sale por la cara más cercana', () => {
    const c = sphereVsAabb({ x: 0.8, y: 1, z: 0 }, 0.2, box);
    expect(c.nx).toBe(1);
    expect(c.depth).toBeCloseTo(0.4);
  });

  it('cápsula contra AABB: de pie sobre la caja la normal apunta hacia arriba', () => {
    const cap = verticalCapsule(0, 1.9, 0, 0.4, 1.7);
    const c = capsuleVsAabb(cap, box);
    expect(c.ny).toBeCloseTo(1);
    expect(c.depth).toBeCloseTo(0.1);
  });

  it('cápsula contra AABB: contacto lateral y sin contacto', () => {
    const side = capsuleVsAabb(verticalCapsule(1.3, 0, 0, 0.4, 1.7), box);
    expect(side.nx).toBeCloseTo(1);
    expect(capsuleVsAabb(verticalCapsule(5, 0, 0, 0.4, 1.7), box)).toBeNull();
  });

  it('esfera contra cápsula', () => {
    const cap = verticalCapsule(0, 0, 0, 1, 4);
    expect(sphereVsCapsule({ x: 1.4, y: 2, z: 0 }, 0.5, cap)).toBe(true);
    expect(sphereVsCapsule({ x: 3, y: 2, z: 0 }, 0.5, cap)).toBe(false);
  });

  it('rayo contra AABB', () => {
    const dir = { x: 1, y: 0, z: 0 };
    expect(rayVsAabb({ x: -5, y: 1, z: 0 }, dir, box)).toBeCloseTo(4);
    expect(rayVsAabb({ x: -5, y: 5, z: 0 }, dir, box)).toBeNull();
    expect(rayVsAabb({ x: -5, y: 1, z: 0 }, dir, box, 3)).toBeNull();
    expect(rayVsAabb({ x: 5, y: 1, z: 0 }, dir, box)).toBeNull();
  });

  it('punto más cercano sobre un segmento se limita a sus extremos', () => {
    const p = closestPointOnSegment({ x: 0, y: 10, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 2, z: 0 });
    expect(p.y).toBe(2);
  });
});
