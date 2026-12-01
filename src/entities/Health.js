/**
 * Salud con cuadros de invulnerabilidad (i-frames). Lógica pura, sin Three.js.
 */
export class Health {
  /**
   * @param {number} max Salud máxima.
   * @param {number} [iFrameTime] Segundos de invulnerabilidad tras recibir daño.
   */
  constructor(max, iFrameTime = 0) {
    this.max = max;
    this.current = max;
    this.iFrameTime = iFrameTime;
    this.invulnerableTimer = 0;
  }

  get isDead() {
    return this.current <= 0;
  }

  get invulnerable() {
    return this.invulnerableTimer > 0;
  }

  get fraction() {
    return this.current / this.max;
  }

  /** Aplica daño. Devuelve true si realmente se descontó vida. */
  damage(amount) {
    if (this.isDead || this.invulnerable || amount <= 0) return false;
    this.current = Math.max(0, this.current - amount);
    this.invulnerableTimer = this.iFrameTime;
    return true;
  }

  /** Recupera salud sin pasar del máximo. Devuelve true si curó algo. */
  heal(amount) {
    if (this.isDead || this.current >= this.max) return false;
    this.current = Math.min(this.max, this.current + amount);
    return true;
  }

  /** Invulnerabilidad extra (por ejemplo, durante la voltereta). */
  grantInvulnerability(seconds) {
    this.invulnerableTimer = Math.max(this.invulnerableTimer, seconds);
  }

  update(dt) {
    this.invulnerableTimer = Math.max(0, this.invulnerableTimer - dt);
  }
}
