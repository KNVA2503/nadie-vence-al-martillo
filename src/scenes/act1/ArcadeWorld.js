import * as THREE from 'three';
import { HALF_VIEW } from './lanes.js';
import { SECTIONS } from './sections.js';
import { buildParallax, buildSky, buildStages } from './ArcadeStages.js';

/** Inclinación de la cámara ortográfica hacia abajo. */
const TILT = THREE.MathUtils.degToRad(30);
/** Punto del mundo que queda al centro de la pantalla (los pies quedan en el tercio inferior). */
const TARGET_Y = 3;
const DISTANCE = 40;
const SKY_COLOR = 0x000000;

/**
 * Escena del arcade: cámara ortográfica inclinada 30°, decorados de las tres
 * secciones y capas de fondo con parallax que se mueven a distinto ritmo.
 */
export class ArcadeWorld {
  constructor() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(SKY_COLOR);
    const halfH = (HALF_VIEW * 9) / 16;
    this.camera = new THREE.OrthographicCamera(-HALF_VIEW, HALF_VIEW, halfH, -halfH, 0.1, 140);
    this.scene.add(this.camera);

    this.scene.add(new THREE.AmbientLight(0xffffff, 2.3), this.makeSun());
    buildSky(this.camera);
    this.layers = buildParallax(this.scene, SECTIONS.at(-1).xEnd);
    buildStages(this.scene);
    this.setCameraX(SECTIONS[0].xStart + HALF_VIEW);
  }

  makeSun() {
    const sun = new THREE.DirectionalLight(0xffffff, 1.5);
    sun.position.set(-3, 8, 6);
    return sun;
  }

  /** Centra la cámara en x y desplaza las capas de fondo según su factor de parallax. */
  setCameraX(x) {
    this.camera.position.set(x, TARGET_Y + DISTANCE * Math.sin(TILT), DISTANCE * Math.cos(TILT));
    this.camera.lookAt(x, TARGET_Y, 0);
    for (const { group, f } of this.layers) group.position.x = x * f;
  }
}
