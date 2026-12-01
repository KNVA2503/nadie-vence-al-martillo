import { Renderer } from '../render/Renderer.js';
import { Input } from './Input.js';
import { GameAudio } from './Audio.js';
import { HUD } from '../ui/HUD.js';
import { Transition } from '../ui/Transition.js';
import { Music } from './Music.js';

/** Paso máximo de simulación: evita saltos enormes al volver a la pestaña. */
const MAX_DT = 1 / 20;

/**
 * Bucle principal y cambio de escenas.
 * Una escena implementa enter(game) / update(dt) / exit() y expone
 * `threeScene` (THREE.Scene) y `camera` para que el Game la dibuje.
 */
export class Game {
  /** @param {HTMLCanvasElement} canvas */
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new Renderer(canvas);
    this.input = new Input(canvas);
    this.audio = new GameAudio();
    this.music = new Music(this.audio);
    this.hud = new HUD(document.getElementById('ui'));
    this.transition = new Transition(document.getElementById('ui'));
    this.switching = false;
    this.registry = {};
    this.scene = null;
    this.lastTime = 0;

    // El audio solo puede arrancar tras un gesto del usuario; la música espera a eso
    const unlock = () => {
      this.audio.unlock();
      this.music.resume();
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    window.addEventListener('keydown', (e) => {
      if (e.code !== 'KeyM' || e.repeat) return;
      this.hud.showMessage(this.audio.toggleMute() ? 'Sonido: silenciado (M)' : 'Sonido: activado (M)', 1100);
    });
    window.addEventListener('resize', () => this.resize());
  }

  /** Registra las escenas por nombre: { menu: MenuScene, ... }. */
  register(scenes) {
    this.registry = scenes;
  }

  /**
   * Sale de la escena actual y entra en una instancia nueva de la indicada, con
   * transición ('fade' o 'tv'). Se ignora si ya hay un cambio en curso.
   */
  async switchScene(name, style = 'fade') {
    if (this.switching) return;
    this.switching = true;
    await this.transition.out(style);
    this.enterScene(name);
    await this.transition.in(style);
    this.switching = false;
  }

  /** Cambio inmediato de escena (sin transición). */
  enterScene(name) {
    this.scene?.exit();
    this.hud.reset();
    this.scene = new this.registry[name]();
    this.scene.enter(this);
    this.resize();
  }

  start(firstScene) {
    this.enterScene(firstScene);
    this.transition.in();
    requestAnimationFrame((t) => {
      this.lastTime = t;
      this.loop(t);
    });
  }

  loop(now) {
    const dt = Math.min(MAX_DT, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.input.update(dt);
    this.scene.update(dt);
    this.input.endFrame();
    this.renderer.render(this.scene.threeScene, this.scene.camera, dt);
    // Las escenas pueden dibujar encima de la imagen final (minimapa)
    this.scene.renderOverlay?.(this.renderer.webgl);
    requestAnimationFrame((t) => this.loop(t));
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.resize(w, h);
    if (this.scene) {
      this.scene.camera.aspect = w / h;
      this.scene.camera.updateProjectionMatrix();
    }
  }
}
