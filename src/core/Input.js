import { DragLook, keyLook } from './inputFallback.js';

/**
 * Entrada unificada: traduce teclado, ratón (con pointer lock) y control
 * (Gamepad API) a ACCIONES. El resto del juego solo lee acciones:
 * move, look, jump, attack, kick, grab, roll, interact, pause, confirm.
 *
 * Captura del ratón y respaldo: el primer clic con el ratón libre SOLO captura
 * (no golpea; así no hay un puñetazo no deseado). Si el navegador no concede el
 * bloqueo (solicitud rechazada, error, sin soporte o sin respuesta en
 * LOCK_TIMEOUT_MS), ese mismo clic se convierte en 'attack' y, mientras no haya
 * bloqueo, cada clic ataca/lanza. Sin bloqueo la cámara se mueve con arrastre
 * (botón derecho, o izquierdo más allá de unos píxeles) y con Q/R o las flechas.
 */

const KEY_ACTIONS = {
  Space: 'jump',
  KeyJ: 'attack',
  KeyK: 'kick',
  Enter: 'confirm',
  KeyE: 'grab',
  ShiftLeft: 'roll',
  ShiftRight: 'roll',
  Escape: 'pause',
};

/** Botones del control estándar: A, B, X, Y, Start (B sirve de rodar y de patada). */
const PAD_ACTIONS = { 0: ['jump'], 1: ['roll', 'kick'], 2: ['attack'], 3: ['grab'], 9: ['pause'] };

const MOUSE_SENSITIVITY = 0.0024;
const PAD_LOOK_SPEED = 2.6;
const DEADZONE = 0.18;
/** Espera máxima de la respuesta al pedir el bloqueo antes de darlo por fallido. */
const LOCK_TIMEOUT_MS = 400;

export class Input {
  /** @param {HTMLCanvasElement} canvas Elemento sobre el que se captura el ratón. */
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.held = new Set();
    this.pressed = new Set();
    this.move = { x: 0, y: 0 };
    this.look = { x: 0, y: 0 };
    this.padButtons = [];
    this.expectUnlock = false;
    /** true tras un intento de bloqueo fallido: los clics atacan directamente. */
    this.lockUnavailable = false;
    /** Hay un clic esperando saber si el bloqueo se concede. */
    this.pendingCapture = false;
    this.wasLocked = false;
    this.drag = new DragLook();
    /** Acciones de un solo cuadro (clics sintéticos): se sueltan en endFrame. */
    this.tapped = new Set();
    /** Escenas sin cámara libre (Acto 1): el clic izquierdo ataca sin capturar el ratón. */
    this.clickAttacks = false;

    window.addEventListener('keydown', (e) => this.onKey(e, true));
    window.addEventListener('keyup', (e) => this.onKey(e, false));
    canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
    window.addEventListener('mouseup', (e) => this.onMouseUp(e));
    window.addEventListener('mousemove', (e) => this.onMouseMove(e));
    document.addEventListener('pointerlockchange', () => this.onLockChange());
    document.addEventListener('pointerlockerror', () => this.onLockFailed());
    window.addEventListener('blur', () => this.clear());
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  get isLocked() {
    return document.pointerLockElement === this.canvas;
  }

  /** Pide el bloqueo sin que un clic dependa de él (p. ej. al entrar a la escena). */
  lockPointer() {
    if (!this.isLocked) Promise.resolve(this.canvas.requestPointerLock?.()).catch(() => {});
  }

  /** Pide el bloqueo por un clic; si no se concede, el clic pasa a ser un ataque. */
  captureWithClick() {
    if (typeof this.canvas.requestPointerLock !== 'function') {
      this.lockUnavailable = true;
      this.tap('attack');
      return;
    }
    this.pendingCapture = true;
    try {
      const result = this.canvas.requestPointerLock();
      if (result && typeof result.catch === 'function') result.catch(() => this.onLockFailed());
    } catch {
      this.onLockFailed();
      return;
    }
    // Algunos navegadores no responden ni con promesa ni con evento de error.
    setTimeout(() => this.pendingCapture && !this.isLocked && this.onLockFailed(), LOCK_TIMEOUT_MS);
  }

  /** El bloqueo no se concedió: activa el modo de respaldo y no pierde el clic pendiente. */
  onLockFailed() {
    // Solo cuenta si fue un clic quien lo pidió (sin gesto del usuario puede fallar en cualquier navegador).
    if (!this.pendingCapture) return;
    this.lockUnavailable = true;
    this.pendingCapture = false;
    this.tap('attack');
  }

  /** Pulsación de un solo cuadro (no queda sostenida aunque ya se soltó el botón). */
  tap(action) {
    this.press(action);
    this.tapped.add(action);
  }

  unlockPointer() {
    if (!this.isLocked) return;
    this.expectUnlock = true;
    document.exitPointerLock();
  }

