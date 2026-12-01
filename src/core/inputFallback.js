/**
 * Lógica pura (sin DOM) del control de cámara de respaldo, para cuando el
 * navegador no concede el bloqueo del puntero (pointer lock).
 */

/** Píxeles que debe moverse un arrastre con clic izquierdo para contar como giro de cámara. */
export const DRAG_THRESHOLD = 4;
/** Velocidad de giro con teclado (rad/s). */
export const KEY_LOOK_SPEED = 2.2;

/**
 * Arrastre con el ratón: el botón derecho gira la cámara de inmediato; el
 * izquierdo solo cuando se mueve más de DRAG_THRESHOLD píxeles desde el clic.
 */
export class DragLook {
  constructor() {
    this.button = -1;
    this.travel = 0;
    this.active = false;
  }

  begin(button) {
    this.button = button;
    this.travel = 0;
    this.active = button === 2;
  }

  end(button) {
    if (button !== this.button) return;
    this.button = -1;
    this.active = false;
  }

  /**
   * @param {number} dx Movimiento horizontal en píxeles.
   * @param {number} dy Movimiento vertical en píxeles.
   * @returns {boolean} true si este movimiento debe girar la cámara.
   */
  move(dx, dy) {
    if (this.button < 0) return false;
    if (!this.active) {
      this.travel += Math.hypot(dx, dy);
      if (this.travel > DRAG_THRESHOLD) this.active = true;
    }
    return this.active;
  }
}

/**
 * Giro por teclado: Q/R (o flechas izquierda/derecha) en horizontal,
 * flechas arriba/abajo en vertical. Devuelve radianes para este cuadro.
 * @param {{has(code: string): boolean}} keys Teclas pulsadas (códigos KeyboardEvent.code).
 */
export function keyLook(keys, dt) {
  const axis = (neg, pos) => (neg.some((k) => keys.has(k)) ? -1 : 0) + (pos.some((k) => keys.has(k)) ? 1 : 0);
  return {
    x: axis(['KeyQ', 'ArrowLeft'], ['KeyR', 'ArrowRight']) * KEY_LOOK_SPEED * dt,
    y: axis(['ArrowUp'], ['ArrowDown']) * KEY_LOOK_SPEED * dt,
  };
}
