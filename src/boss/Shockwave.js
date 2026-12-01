import * as THREE from 'three';

const MAX_RADIUS = 11;
const SPEED = 9;
/** El anillo ocupa de 88 % a 100 % del radio actual (coincide con la geometría). */
const INNER = 0.88;

const geometry = new THREE.RingGeometry(INNER, 1, 56);

/**
 * Onda expansiva del martillazo: un anillo plano que crece sobre el suelo.
 * Daña al jugador si está dentro de la banda del anillo y tocando el piso;
 * saltando (o rodando) se esquiva.
 */
export class Shockwave {
  /** @param {THREE.Vector3} center Centro del impacto (a nivel del suelo). */
  constructor(center) {
    this.center = center.clone();
    this.radius = 0.5;
    this.alive = true;
    this.material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xa8ecff).multiplyScalar(2),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.position.copy(center).setY(0.12);
  }

  update(dt) {
    this.radius += SPEED * dt;
    this.mesh.scale.setScalar(this.radius);
    this.material.opacity = Math.max(0, 1 - this.radius / MAX_RADIUS);
    if (this.radius >= MAX_RADIUS) this.alive = false;
  }

  /** ¿Está el punto dentro de la banda del anillo y en el suelo? */
  hits(position, grounded) {
    if (!grounded) return false;
    const d = Math.hypot(position.x - this.center.x, position.z - this.center.z);
    return d >= this.radius * INNER - 0.3 && d <= this.radius + 0.3;
  }

  dispose() {
    this.material.dispose();
  }
}
