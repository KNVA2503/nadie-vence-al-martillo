import * as THREE from 'three';
import { toonMesh } from '../render/ToonMaterials.js';

const GLOW = 0xffd45c;

/** Material emisivo de las partes: brilla aunque la escena esté en sombra. */
const glowing = (color) => ({ emissive: color, emissiveIntensity: 0.9 });

/** Modelos de las 4 partes con primitivas, de ~0.8 m, centrados en su origen. */
const BUILDERS = {
  /** Antena de conejo: base, dos varillas en V y una bolita en cada punta. */
  antenna() {
    const g = new THREE.Group();
    const base = toonMesh(new THREE.SphereGeometry(0.22, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x4a4a52, glowing(0x3a3a50));
    base.position.y = -0.3;
    g.add(base);
    for (const side of [-1, 1]) {
      const rod = toonMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 6), 0xd8dde4, { ...glowing(0x9aa4b4), outline: 0.015 });
      rod.position.set(side * 0.22, 0.12, 0);
      rod.rotation.z = -side * 0.5;
      g.add(rod);
      const tip = toonMesh(new THREE.SphereGeometry(0.06, 10, 8), 0xff5a5a, { ...glowing(0xff3030), outline: 0.012 });
      tip.position.set(side * 0.43, 0.52, 0);
      g.add(tip);
    }
    return g;
  },

  /** Bulbo (tubo de vacío): vidrio redondo sobre una base con patitas. */
  bulb() {
    const g = new THREE.Group();
    const glass = toonMesh(new THREE.SphereGeometry(0.28, 16, 12), 0xdff4ff, { emissive: 0x7fd0ff, emissiveIntensity: 0.45, outline: 0.02 });
    glass.scale.y = 1.3;
    glass.position.y = 0.12;
    g.add(glass);
    const base = toonMesh(new THREE.CylinderGeometry(0.2, 0.22, 0.18, 12), 0x3a3a42, glowing(0x303040));
    base.position.y = -0.3;
    g.add(base);
    for (let i = -1; i <= 1; i++) {
      const pin = toonMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 6), 0xd9a441, { outline: 0.01 });
      pin.position.set(i * 0.1, -0.46, 0);
      g.add(pin);
    }
    return g;
  },

  /** Adaptador de cable: cuerpo rectangular con dos clavijas y un cable enrollado. */
  adapter() {
    const g = new THREE.Group();
    const body = toonMesh(new THREE.BoxGeometry(0.5, 0.3, 0.3), 0x2f6ad8, glowing(0x1a40a0));
    g.add(body);
    for (const side of [-1, 1]) {
      const prong = toonMesh(new THREE.BoxGeometry(0.06, 0.2, 0.04), 0xd8dde4, { ...glowing(0x9aa4b4), outline: 0.01 });
      prong.position.set(side * 0.12, 0.25, 0);
      g.add(prong);
    }
    const cable = toonMesh(new THREE.TorusGeometry(0.16, 0.035, 8, 16), 0x111111, { outline: 0.01 });
    cable.position.set(0, -0.05, 0.2);
    g.add(cable);
    return g;
  },

  /** Perilla de canales: disco estriado con una muesca. */
  knob() {
    const g = new THREE.Group();
    const disc = toonMesh(new THREE.CylinderGeometry(0.28, 0.3, 0.2, 18), 0xb8793a, glowing(0x7a4a1a));
    disc.rotation.x = Math.PI / 2;
    g.add(disc);
    const notch = toonMesh(new THREE.BoxGeometry(0.06, 0.4, 0.06), 0xffe9a8, { ...glowing(0xffd45c), outline: 0.01 });
    notch.position.z = 0.12;
    g.add(notch);
    return g;
  },
};

/**
 * Parte de la tele: modelo brillante que gira y flota, con un rayo de luz
 * (cilindro aditivo) para verla desde lejos. La luz puntual la presta
 * `PartLights`, que reparte pocas luces entre las partes cercanas.
 */
export class TvPart {
  /**
   * @param {string} id antenna | bulb | adapter | knob
   * @param {{x:number,y:number,z:number}} spot Posición donde flota.
   */
  constructor(id, spot) {
    this.id = id;
    this.spot = spot;
    this.group = new THREE.Group();
    this.model = BUILDERS[id]();
    this.model.scale.setScalar(1.15);
    this.group.add(this.model);

    this.beamMaterial = new THREE.MeshBasicMaterial({
      color: GLOW, transparent: true, opacity: 0.22, depthWrite: false,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
    });
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 14, 16, 1, true), this.beamMaterial);
    this.beam.position.y = 7 - 0.4;
    this.group.add(this.beam);

    this.group.position.set(spot.x, spot.y, spot.z);
    this.group.visible = false;
    this.time = Math.random() * 6;
    this.active = false;
    /** Escala de aparición (0 → 1 con rebote). */
    this.appear = 0;
  }

  get position() {
    return this.group.position;
  }

  /** Hace visible la parte (con una pequeña animación de aparición). */
  show() {
    this.active = true;
    this.group.visible = true;
  }

  hide() {
    this.active = false;
    this.group.visible = false;
  }

  update(dt) {
    if (!this.active) return;
    this.time += dt;
    this.appear = Math.min(1, this.appear + dt * 2.2);
    this.model.rotation.y = this.time * 1.6;
    this.group.position.y = this.spot.y + Math.sin(this.time * 2.4) * 0.12;
    const pop = 1 + 0.35 * Math.sin(this.appear * Math.PI) * (1 - this.appear);
    this.group.scale.setScalar(Math.max(0.001, this.appear * pop));
    this.beamMaterial.opacity = 0.18 + Math.sin(this.time * 3) * 0.05;
  }

  dispose() {
    this.beam.geometry.dispose();
    this.beamMaterial.dispose();
  }
}

/**
 * Reparte pocas luces puntuales entre las partes activas más cercanas al
 * jugador (un pool fijo en vez de una luz por parte: el costo de iluminación
 * no crece con la cantidad de objetos).
 */
export class PartLights {
  /** @param {THREE.Scene} scene @param {number} [count] Luces del pool. */
  constructor(scene, count = 2) {
    this.lights = Array.from({ length: count }, () => {
      const light = new THREE.PointLight(GLOW, 0, 11, 2);
      scene.add(light);
      return light;
    });
  }

  update(dt, parts, from) {
    const near = parts
      .filter((p) => p.active)
      .sort((a, b) => a.position.distanceToSquared(from) - b.position.distanceToSquared(from));
    this.lights.forEach((light, i) => {
      const part = near[i];
      const goal = part ? 26 : 0;
      light.intensity += (goal - light.intensity) * Math.min(1, dt * 6);
      if (part) light.position.copy(part.position);
    });
  }
}
