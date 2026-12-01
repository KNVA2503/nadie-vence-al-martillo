import * as THREE from 'three';
import { SkyDome } from '../../render/SkyDome.js';
import { approachTime, sampleTimeOfDay } from '../../core/TimeOfDay.js';
import { GRADES, mixGrade } from '../../render/ColorGrade.js';

/** Velocidad del cambio de hora (1 = día completo por segundo): el atardecer dura unos segundos. */
const TIME_RATE = 0.12;
const SUN_DISTANCE = 90;
const SHADOW_HALF = 38;

const srgb = (rgb, out) => out.setRGB(rgb[0], rgb[1], rgb[2], THREE.SRGBColorSpace);

/**
 * Ciclo de luz del parque: un solo valor `time` (0 = tarde, 1 = noche) mueve
 * el sol, la luz ambiente, la niebla, el cielo y el etalonaje de color. Es la
 * única luz con sombra y su volumen de sombra sigue al jugador. `sample` guarda
 * los últimos parámetros (el agua, las luciérnagas y los faroles los leen).
 */
export class DayCycle {
  /** @param {THREE.Scene} scene */
  constructor(scene) {
    this.scene = scene;
    this.time = 0;
    this.target = 0;
    this.sample = null;
    /** Ajustes de render de la escena (AO + etalonaje que cambia con la hora). */
    this.look = { ao: true, grade: mixGrade(GRADES.parkDay, GRADES.parkDay, 0) };
    scene.userData.look = this.look;

    this.sun = new THREE.DirectionalLight(0xffffff, 1);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(this.sun.shadow.camera, { left: -SHADOW_HALF, right: SHADOW_HALF, top: SHADOW_HALF, bottom: -SHADOW_HALF, near: 1, far: SUN_DISTANCE * 2 });
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.05;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    this.sky = new SkyDome();
    this.fog = new THREE.Fog(0xffffff, 70, 260);
    scene.fog = this.fog;
    scene.background = new THREE.Color();
    scene.add(this.sun, this.sun.target, this.hemi, this.sky.mesh);
    this.apply(0, new THREE.Vector3());
  }

  /** Mueve la hora hacia `target` y coloca sol y sombra alrededor de `focus` (el jugador). */
  update(dt, focus, camera) {
    this.time = approachTime(this.time, this.target, TIME_RATE, dt);
    this.apply(this.time, focus);
    this.sky.follow(camera);
  }

  apply(time, focus) {
    const s = sampleTimeOfDay(time);
    this.sample = s;
    if (time < 0.5) mixGrade(GRADES.parkDay, GRADES.parkSunset, time * 2, this.look.grade);
    else mixGrade(GRADES.parkSunset, GRADES.parkNight, time * 2 - 1, this.look.grade);
    const d = s.sunDirection;
    // Se redondea la posición de la sombra a metros para que no "nade" al moverse
    const fx = Math.round(focus.x);
    const fz = Math.round(focus.z);
    this.sun.target.position.set(fx, 0, fz);
    this.sun.position.set(fx + d.x * SUN_DISTANCE, d.y * SUN_DISTANCE, fz + d.z * SUN_DISTANCE);
    srgb(s.sunColor, this.sun.color);
    this.sun.intensity = s.sunIntensity;
    srgb(s.hemiSky, this.hemi.color);
    srgb(s.hemiGround, this.hemi.groundColor);
    this.hemi.intensity = s.hemiIntensity;
    srgb(s.fog, this.fog.color);
    srgb(s.fog, this.scene.background);
    this.sky.apply(s);
  }
}
