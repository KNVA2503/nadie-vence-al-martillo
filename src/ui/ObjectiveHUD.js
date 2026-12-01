/**
 * HUD de la misión: texto del objetivo, flecha hacia el objetivo con la
 * distancia en metros y el marco circular del minimapa (el mapa se dibuja
 * en el canvas; aquí solo va el borde).
 */
export class ObjectiveHUD {
  /** @param {HTMLElement} root Contenedor #ui. */
  constructor(root) {
    this.el = document.createElement('div');
    this.el.className = 'objective hud-scene';
    this.el.innerHTML = `
      <div class="objective-title">Objetivo</div>
      <div class="objective-text"></div>
      <div class="objective-guide"><div class="objective-arrow"></div><span class="objective-distance"></span></div>`;
    this.text = this.el.querySelector('.objective-text');
    this.arrow = this.el.querySelector('.objective-arrow');
    this.distance = this.el.querySelector('.objective-distance');
    this.ring = document.createElement('div');
    this.ring.className = 'minimap-ring hud-scene';
    root.append(this.el, this.ring);
    this.lastText = '';
  }

  /** Cambia el texto del objetivo (con un parpadeo para llamar la atención). */
  setText(text) {
    if (text === this.lastText) return;
    this.lastText = text;
    this.text.textContent = text;
    this.el.classList.remove('objective-flash');
    void this.el.offsetWidth;
    this.el.classList.add('objective-flash');
  }

  /**
   * @param {number} angle Ángulo en radianes respecto a "adelante" (+ = a la derecha).
   * @param {number} meters Distancia al objetivo.
   */
  setGuide(angle, meters) {
    this.arrow.style.transform = `rotate(${angle}rad)`;
    this.distance.textContent = `${Math.round(meters)} m`;
  }

  /** Muestra u oculta toda la guía (por ejemplo durante la cinemática). */
  setVisible(visible) {
    this.el.style.display = visible ? 'block' : 'none';
    this.ring.style.display = visible ? 'block' : 'none';
  }
}
