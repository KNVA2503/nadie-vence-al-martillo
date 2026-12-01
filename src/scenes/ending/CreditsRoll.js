/** Créditos: [rol, texto]; un rol vacío es una línea suelta. */
const CREDITS = [
  ['', 'Nadie Vence al Martillo'],
  ['', 'Fan game de Un Show Más'],
  ['Basado en el episodio', 'Ira Contra el Televisor'],
  ['Proyecto final de', 'Graficación por Computadora'],
  ['Tecnología', 'Three.js · WebGL 2 · GLSL · Vite'],
  ['Acto 1', 'Cámara ortográfica, render a textura, paleta de 8 bits y CRT'],
  ['Acto 2', 'Ciclo de iluminación, sombras, colisiones y blanco y negro'],
  ['Acto 3', 'Shader holográfico, partículas en GPU, física y bloom'],
  ['Sonido y música', 'Sintetizados con Web Audio'],
  ['', 'Proyecto académico sin fines de lucro'],
  ['', 'Gracias por jugar'],
];

/** Duración (s) de todo el recorrido de los créditos. */
const DURATION = 24;

/**
 * Créditos que suben por la pantalla. Llama a `onDone` cuando el último
 * renglón sale por arriba (o al llamar a `skip`).
 */
export class CreditsRoll {
  /**
   * @param {HTMLElement} root Contenedor #ui.
   * @param {() => void} onDone
   */
  constructor(root, onDone) {
    this.done = false;
    this.onDone = onDone;
    this.el = document.createElement('div');
    this.el.className = 'credits-roll';
    const column = document.createElement('div');
    column.className = 'credits-column';
    for (const [role, text] of CREDITS) {
      if (role) column.appendChild(this.line('credits-role', role));
      column.appendChild(this.line(role ? 'credits-text' : 'credits-title', text));
    }
    this.el.appendChild(column);
    root.appendChild(this.el);
    column.style.animationDuration = `${DURATION}s`;
    column.addEventListener('animationend', () => this.skip());
  }

  line(className, text) {
    const node = document.createElement('div');
    node.className = className;
    node.textContent = text;
    return node;
  }

  /** Termina los créditos ya y avisa. */
  skip() {
    if (this.done) return;
    this.dispose();
    this.onDone();
  }

  /** Quita los créditos sin avisar (al salir de la escena). */
  dispose() {
    this.done = true;
    this.el.remove();
  }
}
