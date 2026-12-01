import * as THREE from 'three';
import { ParticleSystem } from '../fx/ParticleSystem.js';
import { PauseMenu } from '../ui/PauseMenu.js';
import { buildCrtTv } from './menu/CrtTv.js';
import { TvScreen } from './menu/TvScreen.js';

const TITLE = 'Nadie Vence al Martillo';
const CREDITS = 'Proyecto académico · Fan game de Un Show Más';
const CONTROLS =
  'WASD mover · Ratón cámara · Espacio saltar · Shift rodar · E hablar / agarrar · Clic golpear / lanzar · Esc pausa · M sonido · Acto 1: J golpe · K patada · E agarrar / lanzar';

/**
 * Pantalla de título: una tele de tubo vieja en un cuarto oscuro, con
 * estática y la cara furiosa de El Martillo parpadeando, la cámara a la
 * deriva y el menú a un lado.
 */
export class MenuScene {
  enter(game) {
    this.game = game;
    game.music.play('menu');
    this.time = 0;
    this.dustTimer = 0;
    this.sparkTimer = 3;

    this.threeScene = new THREE.Scene();
    this.threeScene.background = new THREE.Color(0x020308);
    this.threeScene.fog = new THREE.FogExp2(0x020308, 0.07);
    this.camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 40);

    this.buildRoom();
    this.tvScreen = new TvScreen();
    const tv = buildCrtTv(this.tvScreen.texture);
    this.threeScene.add(tv.group);

    // Luz de la tele: azulada, titila con el brillo de la estática
    this.glow = new THREE.PointLight(0x78b8ff, 30, 0, 1.3);
    this.glow.position.set(0, 2.2, 1.6);
    this.threeScene.add(this.glow, new THREE.HemisphereLight(0x233a66, 0x0a0610, 0.5));

    this.particles = new ParticleSystem(1200);
    this.threeScene.add(this.particles.points);

    this.menu = new PauseMenu(game.hud.root);
    this.showMain();
  }

  /** Cuarto oscuro: piso de duela, pared del fondo con franjas de papel tapiz y una alfombra. */
  buildRoom() {
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshToonMaterial({ color: 0x2a1c14 }));
    floor.rotation.x = -Math.PI / 2;
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), new THREE.MeshToonMaterial({ color: 0x2a3150 }));
    wall.position.set(0, 6, -2.2);
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.MeshToonMaterial({ color: 0x4a2040 }));
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.01, 2.2);
    this.threeScene.add(floor, wall, rug);
    for (let i = -7; i <= 7; i++) {
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 12), new THREE.MeshToonMaterial({ color: 0x232a47 }));
      stripe.position.set(i * 1.1, 6, -2.19);
      this.threeScene.add(stripe);
    }
  }

  /** Menú principal: título con glitch a la izquierda, botones y créditos. */
  showMain() {
    this.present({
      subtitle: CONTROLS,
      buttons: [
        { label: 'Jugar', onClick: () => this.game.switchScene('act1') },
        { label: 'Elegir acto', onClick: () => this.showActs() },
      ],
    });
  }

  /** Submenú para entrar directo a un acto (útil para la demostración). */
  showActs() {
    this.present({
      title: 'Elegir acto',
      buttons: [
        { label: 'Acto 1: El nivel final', onClick: () => this.game.switchScene('act1') },
        { label: 'Acto 2: Arreglar la tele', onClick: () => this.game.switchScene('act2') },
        { label: 'Acto 3: Nadie vence al Martillo', onClick: () => this.game.switchScene('act3') },
        { label: 'Atrás', onClick: () => this.showMain() },
      ],
    });
  }

  /** Muestra un panel con el estilo retro del menú: el título lleva su copia para el glitch. */
  present({ title = TITLE, subtitle = '', buttons }) {
    this.menu.show({ title, subtitle, buttons });
    const { el } = this.menu;
    el.classList.add('retro', 'menu-main');
    const heading = el.querySelector('.overlay-title');
    heading.dataset.text = title;
    heading.classList.add('glitch-title');
    const credits = document.createElement('div');
    credits.className = 'menu-credits';
    credits.textContent = CREDITS;
    el.appendChild(credits);
  }

  update(dt) {
    this.time += dt;
    this.tvScreen.update(dt);

    // Deriva lenta de cámara: la tele queda a la derecha para dejar sitio al menú
    const t = this.time;
    this.camera.position.set(Math.sin(t * 0.13) * 1.3 + 0.5, 1.9 + Math.sin(t * 0.21) * 0.18, 6 + Math.sin(t * 0.09) * 0.5);
    this.camera.lookAt(-0.9 + Math.sin(t * 0.11) * 0.2, 1.7, 0);

    this.glow.intensity = 9 + this.tvScreen.brightness * 60 + this.tvScreen.faceAmount() * 10;
    this.glow.color.setHex(this.tvScreen.faceAmount() > 0.3 ? 0xff7a6a : 0x78b8ff);
    this.emitAmbient(dt);
    this.particles.update(dt);
  }

  /** Motas de polvo en la luz de la tele y, de vez en cuando, chispas por detrás. */
  emitAmbient(dt) {
    this.dustTimer -= dt;
    if (this.dustTimer <= 0) {
      this.dustTimer = 0.25;
      const at = { x: (Math.random() - 0.5) * 5, y: 0.6 + Math.random() * 2.4, z: 0.5 + Math.random() * 3 };
      this.particles.emit({ position: at, count: 1, speed: 0.12, spread: 1, color: 0x6aa8ff, life: 7, gravity: 0.02, size: 0.035 });
    }
    this.sparkTimer -= dt;
    if (this.sparkTimer <= 0) {
      this.sparkTimer = 2.5 + Math.random() * 4;
      this.particles.emit({ position: { x: 1.1, y: 1.0, z: -0.7 }, count: 14, speed: 3, spread: 0.6, direction: { x: 0.3, y: 1, z: 0.2 }, color: 0xffb040, life: 0.8, gravity: -8, size: 0.012, shape: 'spark' });
    }
  }

  exit() {
    this.particles.dispose();
    this.tvScreen.dispose();
    this.menu.hide();
  }
}
