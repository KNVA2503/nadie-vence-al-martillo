import { ATTACKS, HINT_AFTER, MARTILLO_HITS, PROP } from './params.js';

/** Reglas de daño del Acto 1 (lógica pura, sin Three.js). `source` es 'punch' | 'kick' | 'prop'. */

export const NO_EFFECT_TEXT = '¡No le hace nada!';
export const HINT_TEXT = '¡Patada baja!';

/** Matones: todo les hace daño; la patada y los muebles los tumban. */
export function thugHit(source) {
  return {
    damage: source === 'prop' ? PROP.damage : ATTACKS[source].damage,
    knockdown: source !== 'punch',
  };
}

/** Mini jefe: solo cae con una patada mientras está agachado (fase 'windup'). */
export function miniBossHit(source, state) {
  const weak = source === 'kick' && state === 'windup';
  return { damage: weak ? 1 : 0, knockdown: weak, blocked: !weak };
}

/** Cuenta golpes inútiles al mini jefe; cada `after` fallos toca mostrar la pista. */
export class HintCounter {
  constructor(after = HINT_AFTER) {
    this.after = after;
    this.fails = 0;
  }

  /** Registra un fallo. Devuelve true cuando hay que mostrar la pista. */
  fail() {
    this.fails += 1;
    return this.fails % this.after === 0;
  }
}

/**
 * Salud de El Martillo (versión videojuego): solo los muebles lanzados le hacen
 * daño y nunca baja de 1 golpe restante; al llegar a 1 ocurre el giro (`twist`, una vez).
 */
export class MartilloHealth {
  constructor(hits = MARTILLO_HITS) {
    this.max = hits;
    this.hitsLeft = hits;
    this.twisted = false;
  }

  get fraction() {
    return this.hitsLeft / this.max;
  }

  /** @returns {{damage: number, knockdown: boolean, text: string|null, twist: boolean}} */
  hit(source) {
    if (source !== 'prop') return { damage: 0, knockdown: false, text: NO_EFFECT_TEXT, twist: false };
    if (this.hitsLeft <= 1) return { damage: 0, knockdown: false, text: null, twist: false };
    this.hitsLeft -= 1;
    const twist = this.hitsLeft === 1 && !this.twisted;
    if (twist) this.twisted = true;
    return { damage: 1, knockdown: true, text: null, twist };
  }
}
