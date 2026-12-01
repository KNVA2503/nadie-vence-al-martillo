import * as THREE from 'three';
import { buildRoom } from '../entities/Room.js';
import { buildManager } from '../entities/CharacterModels.js';
import { ThrowableProp } from '../entities/ThrowableProp.js';
import { ParticleSystem } from '../fx/ParticleSystem.js';
import { PauseMenu } from '../ui/PauseMenu.js';
import { CreditsRoll } from './ending/CreditsRoll.js';

/** Línea de diálogo: aparece en el segundo `at` y dura `ms` milisegundos. */
const LINES = [
  { at: 1, ms: 3200, text: '¿Qué... qué pasó aquí?' },
  { at: 4.5, ms: 3500, text: 'Quiero una explicación. Y que alguien limpie esta sala.' },
];
/** Segundo en que empiezan a subir los créditos. */
const CREDITS_AT = 7.5;
const TV_POINT = { x: 0, y: 1.4, z: -5.5 };

/** Muebles tirados: [tipo, x, z, giro]. */
const WRECKAGE = [['chair', -3, 2, 1.5], ['armchair', 4.5, 3, 0.8], ['table', -5.5, -1, 2.6], ['lamp', 5.5, 0.5, 1.4], ['stool', 2.2, 4.2, 1.2], ['chair', -1.4, -2.6, -1.3]];

/**
 * Final: la luz regresó a la casa. El jefe del parque, con cara de no
 * entender nada, mira la sala destrozada mientras suben los créditos.
 * Al terminar aparece el botón "Fin" que vuelve al menú.
 */
export class EndingScene {
  enter(game) {
    this.game = game;
    game.music.play('menu');
    this.time = 0;
    this.nextLine = 0;
    this.smokeTimer = 0;
    this.finished = false;

    this.threeScene = new THREE.Scene();
    this.threeScene.background = new THREE.Color(0x15121c);
    this.threeScene.fog = new THREE.FogExp2(0x15121c, 0.018);
    this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 80);

