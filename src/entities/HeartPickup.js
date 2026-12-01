import * as THREE from 'three';
import { PLAYER_PARAMS } from '../data/bossParams.js';

/** Corazón 2D dibujado como forma y extruido para que tenga volumen. */
function heartGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(-0.9, 0.1, -0.6, 0.75, 0, 0.35);
  s.bezierCurveTo(0.6, 0.75, 0.9, 0.1, 0, -0.5);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 });
  geo.center();
  return geo;
}

/**
 * Corazón de ayuda: brilla, flota y gira sobre el suelo. Al tocarlo cura 1 corazón.
 * Su brillo es emisivo (sin luces nuevas, para no recompilar los shaders).
 */
export class HeartPickup {
  constructor(x, z) {
    this.group = new THREE.Group();
    this.group.position.set(x, 0, z);
    this.age = 0;
    this.alive = true;
    this.radius = PLAYER_PARAMS.heartPickupRadius;

    this.heartMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff3b5c).multiplyScalar(2.2), toneMapped: false, transparent: true });
    this.heart = new THREE.Mesh(heartGeometry(), this.heartMat);
    this.heart.scale.setScalar(0.8);
    this.group.add(this.heart);

    // Halo aditivo y columna de luz para que se vea desde lejos en la sala oscura
    this.haloMat = new THREE.MeshBasicMaterial({
      color: 0xff6a85, transparent: true, opacity: 0.35, depthWrite: false,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
    });
    this.halo = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 3, 20, 1, true), this.haloMat);
    this.halo.position.y = 1.5;
    this.group.add(this.halo);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.75, 28), this.haloMat);
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.y = 0.06;
    this.group.add(this.ring);
  }

  get position() {
    return this.group.position;
  }

  /** ¿Está el jugador lo bastante cerca para recogerlo? */
  touches(p) {
    return Math.hypot(p.x - this.position.x, p.z - this.position.z) < this.radius;
  }

  update(dt) {
    this.age += dt;
    this.heart.position.y = 1.1 + Math.sin(this.age * 3) * 0.15;
    this.heart.rotation.y += dt * 2;
    const pulse = 0.8 + 0.2 * Math.sin(this.age * 6);
    this.haloMat.opacity = 0.35 * pulse;
    // Parpadea al agotarse su tiempo
    const left = PLAYER_PARAMS.heartLifetime - this.age;
    this.group.visible = left > 5 || Math.floor(this.age * 6) % 2 === 0;
    if (left <= 0) this.alive = false;
  }

  dispose() {
    this.group.removeFromParent();
    this.heart.geometry.dispose();
    this.heartMat.dispose();
    this.halo.geometry.dispose();
    this.ring.geometry.dispose();
    this.haloMat.dispose();
  }
}
