import { describe, it, expect } from 'vitest';
import { DragLook, keyLook, DRAG_THRESHOLD, KEY_LOOK_SPEED } from '../src/core/inputFallback.js';

describe('DragLook (cámara sin pointer lock)', () => {
  it('el botón derecho gira de inmediato', () => {
    const d = new DragLook();
    d.begin(2);
    expect(d.move(1, 0)).toBe(true);
    d.end(2);
    expect(d.move(5, 5)).toBe(false);
  });

  it('el botón izquierdo solo gira tras superar el umbral', () => {
    const d = new DragLook();
    d.begin(0);
    expect(d.move(1, 1)).toBe(false);
    expect(d.move(DRAG_THRESHOLD, 0)).toBe(true);
    expect(d.move(1, 0)).toBe(true);
  });

  it('sin botón pulsado no gira', () => {
    expect(new DragLook().move(50, 50)).toBe(false);
  });
});

describe('keyLook', () => {
  it('Q/R y las flechas giran la cámara en sentidos opuestos', () => {
    expect(keyLook(new Set(['KeyQ']), 1).x).toBe(-KEY_LOOK_SPEED);
    expect(keyLook(new Set(['KeyR']), 1).x).toBe(KEY_LOOK_SPEED);
    expect(keyLook(new Set(['ArrowLeft']), 0.5).x).toBe(-KEY_LOOK_SPEED * 0.5);
    expect(keyLook(new Set(['ArrowUp']), 1).y).toBe(-KEY_LOOK_SPEED);
    expect(keyLook(new Set(['ArrowDown']), 1).y).toBe(KEY_LOOK_SPEED);
  });

  it('teclas opuestas se cancelan y sin teclas no hay giro', () => {
    expect(keyLook(new Set(['KeyQ', 'KeyR']), 1).x).toBe(0);
    expect(keyLook(new Set(), 1)).toEqual({ x: 0, y: 0 });
  });
});