    this.buildWreckedRoom();
    this.buildManager();
    this.particles = new ParticleSystem(1500);
    this.threeScene.add(this.particles.points);
    this.menu = new PauseMenu(game.hud.root);
    this.credits = null;
  }

  /** La sala con luz cálida de regreso, muebles volteados y la tele humeando. */
  buildWreckedRoom() {
    this.threeScene.add(buildRoom().group);
    const sun = new THREE.DirectionalLight(0xffe2b0, 1.2);
    sun.position.set(-8, 10, 6);
    this.ceilingLamp = new THREE.PointLight(0xffd9a0, 14, 0, 1.2);
    this.ceilingLamp.position.set(0, 5.5, 1);
    this.threeScene.add(sun, this.ceilingLamp, new THREE.HemisphereLight(0xffe2b0, 0x4a3828, 0.9));

    for (const [kind, x, z, tilt] of WRECKAGE) {
      const prop = new ThrowableProp(kind, x, z);
      prop.group.position.set(x, 0.15, z);
      prop.group.rotation.set(0, x * 0.9, tilt);
      this.threeScene.add(prop.group);
    }
    // Cojines y cascajo regados
    const cushion = new THREE.MeshToonMaterial({ color: 0x7a3b3b });
    for (const [x, z, r] of [[-1.2, 3.4, 0.5], [1.6, 1.4, 2.1], [-6.5, 3.3, 1.2], [3.2, -2.4, 0.2]]) {
      const piece = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 0.7), cushion);
      piece.position.set(x, 0.1, z);
      piece.rotation.y = r;
      this.threeScene.add(piece);
    }
  }

  /** Benson-like en el centro, con un signo de interrogación flotando sobre la cabeza. */
  buildManager() {
    this.manager = buildManager();
    this.manager.group.position.set(0, 0, 1.5);
    this.threeScene.add(this.manager.group);
    this.question = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.questionTexture(), depthTest: false, transparent: true }));
    this.question.position.set(0.75, 1.7, 0.3);
    this.question.scale.setScalar(1);
    this.manager.rig.add(this.question);
  }

  questionTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.font = '900 88px Impact, "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#000';
    ctx.strokeText('?', 64, 68);
    ctx.fillStyle = '#ffd45c';
    ctx.fillText('?', 64, 68);
    return new THREE.CanvasTexture(canvas);
  }

  update(dt) {
    this.time += dt;
    const { hud, input } = this.game;
    const line = LINES[this.nextLine];
    if (line && this.time >= line.at) {
      hud.showMessage(line.text, line.ms);
      this.nextLine++;
    }
    if (!this.credits && this.time >= CREDITS_AT) this.credits = new CreditsRoll(hud.root, () => this.showFin());
    if (this.credits && input.justPressed('confirm')) this.credits.skip();

    this.animateManager();
    this.animateRoom(dt);
    this.moveCamera();
    this.particles.update(dt);
  }

  /** Confundido: mueve la cabeza de lado a lado, se rasca la cabeza y el otro brazo en la cintura. */
  animateManager() {
    const t = this.time;
    const { rig, parts } = this.manager;
    rig.rotation.y = Math.sin(t * 1.4) * 0.4;
    rig.rotation.z = Math.sin(t * 0.7) * 0.05;
    parts.rightArm.rotation.x = -2.5 + Math.sin(t * 7) * 0.12;
    parts.rightArm.rotation.z = 0.35;
    parts.leftArm.rotation.x = -0.2;
    parts.leftArm.rotation.z = -0.7;
    const pop = 1 + Math.sin(t * 3) * 0.08;
    this.question.position.y = 1.7 + Math.sin(t * 2.2) * 0.08;
    this.question.scale.setScalar(pop);
  }

  /** Foco que titila, humo y chispas de la tele rota, y polvo en el aire. */
  animateRoom(dt) {
    this.ceilingLamp.intensity = 14 + Math.sin(this.time * 23) * 1.5 + (Math.random() < 0.03 ? -8 : 0);
    this.smokeTimer -= dt;
    if (this.smokeTimer > 0) return;
    this.smokeTimer = 0.18;
    this.particles.emit({ position: TV_POINT, count: 1, speed: 0.7, spread: 0.2, color: 0x4a4a54, life: 2.8, gravity: 0.4, size: 0.5 });
    if (Math.random() < 0.18) {
      this.particles.emit({ position: TV_POINT, count: 9, speed: 3.2, spread: 0.6, direction: { x: 0, y: 0.4, z: 1 }, color: 0xffb040, life: 0.7, gravity: -9, size: 0.012, shape: 'spark' });
    }
    this.particles.emit({ position: { x: (Math.random() - 0.5) * 12, y: 1 + Math.random() * 3, z: (Math.random() - 0.5) * 10 }, count: 1, speed: 0.1, color: 0xffe2b0, life: 7, gravity: 0.01, size: 0.03 });
  }

  /** Cámara que se acerca despacio a Benson; él queda a la izquierda para dejar sitio a los créditos. */
  moveCamera() {
    const t = Math.min(this.time, 30);
    this.camera.position.set(Math.sin(t * 0.12) * 1.2 + 0.5, 2.1, 7.6 - t * 0.09);
    this.camera.lookAt(1.6, 1.4, 1.5);
  }

  /** Terminaron los créditos: título y botón "Fin" para volver al menú. */
  showFin() {
    if (this.finished) return;
    this.finished = true;
    this.menu.show({
      title: 'Gracias por jugar',
      subtitle: 'Nadie vence al Martillo... salvo unos muebles bien lanzados.',
      buttons: [{ label: 'Fin', onClick: () => this.game.switchScene('menu') }],
    });
    this.menu.el.classList.add('retro');
  }

  exit() {
    this.credits?.dispose();
    this.particles.dispose();
    this.menu.hide();
  }
}
