import * as THREE from 'three';
import { CRTPass } from '../render/CRTPass.js';
import { GlitchPass } from '../render/GlitchPass.js';
import { RetroPipeline } from '../render/RetroPipeline.js';
import { easeInOutCubic, clamp01 } from '../fx/Easing.js';
import { PauseMenu } from '../ui/PauseMenu.js';
import { ArcadeGame } from './act1/ArcadeGame.js';
import { LivingRoomStage } from './act1/LivingRoomStage.js';
import { ScreenView } from './act1/ScreenView.js';

/** Duración (s) de cada fase del acto. */
const T = { couch: 2.6, dolly: 3, cut: 0.5, freeze: 0.8, glitch: 2, blackout: 1.2, pullback: 2.8, shout: 2.4 };
/** "Tiempo jugado" con el que arranca el reloj de la sala (19:59:47). */
const START_SECONDS = 19 * 3600 + 59 * 60 + 47;

/** Fuerza del bloom durante el Acto 1 (en los demás actos es 0.5). */
const BLOOM_STRENGTH = 0.15;

const pad = (n) => String(n).padStart(2, '0');

/**
 * Acto 1: el juego dentro de la tele. Fases:
 *   couch → dolly → cut → play → freeze → glitch → blackout → pullback → shout (→ Acto 2)
 * El arcade se dibuja cada cuadro en un render target 320x180 con paleta de 8 bits;
 * ese objetivo es la pantalla de la tele (vista 'room') o se amplía a pantalla
 * completa con el pase CRT (vista 'screen').
 */
export class Act1Arcade {
  enter(game) {
    this.game = game;
    const { renderer, input, hud, audio } = game;

    this.pipeline = new RetroPipeline();
    this.arcade = new ArcadeGame({ audio, onTwist: () => this.startTwist(), onGameOver: () => game.switchScene('menu') });
    this.stage = new LivingRoomStage(this.pipeline.texture);
    this.screenView = new ScreenView(this.pipeline.texture);

    this.crt = new CRTPass();
    this.glitch = new GlitchPass();
    renderer.addPass(this.crt);
    renderer.addPass(this.glitch);
    // Los colores del arcade ya son los de la paleta: sin curva de tonos encima
    this.savedToneMapping = renderer.webgl.toneMapping;
    renderer.webgl.toneMapping = THREE.NoToneMapping;
    // El brillo de fósforo ya lo da el CRT: el bloom solo queda como un halo leve
    this.savedBloom = renderer.bloom.strength;
    renderer.bloom.strength = BLOOM_STRENGTH;
    input.clickAttacks = true;

    this.menu = new PauseMenu(hud.root);
    this.clock = hud.create('hud-scene act1-clock');
    this.skipHint = hud.create('hud-scene act1-skip');
    this.skipHint.textContent = 'Enter o clic: saltar';
    this.clockSeconds = START_SECONDS;

    game.music.play('arcade');
    this.view = 'room';
    this.mode = 'couch';
    this.timer = 0;
    this.paused = false;
    this.cutSwapped = false;
    this.lastZap = 0;
    this.updateClock(0);
  }

  /** Escena y cámara que dibuja el Game este cuadro. */
  get threeScene() {
    return this.view === 'screen' ? this.screenView.scene : this.stage.scene;
  }

  get camera() {
    return this.view === 'screen' ? this.screenView.camera : this.stage.camera;
  }

  update(dt) {
    const { input } = this.game;
    if (input.justPressed('pause') && this.mode === 'play') this.togglePause();
    if (this.paused) return;

    this.timer += dt;
    this.crt.update(dt);
    // Mientras se ve en la tele (antes de jugar) el arcade corre solo, sin control
    if (this.mode === 'couch' || this.mode === 'dolly' || this.mode === 'cut') this.arcade.update(dt);
    switch (this.mode) {
      case 'couch': this.updateCouch(); break;
      case 'dolly': this.updateDolly(); break;
      case 'cut': this.updateCut(dt); break;
      case 'play': this.arcade.update(dt, this.readIntent()); break;
      case 'freeze': this.updateFreeze(); break;
      case 'glitch': this.updateGlitch(dt); break;
      case 'blackout': this.updateBlackout(); break;
      case 'pullback': this.updatePullback(); break;
      case 'shout': if (this.timer > T.shout) this.game.switchScene('act2', 'tv'); break;
    }
    this.stage.update(dt);
    if (this.mode === 'couch' || this.mode === 'dolly') this.updateClock(dt);
    if (this.view === 'screen' || this.mode === 'couch' || this.mode === 'dolly' || this.mode === 'cut') this.renderArcade();
    this.syncView();
  }

