/**
 * Reglas puras del corazón de ayuda (sin Three.js): cuándo aparece uno.
 */
export class HeartSpawnTimer {
  /**
   * @param {number} interval Segundos entre apariciones.
   * @param {number} below Solo aparece si los corazones actuales son menos que esto.
   */
  constructor(interval, below) {
    this.interval = interval;
    this.below = below;
    this.timer = interval;
  }

  /**
   * @param {number} dt
   * @param {number} hearts Corazones actuales del jugador.
   * @param {boolean} pickupActive ¿Ya hay un corazón en el suelo?
   * @returns {boolean} true cuando debe aparecer uno ahora.
   */
  update(dt, hearts, pickupActive) {
    this.timer -= dt;
    if (this.timer > 0 || pickupActive || hearts >= this.below) return false;
    // Se reinicia solo al aparecer: si el jugador está sano, espera a que lo necesite.
    this.timer = this.interval;
    return true;
  }
}
