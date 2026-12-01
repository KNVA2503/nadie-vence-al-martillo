import { describe, it, expect } from 'vitest';
import { Progress, PARTS } from '../src/core/Progress.js';
import { selectTarget } from '../src/core/Objective.js';
import { dialogueFor } from '../src/data/dialogues.js';

/** Lleva la misión hasta el paso 3 (con la tele vieja en la sala). */
function atStepThree() {
  const p = new Progress();
  for (const id of ['skips', 'papaleta', 'benson']) p.talk(id);
  p.talk('jimmy');
  return p;
}

describe('Progress: pasos de la misión', () => {
  it('empieza en el paso 0 y avanza al salir de la casa', () => {
    const p = new Progress();
    expect(p.step).toBe(0);
    p.leaveHouse();
    expect(p.step).toBe(1);
  });

  it('hablar con un amigo en el paso 0 también inicia la búsqueda de ayuda', () => {
    const p = new Progress();
    p.talk('skips');
    expect(p.step).toBe(1);
    expect(p.talkCount).toBe(1);
  });

  it('se necesitan 3 pláticas distintas para pasar al paso 2', () => {
    const p = new Progress();
    p.talk('skips');
    p.talk('skips');
    p.talk('papaleta');
    expect(p.step).toBe(1);
    expect(p.talkCount).toBe(2);
    p.talk('benson');
    expect(p.step).toBe(2);
  });

  it('Jimmy solo da la tele en el paso 2', () => {
    const early = new Progress();
    expect(early.talk('jimmy').gift).toBe(false);
    expect(early.step).toBe(0);

    const p = new Progress();
    for (const id of ['skips', 'papaleta', 'musculoso']) p.talk(id);
    expect(p.talk('jimmy').gift).toBe(true);
    expect(p.step).toBe(3);
    expect(p.talk('jimmy').gift).toBe(false);
  });

  it('no se recogen partes antes del paso 3', () => {
    const p = new Progress();
    expect(p.collectPart('antenna')).toBe(false);
    expect(p.partCount).toBe(0);
  });
});

describe('Progress: Fantasmín y las partes', () => {
  it('Fantasmín suelta el adaptador al platicar con él desde el paso 3', () => {
    const p = atStepThree();
    expect(p.adapterDropped).toBe(false);
    expect(p.collectPart('adapter')).toBe(false);
    const result = p.talk('fantasmin');
    expect(result.dropped).toBe(true);
    expect(p.adapterDropped).toBe(true);
    expect(p.collectPart('adapter')).toBe(true);
  });

  it('platicar con Fantasmín antes del paso 3 no suelta nada', () => {
    const p = new Progress();
    p.talk('fantasmin');
    expect(p.adapterDropped).toBe(false);
  });

  it('el adaptador solo se suelta una vez', () => {
    const p = atStepThree();
    expect(p.talk('fantasmin').dropped).toBe(true);
    expect(p.talk('fantasmin').dropped).toBe(false);
  });

  it('una parte no cuenta dos veces', () => {
    const p = atStepThree();
    expect(p.collectPart('antenna')).toBe(true);
    expect(p.collectPart('antenna')).toBe(false);
    expect(p.partCount).toBe(1);
  });

  it('con las 4 partes pasa al paso 4', () => {
    const p = atStepThree();
    p.talk('fantasmin');
    for (const id of PARTS) p.collectPart(id);
    expect(p.step).toBe(4);
  });
});

describe('Progress: armado y final', () => {
  it('solo se arma con las 4 partes', () => {
    const p = atStepThree();
    p.collectPart('antenna');
    expect(p.assemble()).toBe(false);
    expect(p.step).toBe(3);

    p.talk('fantasmin');
    for (const id of PARTS) p.collectPart(id);
    expect(p.assemble()).toBe(true);
    expect(p.step).toBe(5);
    expect(p.assemble()).toBe(false);
  });

  it('quitar la pausa solo vale en el paso 5 y una vez', () => {
    const p = atStepThree();
    expect(p.unpause()).toBe(false);
    p.talk('fantasmin');
    for (const id of PARTS) p.collectPart(id);
    p.assemble();
    expect(p.unpause()).toBe(true);
    expect(p.unpause()).toBe(false);
  });

  it('publica los eventos en orden y los vacía al consumirlos', () => {
    const p = new Progress();
    p.talk('skips');
    const types = p.consumeEvents().map((e) => e.type);
    expect(types).toEqual(['step', 'talk']);
    expect(p.consumeEvents()).toEqual([]);
  });

  it('el texto del objetivo cuenta pláticas y partes', () => {
    const p = new Progress();
    expect(p.objectiveText()).toContain('descompuso');
    p.talk('skips');
    expect(p.objectiveText()).toBe('Pide ayuda (1/3)');
    const q = atStepThree();
    q.collectPart('knob');
    expect(q.objectiveText()).toBe('Consigue las partes (1/4)');
  });
});

