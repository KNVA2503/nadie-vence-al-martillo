import { describe, it, expect } from 'vitest';
import { EnemyFsm, STATE } from '../src/scenes/act1/enemyFsm.js';
import { ENEMIES } from '../src/scenes/act1/params.js';
import { HintCounter, MartilloHealth, miniBossHit, thugHit, NO_EFFECT_TEXT } from '../src/scenes/act1/combatRules.js';
import { LANE, cameraLimits, followCamera, playerLimits, stepLane } from '../src/scenes/act1/lanes.js';
import { SECTIONS } from '../src/scenes/act1/sections.js';
import { PartnerBrain } from '../src/scenes/act1/partnerBrain.js';
import { PALETTE, PALETTE_RGB, bayerThreshold, nearestColor, quantize } from '../src/render/palette.js';

const rng = () => 0.5;
const near = { dx: 1, dz: 0 };
const far = { dx: 8, dz: 1 };

/** Avanza la FSM en pasos de 50 ms hasta `seconds`. */
function run(fsm, seconds, view = near) {
  const events = [];
  for (let t = 0; t < seconds; t += 0.05) events.push(...fsm.update(0.05, view).events);
  return events;
}

describe('FSM de enemigos', () => {
  it('se acerca cuando el objetivo está lejos', () => {
    const fsm = new EnemyFsm(ENEMIES.thug, rng);
    const out = fsm.update(0.05, far);
    expect(fsm.state).toBe(STATE.APPROACH);
    expect(out.moveX).toBe(1);
    expect(out.moveZ).toBe(1);
  });

  it('en rango pasa por windup → attack → recover → approach', () => {
    const fsm = new EnemyFsm(ENEMIES.thug, rng);
    expect(run(fsm, 0.5)).toContain('windup');
    expect(fsm.state).toBe(STATE.WINDUP);
    expect(run(fsm, ENEMIES.thug.windup + 0.1)).toContain('attack');
    expect(fsm.state).toBe(STATE.ATTACK);
    run(fsm, ENEMIES.thug.attackTime + 0.1);
    expect(fsm.state).toBe(STATE.RECOVER);
    run(fsm, ENEMIES.thug.recover + 0.1, far);
    expect(fsm.state).toBe(STATE.APPROACH);
  });

  it('la ventana de daño solo existe dentro del ataque', () => {
    const fsm = new EnemyFsm(ENEMIES.thug, rng);
    expect(fsm.hitActive).toBe(false);
    fsm.enter(STATE.ATTACK, ENEMIES.thug.attackTime);
    expect(fsm.hitActive).toBe(false);
    fsm.update(ENEMIES.thug.hitStart + 0.01, near);
    expect(fsm.hitActive).toBe(true);
    fsm.update(ENEMIES.thug.hitEnd, near);
    expect(fsm.hitActive).toBe(false);
  });

  it('un golpe normal causa hitstun y regresa a approach', () => {
    const fsm = new EnemyFsm(ENEMIES.thug, rng);
    expect(fsm.hit(1)).toBe(true);
    expect(fsm.state).toBe(STATE.HITSTUN);
    expect(fsm.health).toBe(2);
    run(fsm, ENEMIES.thug.hitstun + 0.1, far);
    expect(fsm.state).toBe(STATE.APPROACH);
  });

  it('un golpe en windup interrumpe el ataque', () => {
    const fsm = new EnemyFsm(ENEMIES.thug, rng);
    fsm.enter(STATE.WINDUP, 0.5);
    fsm.hit(1);
    expect(fsm.state).toBe(STATE.HITSTUN);
  });

  it('knockdown: sale volando, queda en el piso y se levanta', () => {
    const fsm = new EnemyFsm(ENEMIES.thug, rng);
    fsm.hit(1, { dir: -1, knockdown: true });
    expect(fsm.state).toBe(STATE.KNOCKBACK);
    expect(fsm.knockDir).toBe(-1);
    run(fsm, ENEMIES.thug.knockback + 0.1, far);
    expect(fsm.state).toBe(STATE.KNOCKDOWN);
    expect(fsm.hit(1)).toBe(false); // en el piso no recibe más golpes
    run(fsm, ENEMIES.thug.knockdown + 0.1, far);
    expect(fsm.state).toBe(STATE.APPROACH);
  });

  it('el tercer golpe seguido del combo lo tumba', () => {
    const fsm = new EnemyFsm({ ...ENEMIES.thug, health: 99 }, rng);
    fsm.hit(1);
    run(fsm, 0.1, far);
    fsm.enter(STATE.APPROACH);
    fsm.hit(1);
    fsm.enter(STATE.APPROACH);
    fsm.hit(1);
    expect(fsm.state).toBe(STATE.KNOCKBACK);
  });

  it('con vida 0 muere: knockback → knockdown → dead (parpadeo) → removed', () => {
    const fsm = new EnemyFsm(ENEMIES.thug, rng);
    fsm.hit(5);
    expect(fsm.state).toBe(STATE.KNOCKBACK);
    run(fsm, ENEMIES.thug.knockback + 0.1, far);
    const events = run(fsm, ENEMIES.thug.knockdown + 0.1, far);
    expect(events).toContain('dying');
    expect(fsm.state).toBe(STATE.DEAD);
    expect(fsm.removed).toBe(false);
    run(fsm, ENEMIES.thug.deathTime + 0.1, far);
    expect(fsm.removed).toBe(true);
  });
});

