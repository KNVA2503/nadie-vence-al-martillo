import { describe, it, expect } from 'vitest';
import { createAABB, capsuleVsAabb, verticalCapsule, aabbOverlap } from '../src/physics/Collision.js';
import { pushCrate, pushDirection } from '../src/entities/PushRules.js';
import { FOLLOW_STANDOFF, StuckDetector, TELEPORT_DISTANCE, followGoal, shouldTeleport } from '../src/entities/FollowRules.js';
import { lakeColliders } from '../src/scenes/act2/lakeShape.js';

const bounds = { minX: -50, maxX: 50, minZ: -50, maxZ: 50 };
const makeCrate = () => createAABB(0, 0.7, 0, 0.7, 0.7, 0.7);

describe('Empuje de la caja', () => {
  it('se empuja en la dirección opuesta a la normal solo si el jugador camina hacia ella', () => {
    // El jugador está al oeste de la caja (la normal apunta al oeste) y camina al este
    const contact = { nx: -1, ny: 0, nz: 0 };
    expect(pushDirection(contact, { x: 1, z: 0 })).toEqual({ x: 1, z: 0 });
    expect(pushDirection(contact, { x: -1, z: 0 })).toBeNull();
    expect(pushDirection(contact, { x: 0, z: 1 })).toBeNull();
  });

  it('elige el eje dominante cuando el contacto es diagonal', () => {
    const contact = { nx: -0.4, ny: 0, nz: 0.9 };
    expect(pushDirection(contact, { x: 0.4, z: -0.9 })).toEqual({ x: 0, z: -1 });
  });

  it('no se empuja si el jugador está parado encima', () => {
    expect(pushDirection({ nx: 0, ny: 1, nz: 0 }, { x: 1, z: 0 })).toBeNull();
  });

  it('la caja avanza la distancia pedida sobre un eje', () => {
    const crate = makeCrate();
    const moved = pushCrate(crate, { x: 1, z: 0 }, 0.5, [], bounds);
    expect(moved).toBeCloseTo(0.5);
    expect(crate.min.x).toBeCloseTo(-0.2);
    expect(crate.min.z).toBeCloseTo(-0.7);
  });

  it('se detiene pegada a un obstáculo en su camino', () => {
    const crate = makeCrate();
    const wall = createAABB(3, 1, 0, 0.5, 1, 3);
    pushCrate(crate, { x: 1, z: 0 }, 10, [wall], bounds);
    expect(crate.max.x).toBeCloseTo(wall.min.x);
    expect(aabbOverlap(crate, wall)).toBe(true);
    // Ya pegada, no avanza más
    expect(pushCrate(crate, { x: 1, z: 0 }, 1, [wall], bounds)).toBe(0);
  });

  it('un obstáculo que no está en su carril no la detiene', () => {
    const crate = makeCrate();
    const aside = createAABB(3, 1, 4, 0.5, 1, 0.5);
    expect(pushCrate(crate, { x: 1, z: 0 }, 5, [aside], bounds)).toBeCloseTo(5);
  });

  it('respeta los límites de la zona', () => {
    const crate = makeCrate();
    pushCrate(crate, { x: 0, z: -1 }, 100, [], { ...bounds, minZ: -10 });
    expect(crate.min.z).toBeCloseTo(-10);
  });

  it('la cápsula del jugador pegada a la caja se detecta con holgura y da la normal correcta', () => {
    const crate = makeCrate();
    // Jugador al oeste, tocando la cara (radio 0.4)
    const capsule = verticalCapsule(-0.7 - 0.4, 0, 0, 0.4, 1.7);
    const contact = capsuleVsAabb({ ...capsule, radius: 0.48 }, crate);
    expect(contact.nx).toBeLessThan(-0.9);
    expect(pushDirection(contact, { x: 1, z: 0 })).toEqual({ x: 1, z: 0 });
  });
});

describe('Compañero que sigue al jugador', () => {
  it('no se mueve si ya está cerca y camina hacia el jugador si está lejos', () => {
    expect(followGoal({ x: 0, z: 0 }, { x: 1, z: 1 })).toBeNull();
    const goal = followGoal({ x: 0, z: 0 }, { x: 10, z: 0 });
    expect(goal.x).toBeGreaterThan(5);
    expect(goal.x).toBeLessThan(10 - FOLLOW_STANDOFF * 0.5);
    expect(goal.z).toBeCloseTo(0);
  });

  it('se teletransporta si está muy lejos o atascado', () => {
    expect(shouldTeleport(TELEPORT_DISTANCE + 1, false)).toBe(true);
    expect(shouldTeleport(10, true)).toBe(true);
    expect(shouldTeleport(10, false)).toBe(false);
  });

  it('detecta que está atascado solo si lleva rato lejos sin avanzar', () => {
    const stuck = new StuckDetector();
    const spot = { x: 5, z: 5 };
    let teleport = false;
    for (let t = 0; t < 4; t += 0.1) teleport = stuck.update(0.1, spot, 12) || teleport;
    expect(teleport).toBe(true);

    const near = new StuckDetector();
    teleport = false;
    for (let t = 0; t < 4; t += 0.1) teleport = near.update(0.1, spot, 2) || teleport;
    expect(teleport).toBe(false);

    const walking = new StuckDetector();
    teleport = false;
    for (let t = 0; t < 4; t += 0.1) teleport = walking.update(0.1, { x: t * 3, z: 0 }, 12) || teleport;
    expect(teleport).toBe(false);
  });
});

describe('Colisiones del lago', () => {
  const lake = { x: -8, z: -42, a: 14, b: 9 };
  const dock = { x: -8, halfWidth: 1.2, zEnd: -40.8 };
  const boxes = lakeColliders(lake, dock);

  it('todas las cajas quedan dentro de la elipse del agua', () => {
    for (const box of boxes) {
      for (const x of [box.min.x, box.max.x]) {
        for (const z of [box.min.z, box.max.z]) {
          const inside = ((x - lake.x) / lake.a) ** 2 + ((z - lake.z) / lake.b) ** 2;
          expect(inside).toBeLessThanOrEqual(1.0001);
        }
      }
    }
  });

  it('el hueco del muelle queda libre hasta su punta y la tapa cierra el resto', () => {
    const inCorridor = boxes.filter((b) => b.max.x > dock.x - 1.1 && b.min.x < dock.x + 1.1);
    expect(inCorridor).toHaveLength(1);
    expect(inCorridor[0].max.z).toBeCloseTo(dock.zEnd);
  });

  it('el agua queda cubierta: cualquier punto del lago está dentro de una caja', () => {
    for (let i = 0; i < 200; i++) {
      const angle = (i / 200) * Math.PI * 2;
      const x = lake.x + Math.cos(angle) * lake.a * 0.8;
      const z = lake.z + Math.sin(angle) * lake.b * 0.8;
      const onDock = Math.abs(x - dock.x) < dock.halfWidth && z > dock.zEnd;
      const covered = boxes.some((b) => x >= b.min.x && x <= b.max.x && z >= b.min.z && z <= b.max.z);
      expect(covered || onDock).toBe(true);
    }
  });
});
