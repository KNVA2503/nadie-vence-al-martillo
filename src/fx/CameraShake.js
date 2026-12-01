/**
 * Temblor de cámara basado en "trauma": cada golpe suma trauma (0..1) que
 * decae solo con el tiempo. La intensidad real es trauma², así los golpes
 * pequeños casi no se notan y los grandes sacuden mucho.
 */
export class CameraShake {
  constructor() {
    this.trauma = 0;
    this.time = 0;
    this.decay = 1.4;
    this.maxOffset = 0.35;
    this.maxRoll = 0.05;
  }

  addTrauma(amount) {
    this.trauma = Math.min(1, this.trauma + amount);
  }

  update(dt) {
    this.time += dt;
    this.trauma = Math.max(0, this.trauma - this.decay * dt);
  }

  /** Aplica el temblor a la cámara (llamar después de colocarla). */
  apply(camera) {
    const k = this.trauma * this.trauma;
    if (k < 1e-4) return;
    const t = this.time * 38;
    // Ruido barato: suma de senos con frecuencias que no se repiten
    const noise = (seed) => Math.sin(t * 1.0 + seed) * 0.6 + Math.sin(t * 2.3 + seed * 1.7) * 0.4;
    camera.translateX(noise(1) * this.maxOffset * k);
    camera.translateY(noise(2) * this.maxOffset * k);
    camera.rotateZ(noise(3) * this.maxRoll * k);
  }
}