  /** ¿La acción está sostenida? */
  isDown(action) {
    return this.held.has(action);
  }

  /** ¿La acción se activó en este cuadro? */
  justPressed(action) {
    return this.pressed.has(action);
  }

  /** Lee los dispositivos y recalcula move/look. Se llama una vez por cuadro. */
  update(dt) {
    const pad = this.readGamepad(dt);
    const keyTurn = keyLook(this.keys, dt);
    let x = (this.keys.has('KeyD') ? 1 : 0) - (this.keys.has('KeyA') ? 1 : 0);
    let y = (this.keys.has('KeyW') ? 1 : 0) - (this.keys.has('KeyS') ? 1 : 0);
    x += pad.moveX;
    y += pad.moveY;
    const len = Math.hypot(x, y);
    this.move.x = len > 1 ? x / len : x;
    this.move.y = len > 1 ? y / len : y;
    this.look.x += pad.lookX + keyTurn.x;
    this.look.y += pad.lookY + keyTurn.y;
  }

  /** Entrega y reinicia el giro de cámara acumulado en el cuadro. */
  consumeLook() {
    const out = { x: this.look.x, y: this.look.y };
    this.look.x = 0;
    this.look.y = 0;
    return out;
  }

  /** Se llama al final del cuadro: olvida las pulsaciones puntuales. */
  endFrame() {
    this.pressed.clear();
    for (const action of this.tapped) this.release(action);
    this.tapped.clear();
  }

  press(action) {
    if (!this.held.has(action)) this.pressed.add(action);
    this.held.add(action);
  }

  release(action) {
    this.held.delete(action);
  }

  clear() {
    this.keys.clear();
    this.held.clear();
  }

  onKey(e, down) {
    if (e.code === 'Tab' || e.code === 'Space') e.preventDefault();
    if (down) this.keys.add(e.code);
    else this.keys.delete(e.code);
    const action = KEY_ACTIONS[e.code];
    if (!action) return;
    if (down && !e.repeat) this.press(action);
    else if (!down) this.release(action);
  }

  onMouseDown(e) {
    if (this.clickAttacks) {
      if (e.button === 0) this.press('attack');
      return;
    }
    if (!this.isLocked) this.drag.begin(e.button);
    if (e.button !== 0) return;
    if (this.isLocked) {
      this.press('attack');
    } else if (this.lockUnavailable) {
      // Sin bloqueo disponible el clic siempre ataca (y se reintenta capturar).
      this.press('attack');
      this.lockPointer();
    } else {
      // El primer clic solo captura el ratón; los siguientes golpean o lanzan.
      this.captureWithClick();
    }
  }

  onMouseUp(e) {
    this.drag.end(e.button);
    if (e.button === 0) this.release('attack');
  }

  onMouseMove(e) {
    if (this.isLocked) {
      this.look.x += e.movementX * MOUSE_SENSITIVITY;
      this.look.y += e.movementY * MOUSE_SENSITIVITY;
    } else if (this.drag.move(e.movementX, e.movementY)) {
      // Respaldo sin bloqueo: arrastrar gira la cámara.
      this.look.x += e.movementX * MOUSE_SENSITIVITY;
      this.look.y += e.movementY * MOUSE_SENSITIVITY;
    }
  }

  /** Si el jugador suelta el ratón con Esc (no lo hizo el juego), se pide pausa: con el ratón capturado Esc no genera keydown. */
  onLockChange() {
    if (this.isLocked) {
      this.pendingCapture = false;
      this.lockUnavailable = false;
      this.wasLocked = true;
      return;
    }
    // Un cambio sin haber estado bloqueado es un intento fallido (algunos navegadores lo notifican así): no es una pausa.
    if (!this.wasLocked) return;
    this.wasLocked = false;
    if (this.expectUnlock) this.expectUnlock = false;
    else this.pressed.add('pause');
  }

  readGamepad(dt) {
    const out = { moveX: 0, moveY: 0, lookX: 0, lookY: 0 };
    const pad = navigator.getGamepads?.().find((p) => p && p.connected);
    if (!pad) return out;
    const dz = (v) => (Math.abs(v) < DEADZONE ? 0 : v);
    out.moveX = dz(pad.axes[0]);
    out.moveY = -dz(pad.axes[1]);
    out.lookX = dz(pad.axes[2]) * PAD_LOOK_SPEED * dt;
    out.lookY = dz(pad.axes[3]) * PAD_LOOK_SPEED * dt;
    for (const [index, actions] of Object.entries(PAD_ACTIONS)) {
      const down = pad.buttons[index]?.pressed ?? false;
      for (const action of actions) {
        if (down && !this.padButtons[index]) this.press(action);
        if (!down && this.padButtons[index]) this.release(action);
      }
      this.padButtons[index] = down;
    }
    return out;
  }
}
