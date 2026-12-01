import * as THREE from 'three';
import { Builder } from './Builder.js';

/** Dónde hay faroles: junto a los senderos, la fuente, el muelle y los edificios. */
const SPOTS = [
  [2.6, 20], [-2.6, 32], [-5, 14], [-19, 17.5], [-21.5, 22], [23.6, 0.2],
  [31.5, -12], [-33.5, -14], [-6, -26], [-10.2, -31], [-3, 50.5],
];
const POLE_HEIGHT = 3.4;
/** Los faroles solo iluminan de verdad los más cercanos: pocas luces fijas = shaders baratos. */
const REAL_LIGHTS = 3;
const LIGHT_COLOR = 0xffc880;
/** Color del foco apagado, de día. */
const BULB_OFF = 0xcfcab8;

/** Textura radial suave (blanco al centro → transparente) para el halo y el charco de luz. */
function glowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.35, 'rgba(255,255,255,0.35)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Faroles del parque: poste con foco, halo y charco de luz en el piso. Se
 * encienden al caer la noche (con parpadeo al prender). Solo los 3 más cercanos
 * al jugador llevan una luz real; el resto se ve por el foco y el halo.
 */
export class LampPosts extends Builder {
  constructor() {
    super();
    this.on = 0;
    this.lit = new THREE.Color();
    const texture = glowTexture();
    this.bulbMaterial = new THREE.MeshBasicMaterial({ color: LIGHT_COLOR, toneMapped: false });
    this.haloMaterial = new THREE.SpriteMaterial({ map: texture, color: LIGHT_COLOR, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
    this.poolMaterial = new THREE.MeshBasicMaterial({ map: texture, color: LIGHT_COLOR, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 });
    this.spots = SPOTS.map(([x, z]) => this.addLamp(x, z));
    this.lights = Array.from({ length: REAL_LIGHTS }, () => {
      const light = new THREE.PointLight(LIGHT_COLOR, 0, 16, 1.5);
      this.group.add(light);
      return light;
    });
  }

  addLamp(x, z) {
    this.cylinder(x, 0.15, z, 0.2, 0.3, 0x2a3430);
    this.cylinder(x, POLE_HEIGHT / 2, z, 0.07, POLE_HEIGHT, 0x2d3a36, { topRadius: 0.055 });
    this.cylinder(x, POLE_HEIGHT + 0.12, z, 0.3, 0.1, 0x2a3430, { segments: 8, topRadius: 0.12 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), this.bulbMaterial);
    bulb.position.set(x, POLE_HEIGHT - 0.12, z);
    const halo = new THREE.Sprite(this.haloMaterial);
    halo.scale.setScalar(2);
    halo.position.copy(bulb.position);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.poolMaterial);
    pool.rotation.x = -Math.PI / 2;
    pool.scale.setScalar(7);
    pool.position.set(x, 0.07, z);
    this.group.add(bulb, halo, pool);
    this.collider(x, 1.7, z, 0.18, 1.7, 0.18);
    return { x, z, head: bulb.position };
  }

  /**
   * @param {number} time Segundos (parpadeo al encender).
   * @param {number} stars Oscuridad del cielo 0..1 (sample.stars de TimeOfDay).
   * @param {{x: number, z: number}} focus Jugador: los faroles más cercanos reciben luz real.
   */
  update(time, stars, focus) {
    this.on = smooth(0.25, 0.55, stars);
    const flicker = this.on < 1 ? 0.75 + 0.25 * Math.sin(time * 37) * Math.sin(time * 11) : 1;
    const level = this.on * flicker;
    this.bulbMaterial.color.setHex(BULB_OFF).lerp(this.lit.setHex(LIGHT_COLOR), level).multiplyScalar(1 + 1.2 * level);
    this.haloMaterial.opacity = 0.5 * level;
    this.poolMaterial.opacity = 0.4 * level;

    const nearest = [...this.spots].sort((a, b) => Math.hypot(a.x - focus.x, a.z - focus.z) - Math.hypot(b.x - focus.x, b.z - focus.z));
    this.lights.forEach((light, i) => {
      light.position.copy(nearest[i].head);
      light.intensity = 22 * level;
    });
  }
}

/** Faroles del parque (ver LampPosts). */
export function buildLampPosts() {
  return new LampPosts();
}
