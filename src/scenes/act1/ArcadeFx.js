import * as THREE from 'three';

const POOL = 48;
const SPARK = new THREE.BoxGeometry(0.2, 0.2, 0.2);

/** Chispas de impacto: cubitos de color plano que vuelan y se encogen (estilo pixel). */
export class ArcadeFx {
  /** @param {THREE.Scene} scene */
  constructor(scene) {
    this.sparks = Array.from({ length: POOL }, () => {
      const mesh = new THREE.Mesh(SPARK, new THREE.MeshBasicMaterial());
      mesh.visible = false;
      scene.add(mesh);
      return { mesh, vel: new THREE.Vector3(), life: 0, maxLife: 0.3 };
    });
    this.next = 0;
  }

  /** Estalla `count` chispas del color dado en (x, y, z). */
  burst(x, y, z, color, count = 6) {
    for (let i = 0; i < count; i++) {
      const s = this.sparks[this.next];
      this.next = (this.next + 1) % POOL;
      s.mesh.position.set(x, y, z);
      s.mesh.material.color.setHex(color);
      s.vel.set((Math.random() - 0.5) * 8, Math.random() * 5 + 1, (Math.random() - 0.5) * 3);
      s.maxLife = 0.25 + Math.random() * 0.2;
      s.life = s.maxLife;
      s.mesh.visible = true;
    }
  }

  update(dt) {
    for (const s of this.sparks) {
      if (s.life <= 0) continue;
      s.life -= dt;
      s.vel.y -= 14 * dt;
      s.mesh.position.addScaledVector(s.vel, dt);
      s.mesh.scale.setScalar(Math.max(0.05, s.life / s.maxLife));
      if (s.life <= 0) s.mesh.visible = false;
    }
  }
}