describe('Mini jefe: punto débil', () => {
  it('solo una patada durante el windup (agachado) le hace daño', () => {
    expect(miniBossHit('kick', STATE.WINDUP)).toMatchObject({ damage: 1, knockdown: true, blocked: false });
    expect(miniBossHit('punch', STATE.WINDUP).damage).toBe(0);
    expect(miniBossHit('kick', STATE.APPROACH).damage).toBe(0);
    expect(miniBossHit('kick', STATE.ATTACK).damage).toBe(0);
    expect(miniBossHit('prop', STATE.WINDUP).damage).toBe(0);
    expect(miniBossHit('punch', STATE.APPROACH).blocked).toBe(true);
  });

  it('la pista aparece cada 3 golpes fallidos', () => {
    const hints = new HintCounter(3);
    expect([hints.fail(), hints.fail(), hints.fail(), hints.fail()]).toEqual([false, false, true, false]);
  });

  it('con tres patadas válidas muere', () => {
    const fsm = new EnemyFsm(ENEMIES.miniBoss, rng);
    for (let i = 0; i < 3; i++) {
      fsm.enter(STATE.WINDUP, 1);
      fsm.hit(miniBossHit('kick', fsm.state).damage, { knockdown: true });
    }
    expect(fsm.isDead).toBe(true);
  });
});

describe('El Martillo: solo muebles', () => {
  it('puños y patadas no hacen nada y muestran el texto', () => {
    const m = new MartilloHealth(4);
    for (const source of ['punch', 'kick']) {
      expect(m.hit(source)).toEqual({ damage: 0, knockdown: false, text: NO_EFFECT_TEXT, twist: false });
    }
    expect(m.hitsLeft).toBe(4);
  });

  it('los muebles bajan su salud, nunca de 1, y el giro ocurre una sola vez', () => {
    const m = new MartilloHealth(4);
    expect(m.hit('prop').twist).toBe(false);
    expect(m.hit('prop').twist).toBe(false);
    expect(m.hitsLeft).toBe(2);
    const last = m.hit('prop');
    expect(last).toMatchObject({ damage: 1, twist: true });
    expect(m.hitsLeft).toBe(1);
    expect(m.hit('prop')).toMatchObject({ damage: 0, twist: false });
    expect(m.hitsLeft).toBe(1);
    expect(m.fraction).toBe(0.25);
  });
});

describe('Matones', () => {
  it('el mueble los daña más y la patada los tumba', () => {
    expect(thugHit('punch')).toEqual({ damage: 1, knockdown: false });
    expect(thugHit('kick')).toEqual({ damage: 2, knockdown: true });
    expect(thugHit('prop').damage).toBe(3);
  });
});