describe('Objective: elección del objetivo de la flecha', () => {
  const world = {
    helpers: { skips: { x: -40, z: 0 }, papaleta: { x: 10, z: 0 }, musculoso: { x: 40, z: 0 }, fantasmin: { x: 50, z: 5 }, benson: { x: 3, z: 0 } },
    jimmy: { x: 0, z: 55 },
    parts: { antenna: { x: 0, z: -2 }, bulb: { x: -44, z: -19 }, adapter: { x: 38, z: -14 }, knob: { x: -30, z: -33 } },
    tv: { x: 0, z: -6 },
  };
  const origin = { x: 0, z: 0 };

  it('al pedir ayuda apunta al amigo pendiente más cercano', () => {
    const p = new Progress();
    expect(selectTarget(p, origin, world).id).toBe('benson');
    p.talk('benson');
    expect(selectTarget(p, origin, world).id).toBe('papaleta');
  });

  it('en el paso 2 apunta a Jimmy', () => {
    const p = new Progress();
    for (const id of ['skips', 'papaleta', 'benson']) p.talk(id);
    expect(selectTarget(p, origin, world).id).toBe('jimmy');
  });

  it('en el paso 3 apunta a la parte más cercana y a Fantasmín mientras no suelte el adaptador', () => {
    const p = atStepThree();
    expect(selectTarget(p, origin, world).id).toBe('antenna');
    p.collectPart('antenna');
    const target = selectTarget(p, { x: -30, z: -30 }, world);
    expect(target.id).toBe('knob');
    p.collectPart('knob');
    p.collectPart('bulb');
    expect(selectTarget(p, origin, world).id).toBe('fantasmin');
    p.talk('fantasmin');
    expect(selectTarget(p, origin, world).id).toBe('adapter');
  });

  it('con todas las partes apunta a la tele', () => {
    const p = atStepThree();
    p.talk('fantasmin');
    for (const id of PARTS) p.collectPart(id);
    expect(selectTarget(p, origin, world).id).toBe('tv');
  });
});

describe('Diálogos según la misión', () => {
  it('la primera plática y las siguientes usan líneas distintas', () => {
    const p = new Progress();
    const first = dialogueFor('skips', p);
    p.talk('skips');
    const again = dialogueFor('skips', p);
    expect(first.name).toBe('Skips');
    expect(again.lines).not.toEqual(first.lines);
  });

  it('Musculoso menciona a Jimmy y Skips al cobertizo', () => {
    const p = new Progress();
    expect(dialogueFor('musculoso', p).lines.join(' ')).toContain('Jimmy');
    expect(dialogueFor('skips', p).lines.join(' ')).toContain('cobertizo');
  });

  it('Fantasmín cambia de líneas cuando va a soltar el adaptador', () => {
    const p = atStepThree();
    const drop = dialogueFor('fantasmin', p).lines.join(' ');
    expect(drop).toContain('adaptador');
    p.talk('fantasmin');
    expect(dialogueFor('fantasmin', p).lines.join(' ')).not.toContain('adaptador');
  });

  it('Jimmy tiene líneas distintas antes, durante y después del regalo', () => {
    const p = new Progress();
    const early = dialogueFor('jimmy', p).lines;
    for (const id of ['skips', 'papaleta', 'benson']) p.talk(id);
    const gift = dialogueFor('jimmy', p).lines;
    p.talk('jimmy');
    const after = dialogueFor('jimmy', p).lines;
    expect(new Set([early[0], gift[0], after[0]]).size).toBe(3);
  });
});