  /** Intención de juego a partir de las acciones de Input. */
  readIntent() {
    const { input } = this.game;
    return {
      moveX: input.move.x,
      moveZ: -input.move.y,
      punch: input.justPressed('attack'),
      kick: input.justPressed('kick'),
      jump: input.justPressed('jump'),
      grab: input.justPressed('grab'),
      confirm: input.justPressed('confirm'),
    };
  }

  setMode(mode) {
    this.mode = mode;
    this.timer = 0;
  }

  wantsSkip() {
    const { input } = this.game;
    return input.justPressed('confirm') || input.justPressed('attack');
  }

  // ---- Encuadre en la sala ----

  updateCouch() {
    this.stage.shot(0);
    if (this.wantsSkip()) this.startCut();
    else if (this.timer > T.couch) this.setMode('dolly');
  }

  updateDolly() {
    this.stage.shot(easeInOutCubic(clamp01(this.timer / T.dolly)));
    if (this.timer > T.dolly || this.wantsSkip()) this.startCut();
  }

  /** Corte glitcheado de la sala a la pantalla completa. */
  startCut() {
    this.stage.shot(1);
    this.setMode('cut');
    this.cutSwapped = false;
    this.clock.remove();
    this.skipHint.remove();
    this.game.audio.play('zap');
  }

  updateCut(dt) {
    const k = clamp01(this.timer / T.cut);
    this.glitch.set(Math.sin(k * Math.PI) * 0.9, dt);
    if (k >= 0.5 && !this.cutSwapped) {
      this.cutSwapped = true;
      this.view = 'screen';
    }
    if (k >= 1) {
      this.glitch.set(0, dt);
      this.arcade.begin();
      this.game.input.consumeLook();
      this.setMode('play');
    }
  }

  updateClock(dt) {
    this.clockSeconds += dt;
    const s = Math.floor(this.clockSeconds);
    this.clock.textContent = `Tiempo jugado: ${pad(Math.floor(s / 3600) % 100)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
  }

  // ---- El giro ----

  /** El Martillo quedó a un golpe: la imagen se congela. */
  startTwist() {
    this.setMode('freeze');
    this.game.audio.play('clang');
  }

  updateFreeze() {
    if (this.timer > T.freeze) {
      this.setMode('glitch');
      this.lastZap = 0;
    }
  }

  /** El glitch se intensifica sobre la imagen congelada hasta que se corta. */
  updateGlitch(dt) {
    const k = clamp01(this.timer / T.glitch);
    this.glitch.set(0.3 + 0.7 * k * k, dt);
    if (this.timer - this.lastZap > 0.35) {
      this.lastZap = this.timer;
      this.game.audio.play('zap');
    }
    if (k >= 1) this.startBlackout();
  }

  /** La tele echa chispas y se apaga: vuelve la sala, pegada a la pantalla. */
  startBlackout() {
    this.view = 'room';
    this.glitch.set(0, 0);
    this.stage.shot(1);
    this.stage.powerOff();
    this.game.audio.play('slam');
    this.setMode('blackout');
  }

  updateBlackout() {
    if (this.timer > T.blackout) {
      this.stage.shout();
      this.game.hud.showBanner('¡NOOO! ¡LA TELE!', 4200);
      this.setMode('pullback');
    }
  }

  updatePullback() {
    this.stage.shot(1 - easeInOutCubic(clamp01(this.timer / T.pullback)));
    if (this.timer > T.pullback) this.setMode('shout');
  }

  // ---- Dibujo ----

  renderArcade() {
    const { world, hud } = this.arcade;
    const { webgl } = this.game.renderer;
    this.pipeline.render(webgl, world.scene, world.camera, hud.scene, hud.camera);
    this.stage.senseScreen(webgl);
  }

  /** Activa el CRT solo a pantalla completa y mantiene el aspecto de las cámaras. */
  syncView() {
    this.crt.enabled = this.view === 'screen';
    const aspect = window.innerWidth / window.innerHeight;
    if (this.stage.camera.aspect !== aspect) {
      this.stage.camera.aspect = aspect;
      this.stage.camera.updateProjectionMatrix();
    }
    this.screenView.fit(aspect);
  }

  togglePause() {
    this.paused = !this.paused;
    if (!this.paused) {
      this.menu.hide();
      return;
    }
    this.menu.show({
      title: 'Pausa',
      buttons: [
        { label: 'Continuar', onClick: () => this.togglePause() },
        { label: 'Menú principal', onClick: () => this.game.switchScene('menu') },
      ],
    });
  }

  exit() {
    const { renderer, input } = this.game;
    renderer.removePass(this.crt);
    renderer.removePass(this.glitch);
    renderer.webgl.toneMapping = this.savedToneMapping;
    renderer.bloom.strength = this.savedBloom;
    input.clickAttacks = false;
    this.menu.hide();
    this.stage.dispose();
    this.arcade.hud.dispose();
    this.pipeline.dispose();
  }
}
