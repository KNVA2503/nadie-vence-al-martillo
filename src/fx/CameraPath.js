import * as THREE from 'three';

/**
 * Cámara por keyframes para las cinemáticas. Cada keyframe es
 * { t, pos: Vector3, look: Vector3 }; entre dos keyframes se interpola
 * con suavizado (smoothstep).
 */
export class CameraPath {
  /** @param {{t:number,pos:THREE.Vector3,look:THREE.Vector3}[]} keyframes Ordenados por t. */
  constructor(keyframes) {
    this.keyframes = keyframes;
    this.pos = new THREE.Vector3();
    this.look = new THREE.Vector3();
  }

  get duration() {
    return this.keyframes[this.keyframes.length - 1].t;
  }

  /** Coloca la cámara en el instante t y la hace mirar al punto interpolado. */
  apply(camera, t) {
    const ks = this.keyframes;
    let i = 0;
    while (i < ks.length - 2 && t > ks[i + 1].t) i++;
    const a = ks[i];
    const b = ks[i + 1];
    const u = THREE.MathUtils.clamp((t - a.t) / (b.t - a.t), 0, 1);
    const s = u * u * (3 - 2 * u);
    this.pos.lerpVectors(a.pos, b.pos, s);
    this.look.lerpVectors(a.look, b.look, s);
    camera.position.copy(this.pos);
    camera.lookAt(this.look);
  }
}
