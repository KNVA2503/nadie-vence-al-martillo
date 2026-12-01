/** Letras por segundo del efecto de máquina de escribir. */
const CHARS_PER_SECOND = 55;

/** Texto visible tras `elapsed` segundos de escritura (lógica pura). */
export function typewriter(text, elapsed, cps = CHARS_PER_SECOND) {
  return text.slice(0, Math.min(text.length, Math.floor(elapsed * cps)));
}

/**
 * Cuadro de diálogo HTML: nombre del personaje y texto con máquina de
 * escribir. E o clic completan la línea; otro E o clic pasa a la siguiente.
 */
export class Dialogue {
  /** @param {HTMLElement} root Contenedor #ui. */
  constructor(root) {
    this.el = document.createElement('div');
    this.el.className = 'dialogue hud-scene';
    this.el.innerHTML = '<div class="dialogue-name"></div><div class="dialogue-text"></div><div class="dialogue-hint">E / clic: continuar</div>';
    this.nameEl = this.el.querySelector('.dialogue-name');
    this.textEl = this.el.querySelector('.dialogue-text');
    root.appendChild(this.el);
    this.lines = [];
    this.index = 0;
    this.elapsed = 0;
    this.clicked = false;
    this.el.addEventListener('mousedown', () => (this.clicked = true));
  }

  get isOpen() {
    return this.lines.length > 0;
  }

  /** Abre el cuadro con las líneas de un personaje. */
  open(name, lines) {
    this.nameEl.textContent = name;
    this.lines = lines;
    this.index = 0;
    this.elapsed = 0;
    this.clicked = false;
    this.el.style.display = 'block';
    this.render();
  }

  close() {
    this.lines = [];
    this.el.style.display = 'none';
  }

  /**
   * @param {number} dt
   * @param {boolean} advance Se pulsó E o se hizo clic en este cuadro.
   * @returns {boolean} true en el cuadro en que termina el diálogo.
   */
  update(dt, advance) {
    if (!this.isOpen) return false;
    this.elapsed += dt;
    const pressed = advance || this.clicked;
    this.clicked = false;
    if (!pressed) {
      this.render();
      return false;
    }
    const line = this.lines[this.index];
    if (typewriter(line, this.elapsed).length < line.length) {
      this.elapsed = line.length / CHARS_PER_SECOND;
      this.render();
      return false;
    }
    this.index++;
    this.elapsed = 0;
    if (this.index >= this.lines.length) {
      this.close();
      return true;
    }
    this.render();
    return false;
  }

  render() {
    this.textEl.textContent = typewriter(this.lines[this.index], this.elapsed);
  }
}
