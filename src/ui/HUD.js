import './ui.css';

/**
 * HUD: capa HTML/CSS sobre el canvas con corazones, barra del jefe,
 * mensajes centrales, indicaciones de acción y textos flotantes.
 */
export class HUD {
  /** @param {HTMLElement} root Contenedor #ui. */
  constructor(root) {
    this.root = root;
    this.timers = {};
    this.hearts = this.create('hud-hearts');
    this.boss = this.create('hud-boss');
    this.boss.innerHTML = '<div class="hud-boss-name"></div><div class="hud-boss-track"><div class="hud-boss-fill"></div></div>';
    this.bossName = this.boss.querySelector('.hud-boss-name');
    this.bossFill = this.boss.querySelector('.hud-boss-fill');
    this.banner = this.create('hud-banner');
    this.message = this.create('hud-message');
    this.prompt = this.create('hud-prompt');
    this.crosshair = this.create('hud-crosshair');
  }

  create(className) {
    const el = document.createElement('div');
    el.className = className;
    this.root.appendChild(el);
    return el;
  }

  /** Limpia todo lo temporal al cambiar de escena. */
  reset() {
    this.hearts.innerHTML = '';
    this.boss.style.display = 'none';
    this.prompt.style.display = 'none';
    this.crosshair.style.display = 'none';
    this.banner.classList.remove('hud-visible');
    this.message.classList.remove('hud-visible');
    this.root.querySelectorAll('.hud-float, .overlay, .hud-scene').forEach((el) => el.remove());
  }

  setHearts(current, max) {
    this.hearts.innerHTML = Array.from({ length: max }, (_, i) =>
      `<span class="${i < current ? 'hud-heart-full' : 'hud-heart-empty'}">&#9829;</span>`
    ).join('');
  }

  showBoss(name) {
    this.bossName.textContent = name;
    this.boss.style.display = 'block';
  }

  hideBoss() {
    this.boss.style.display = 'none';
  }

  setBossHealth(fraction) {
    this.bossFill.style.width = `${Math.max(0, fraction) * 100}%`;
  }

  /** Texto enorme central (por ejemplo, la frase del jefe). */
  showBanner(text, ms = 3000) {
    this.flash(this.banner, 'banner', text, ms);
  }

  /** Mensaje central más discreto. */
  showMessage(text, ms = 2500) {
    this.flash(this.message, 'message', text, ms);
  }

  flash(el, key, text, ms) {
    el.textContent = text;
    el.classList.add('hud-visible');
    clearTimeout(this.timers[key]);
    this.timers[key] = setTimeout(() => el.classList.remove('hud-visible'), ms);
  }

  /** Indicación de acción inferior ("E: agarrar"); null la oculta. */
  setPrompt(text) {
    this.prompt.textContent = text ?? '';
    this.prompt.style.display = text ? 'block' : 'none';
  }

  setCrosshair(visible) {
    this.crosshair.style.display = visible ? 'block' : 'none';
  }

  /** Texto que sube y se desvanece en la posición de pantalla indicada. */
  floatText(text, x, y) {
    const el = this.create('hud-float');
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.addEventListener('animationend', () => el.remove());
  }
}
