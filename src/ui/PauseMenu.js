/**
 * Panel modal HTML con título y botones. Sirve para la pausa, el game over
 * y la pantalla de título.
 */
export class PauseMenu {
  /** @param {HTMLElement} root Contenedor #ui. */
  constructor(root) {
    this.root = root;
    this.el = document.createElement('div');
    this.el.className = 'overlay';
    root.appendChild(this.el);
  }

  get isOpen() {
    return this.el.style.display === 'flex';
  }

  /**
   * @param {object} o
   * @param {string} o.title
   * @param {string} [o.subtitle]
   * @param {{label: string, onClick: () => void}[]} o.buttons
   */
  show({ title, subtitle = '', buttons }) {
    this.el.innerHTML = '';
    this.add('div', 'overlay-title', title);
    if (subtitle) this.add('div', 'overlay-subtitle', subtitle);
    for (const { label, onClick } of buttons) {
      const button = this.add('button', '', label);
      button.addEventListener('click', onClick);
    }
    this.el.style.display = 'flex';
  }

  hide() {
    this.el.style.display = 'none';
  }

  add(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    this.el.appendChild(node);
    return node;
  }
}
