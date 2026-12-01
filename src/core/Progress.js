/**
 * Máquina de estados de la misión del Acto 2 (lógica pura, sin Three.js).
 *
 * Pasos:
 *   0 la tele se descompuso · 1 pedir ayuda (3 pláticas) · 2 ir con Jimmy
 *   3 conseguir las 4 partes · 4 armar la tele · 5 quitar la pausa
 * Los cambios se publican como eventos que la escena consume en cada cuadro.
 */

export const HELPERS = ['skips', 'papaleta', 'musculoso', 'fantasmin', 'benson'];
export const PARTS = ['antenna', 'bulb', 'adapter', 'knob'];
export const TALKS_NEEDED = 3;

export class Progress {
  constructor() {
    this.step = 0;
    /** Amigos con los que ya se habló (ids de HELPERS). */
    this.talked = new Set();
    /** Partes de la tele ya recogidas (ids de PARTS). */
    this.parts = new Set();
    this.adapterDropped = false;
    this.finished = false;
    this.events = [];
  }

  get talkCount() {
    return this.talked.size;
  }

  get partCount() {
    return this.parts.size;
  }

  /** Entrega y vacía los eventos pendientes: { type, ...datos }. */
  consumeEvents() {
    const out = this.events;
    this.events = [];
    return out;
  }

  emit(type, data = {}) {
    this.events.push({ type, ...data });
  }

  setStep(step) {
    this.step = step;
    this.emit('step', { step });
  }

  /** Al salir de la sala empieza la búsqueda de ayuda (paso 0 → 1). */
  leaveHouse() {
    if (this.step === 0) this.setStep(1);
  }

  /**
   * Registra una plática terminada con un personaje.
   * @returns {{newTalk: boolean, gift: boolean, dropped: boolean}}
   */
  talk(id) {
    const result = { newTalk: false, gift: false, dropped: false };
    if (HELPERS.includes(id)) {
      this.leaveHouse();
      if (!this.talked.has(id)) {
        this.talked.add(id);
        result.newTalk = true;
        this.emit('talk', { id, count: this.talked.size });
      }
      if (this.step === 1 && this.talked.size >= TALKS_NEEDED) this.setStep(2);
      if (id === 'fantasmin' && this.step >= 3 && !this.adapterDropped) {
        this.adapterDropped = true;
        result.dropped = true;
        this.emit('adapterDropped');
      }
    } else if (id === 'jimmy' && this.step === 2) {
      result.gift = true;
      this.emit('gift');
      this.setStep(3);
    }
    return result;
  }

  /** Recoge una parte. Solo vale en el paso 3 (y el adaptador, ya soltado). */
  collectPart(id) {
    if (this.step !== 3 || !PARTS.includes(id) || this.parts.has(id)) return false;
    if (id === 'adapter' && !this.adapterDropped) return false;
    this.parts.add(id);
    this.emit('part', { id, count: this.parts.size });
    if (this.parts.size === PARTS.length) this.setStep(4);
    return true;
  }

  /** Arma la tele: solo con las 4 partes (paso 4 → 5). */
  assemble() {
    if (this.step !== 4) return false;
    this.emit('assembled');
    this.setStep(5);
    return true;
  }

  /** Quita la pausa: termina el Acto 2. */
  unpause() {
    if (this.step !== 5 || this.finished) return false;
    this.finished = true;
    this.emit('complete');
    return true;
  }

  /** Texto del objetivo actual para el HUD. */
  objectiveText() {
    switch (this.step) {
      case 0: return 'La tele se descompuso. Pide ayuda.';
      case 1: return `Pide ayuda (${this.talkCount}/${TALKS_NEEDED})`;
      case 2: return 'Ve a la tienda de electrónica';
      case 3: return `Consigue las partes (${this.partCount}/${PARTS.length})`;
      case 4: return 'Arma la tele en la sala';
      default: return 'Quita la pausa';
    }
  }
}
