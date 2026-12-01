import * as THREE from 'three';
import { buildRoom } from '../../entities/Room.js';
import { buildBlueJay, buildCritter, put } from '../../entities/CharacterModels.js';
import { toonMesh } from '../../render/ToonMaterials.js';
import { ParticleSystem } from '../../fx/ParticleSystem.js';
import { TvGlow } from './TvGlow.js';

/** Pantalla de la tele de la sala (16:9) y posición de las chispas. */
const SCREEN_W = 1.2;
const SCREEN_H = (SCREEN_W * 9) / 16;
const SCREEN_Z = -5.49;
const SPARK_POINT = { x: 0, y: 1.4, z: -5.4 };

/**
 * Tomas de cámara. La primera está detrás del sillón, un poco arriba, mirando
 * por encima de los hombros de Mordecai y Rigby hacia la tele; la segunda
 * queda pegada a la pantalla y la llena.
 */
const COUCH_SHOT = { pos: new THREE.Vector3(-6.9, 2.7, 6.5), look: new THREE.Vector3(0.4, 0.9, -0.4), fov: 58 };
const SCREEN_SHOT = { pos: new THREE.Vector3(0, 1.4, SCREEN_Z + 0.72), look: new THREE.Vector3(0, 1.4, -6), fov: 50 };
/** Cuánto sube la cámara a mitad del recorrido para pasar por encima de las cabezas. */
const DOLLY_ARC = 0.35;

/** Luz de la tele: intensidad base y por brillo de la imagen. */
const GLOW_BASE = 14;
const GLOW_GAIN = 85;

/** Posiciones (x) de los dos personajes en el sillón. */
const SEATS = { mordecai: -4.75, rigby: -3.2 };

const tmp = new THREE.Vector3();
const tmpColor = new THREE.Color();

/**
 * La sala de noche del encuadre: Mordecai y Rigby en el sillón con los
 * controles, la tele con la imagen del arcade (textura del render target),
 * chispas cuando se descompone y los gritos finales. La sala se ilumina sobre
 * todo con la propia tele (color y brillo siguen la imagen) más un poco de luna.
 */