describe('Carriles y cámara', () => {
  const street = SECTIONS[0];

  it('stepLane recorta la profundidad al carril y x a los límites', () => {
    const pos = { x: 5, z: 1.9 };
    stepLane(pos, { x: 1, z: 1 }, 10, 1, { min: 0, max: 6 });
    expect(pos).toEqual({ x: 6, z: LANE.zMax });
    stepLane(pos, { x: -1, z: -1 }, 100, 1, { min: 0, max: 6 });
    expect(pos).toEqual({ x: 0, z: LANE.zMin });
  });

  it('con la arena bloqueada el jugador solo cabe en una pantalla', () => {
    const { min, max } = playerLimits(street, true, false, street.arenaX);
    expect(max - min).toBeLessThan(16);
    expect(min).toBeGreaterThan(street.arenaX - 8);
    expect(cameraLimits(street, true, false)).toEqual({ min: street.arenaX, max: street.arenaX });
  });

  it('libre y sin limpiar, no pasa de la arena; limpia, puede salir de la sección', () => {
    expect(playerLimits(street, false, false, 10).max).toBe(street.arenaX);
    expect(playerLimits(street, false, true, 30).max).toBeGreaterThan(street.xEnd);
  });

  it('el jugador no puede retroceder más allá de la cámara ni de la sección', () => {
    expect(playerLimits(street, false, false, 20).min).toBeCloseTo(12.6);
    expect(playerLimits(street, false, false, 3).min).toBe(street.xStart);
  });

  it('la cámara sigue al jugador dentro de los límites de la sección', () => {
    const limits = cameraLimits(street, false, false);
    let cam = 8;
    for (let i = 0; i < 200; i++) cam = followCamera(cam, 100, limits, 0.05);
    expect(cam).toBeCloseTo(street.arenaX);
    for (let i = 0; i < 200; i++) cam = followCamera(cam, -50, limits, 0.05);
    expect(cam).toBeCloseTo(street.xStart + 8);
  });
});

describe('Compañero CPU', () => {
  const me = { pos: { x: 0, z: 0 } };
  const player = { pos: { x: 4, z: 0 }, facing: 1 };

  it('sin enemigos sigue al jugador y no ataca', () => {
    const brain = new PartnerBrain();
    const intent = brain.think(0.1, me, player, []);
    expect(intent.moveX).toBe(1);
    expect(intent.punch).toBe(false);
  });

  it('va hacia el enemigo vulnerable más cercano y ataca al llegar', () => {
    const brain = new PartnerBrain();
    const far = { pos: { x: 9, z: 0 }, fsm: { vulnerable: true } };
    const close = { pos: { x: 1.5, z: 0.1 }, fsm: { vulnerable: true } };
    const down = { pos: { x: 0.5, z: 0 }, fsm: { vulnerable: false } };
    const intent = brain.think(1, me, player, [far, close, down]);
    expect(intent.faceX).toBe(1);
    expect(intent.punch).toBe(true);
    expect(brain.think(0.1, me, player, [close]).punch).toBe(false); // en enfriamiento
  });
});

describe('Paleta y dithering', () => {
  it('tiene 25 colores únicos', () => {
    expect(PALETTE).toHaveLength(25);
    expect(new Set(PALETTE).size).toBe(25);
  });

  it('un color exacto de la paleta se asigna a sí mismo', () => {
    PALETTE_RGB.forEach((rgb, i) => expect(nearestColor(rgb)).toBe(i));
  });

  it('colores intermedios caen en el vecino más cercano', () => {
    expect(PALETTE[nearestColor([0.02, 0.02, 0.02])]).toBe(0x000000);
    expect(PALETTE[nearestColor([1, 0.99, 0.98])]).toBe(0xfcfcfc);
    expect(PALETTE[nearestColor([0.95, 0.25, 0.05])]).toBe(0xf83800);
  });

  it('el umbral de Bayer cubre [-0.5, 0.5) con 16 valores distintos y se repite cada 4 px', () => {
    const values = new Set();
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) values.add(bayerThreshold(x, y));
    expect(values.size).toBe(16);
    expect(Math.min(...values)).toBeGreaterThanOrEqual(-0.5);
    expect(Math.max(...values)).toBeLessThan(0.5);
    expect(bayerThreshold(5, 6)).toBe(bayerThreshold(1, 2));
  });

  it('un gris entre dos colores mezcla ambos en un bloque 4x4 (dithering)', () => {
    const mid = 0.5 * (0x7c / 255 + 0xbc / 255);
    const used = new Set();
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) used.add(PALETTE[quantize([mid, mid, mid], x, y, 0.3)]);
    expect(used).toEqual(new Set([0x7c7c7c, 0xbcbcbc]));
  });

  it('un color plano de la paleta no se ensucia con el dithering', () => {
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) expect(PALETTE[quantize(PALETTE_RGB[7], x, y)]).toBe(0x0078f8);
    }
  });
});
