/** Duración (s) de cada mitad de la transición: salir + entrar suman ≤ 0.6 s. */
const OUT = 0.3;
const IN = 0.28;

/**
 * Transiciones entre escenas sobre una capa HTML:
 *  - 'fade': fundido a negro.
 *  - 'tv':   la imagen se colapsa en una línea horizontal, como una tele al apagarse
 *            (y al volver, la línea se abre).
 * `out()` cubre la pantalla y `in()` la descubre; ambas devuelven una promesa.
 */
export class Transition {
  /** @param {HTMLElement} root Contenedor #ui. */
  constructor(root) {
    this.el = document.createElement('div');
    this.el.className = 'transition';
    this.fade = this.add('transition-fade');
    this.top = this.add('transition-panel transition-top');
    this.bottom = this.add('transition-panel transition-bottom');
    this.line = this.add('transition-line');
    root.appendChild(this.el);
  }

  add(className) {
    const node = document.createElement('div');
    node.className = className;
    this.el.appendChild(node);
    return node;
  }

  /** Cubre la pantalla de negro. */
  async out(style = 'fade') {
    this.show(style);
    if (style === 'tv') {
      await this.run([
        [this.top, [{ transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }], OUT * 0.65, 'ease-in'],
        [this.bottom, [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], OUT * 0.65, 'ease-in'],
      ]);
      await this.run([[this.line, [{ transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(0)', opacity: 1 }], OUT * 0.35, 'ease-in']]);
    } else {
      await this.run([[this.fade, [{ opacity: 0 }, { opacity: 1 }], OUT, 'ease-in']]);
    }
  }

  /** Descubre la pantalla y deja la capa oculta. */
  async in(style = 'fade') {
    this.show(style);
    if (style === 'tv') {
      await this.run([[this.line, [{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1 }], IN * 0.35, 'ease-out']]);
      await this.run([
        [this.line, [{ transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 0 }], IN * 0.65, 'ease-out'],
        [this.top, [{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], IN * 0.65, 'ease-out'],
        [this.bottom, [{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }], IN * 0.65, 'ease-out'],
      ]);
    } else {
      await this.run([[this.fade, [{ opacity: 1 }, { opacity: 0 }], IN, 'ease-out']]);
    }
    this.el.style.display = 'none';
  }

  /** Muestra solo las capas del estilo pedido. */
  show(style) {
    this.el.style.display = 'block';
    const tv = style === 'tv';
    this.fade.style.display = tv ? 'none' : 'block';
    for (const node of [this.top, this.bottom, this.line]) node.style.display = tv ? 'block' : 'none';
  }

  /** Lanza varias animaciones a la vez y espera a que todas terminen (se quedan en su estado final). */
  run(animations) {
    return Promise.all(
      animations.map(([node, keyframes, seconds, easing]) => node.animate(keyframes, { duration: seconds * 1000, easing, fill: 'forwards' }).finished)
    );
  }
}