export class LivingRoomStage {
  /** @param {THREE.Texture} screenTexture Imagen del arcade 320x180. */
  constructor(screenTexture) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x03040a);
    this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.05, 60);

    const room = buildRoom();
    this.scene.add(room.group);
    this.screen = new THREE.Mesh(
      new THREE.PlaneGeometry(SCREEN_W, SCREEN_H),
      new THREE.MeshBasicMaterial({ map: screenTexture, toneMapped: false })
    );
    this.screen.position.set(0, 1.4, SCREEN_Z);
    this.scene.add(this.screen);

    this.buildLights();
    this.glow = new TvGlow(screenTexture);
    this.glowColor = new THREE.Color(0x4a7fd0);
    this.glowLevel = 0.3;

    this.mordecai = buildBlueJay();
    this.rigby = buildCritter({ fur: 0x8a5a3c, belly: 0xe8d8c0, accent: 0x2a1a14 });
    this.seat(this.mordecai, SEATS.mordecai, 0.1);
    this.seat(this.rigby, SEATS.rigby, 0.3);
    this.scene.add(this.mordecai.group, this.rigby.group);

    this.particles = new ParticleSystem(1200);
    this.scene.add(this.particles.points);
    this.time = 0;
    this.sparkTime = 0;
    this.on = true;
    this.shouting = false;
    this.shot(0);
  }

  /** Luz principal de la tele, luna por la ventana y un relleno tenue para que se lea la sala. */
  buildLights() {
    this.tvLight = new THREE.PointLight(0x7fd0ff, GLOW_BASE, 0, 1);
    this.tvLight.position.set(0, 1.7, -4.3);
    const moon = new THREE.DirectionalLight(0x6f8fe0, 1.8);
    moon.position.set(-9, 6, 1);
    this.scene.add(this.tvLight, moon, new THREE.HemisphereLight(0x39508f, 0x1a1020, 1.1));
  }

  /** Sienta al personaje en el sillón con las manos en un control, mirando hacia la tele. */
  seat({ group, parts }, x, y) {
    group.position.set(x, y, 4.75);
    // Gira un poco hacia la tele, que queda a un lado del sillón
    group.rotation.y = Math.PI - Math.atan2(-x, 10.25) * 0.8;
    parts.leftLeg.rotation.x = -Math.PI / 2;
    parts.rightLeg.rotation.x = -Math.PI / 2;
    for (const arm of [parts.leftArm, parts.rightArm]) {
      arm.rotation.x = -1.1;
      put(arm, toonMesh(new THREE.BoxGeometry(0.2, 0.06, 0.12), 0x1c1c24, { outline: 0.01 }), 0, -0.4, 0.05);
    }
  }

  /** Cámara en la toma interpolada: 0 = detrás del sillón, 1 = pegada a la pantalla. */
  shot(t) {
    this.camera.position.lerpVectors(COUCH_SHOT.pos, SCREEN_SHOT.pos, t);
    this.camera.position.y += Math.sin(t * Math.PI) * DOLLY_ARC;
    // Un leve vaivén de cámara en mano mientras se está en el sillón
    const sway = 1 - t;
    this.camera.position.x += Math.sin(this.time * 0.7) * 0.06 * sway;
    this.camera.position.y += Math.sin(this.time * 0.9 + 1) * 0.03 * sway;
    this.camera.lookAt(tmp.lerpVectors(COUCH_SHOT.look, SCREEN_SHOT.look, t));
    this.camera.fov = THREE.MathUtils.lerp(COUCH_SHOT.fov, SCREEN_SHOT.fov, t);
    this.camera.updateProjectionMatrix();
  }

  /** Mide la imagen del arcade para la luz de la tele (llamar tras dibujar el arcade). */
  senseScreen(webgl) {
    if (this.on) this.glow.sample(webgl);
  }

  /** La tele se apaga: pantalla negra, sin luz y una tormenta de chispas. */
  powerOff() {
    this.on = false;
    this.screen.visible = false;
    this.sparkTime = 2.2;
    for (let i = 0; i < 7; i++) {
      const at = { x: (Math.random() - 0.5) * SCREEN_W * 0.8, y: 1.4 + (Math.random() - 0.5) * SCREEN_H * 0.8, z: SPARK_POINT.z };
      this.particles.emit({ position: at, count: 34, speed: 3.2, spread: 0.85, direction: { x: 0, y: 0.35, z: 0.5 }, color: 0xffa83c, life: 0.9, gravity: -7, size: 0.009, shape: 'spark' });
    }
    this.particles.emit({ position: SPARK_POINT, count: 30, speed: 4, spread: 0.6, direction: { x: 0, y: 0.3, z: 1 }, color: 0x7fe6ff, life: 0.7, gravity: -4, size: 0.009, shape: 'spark' });
  }

  /** Mordecai y Rigby se paran y gritan con los brazos arriba. */
  shout() {
    this.shouting = true;
    for (const { group, rig, parts } of [this.mordecai, this.rigby]) {
      group.position.set(group.position.x, 0, 3.4);
      rig.rotation.set(0, 0, 0);
      parts.leftLeg.rotation.x = 0;
      parts.rightLeg.rotation.x = 0;
      parts.leftArm.rotation.x = Math.PI;
      parts.rightArm.rotation.x = Math.PI;
    }
  }

  update(dt) {
    this.time += dt;
    if (this.on) this.updateGlow(dt);
    else this.flashSparks();
    if (this.shouting) {
      this.mordecai.group.position.y = Math.abs(Math.sin(this.time * 9)) * 0.3;
      this.rigby.group.position.y = Math.abs(Math.sin(this.time * 9 + 1)) * 0.3;
    } else {
      this.animateGamers();
    }

    this.sparkTime = Math.max(0, this.sparkTime - dt);
    if (this.sparkTime > 0 && Math.random() < dt * 16 * this.sparkTime) {
      const at = { x: (Math.random() - 0.5) * SCREEN_W * 0.8, y: 1.4 + (Math.random() - 0.5) * SCREEN_H * 0.8, z: SPARK_POINT.z };
      this.particles.emit({ position: at, count: 8, speed: 2.6, spread: 0.85, direction: { x: 0, y: 0.4, z: 0.5 }, color: 0xffa83c, life: 0.7, gravity: -8, size: 0.009, shape: 'spark' });
    }
    this.particles.update(dt);
  }

  /** Tras apagarse, la luz de la tele es solo el destello naranja de las chispas. */
  flashSparks() {
    this.tvLight.color.setHex(0xff9a3a);
    this.tvLight.intensity = this.sparkTime > 0 ? Math.random() * 45 * Math.min(1, this.sparkTime) : 0;
  }

  /** La luz de la tele toma el color y el brillo de la imagen, con el titileo de un tubo CRT. */
  updateGlow(dt) {
    const { r, g, b } = this.glow.color;
    const level = Math.max(r, g, b);
    const follow = 1 - Math.exp(-dt * 14);
    // El tono se conserva (se normaliza); el brillo mueve la intensidad
    tmpColor.setRGB(r, g, b).multiplyScalar(1 / Math.max(level, 0.05));
    this.glowColor.lerp(tmpColor, follow);
    this.glowLevel += (level - this.glowLevel) * follow;
    const flicker = 1 + Math.sin(this.time * 97) * 0.05 + Math.sin(this.time * 41) * 0.06 + (Math.random() - 0.5) * 0.08;
    this.tvLight.color.copy(this.glowColor).lerp(tmpColor.set(0xffffff), 0.25);
    this.tvLight.intensity = (GLOW_BASE + this.glowLevel * GLOW_GAIN) * flicker;
  }

  /** Los dedos machacan los botones y los cuerpos se inclinan siguiendo la acción. */
  animateGamers() {
    const t = this.time;
    const gamers = [
      { who: this.mordecai, phase: 0, mash: 14, lean: 1.3 },
      { who: this.rigby, phase: 2, mash: 18, lean: 1.9 },
    ];
    for (const { who, phase, mash, lean } of gamers) {
      const { rig, parts } = who;
      parts.leftArm.rotation.x = -1.1 + Math.sin(t * mash + phase) * 0.07;
      parts.rightArm.rotation.x = -1.1 + Math.sin(t * (mash - 3) + phase + 1) * 0.07;
      // Se inclinan hacia adelante y a los lados como si esquivaran en el juego
      rig.rotation.x = 0.12 + Math.sin(t * lean + phase) * 0.07 + Math.max(0, Math.sin(t * 0.8 + phase * 2)) * 0.06;
      rig.rotation.z = Math.sin(t * lean * 0.7 + phase * 3) * 0.1;
    }
  }

  dispose() {
    this.particles.dispose();
    this.glow.dispose();
  }
}
