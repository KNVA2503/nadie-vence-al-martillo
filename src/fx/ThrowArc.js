import * as THREE from 'three';

const MAX_DOTS = 40;

/**
 * Ayuda de puntería: puntos tenues que siguen la trayectoria prevista del
 * mueble que se carga (los calcula ballisticArc con la misma matemática del tiro).
 */
export class ThrowArc {
  constructor(scene) {
    const positions = new Float32Array(MAX_DOTS * 3);
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.material = new THREE.PointsMaterial({
      color: 0xbfefff,
      size: 0.16,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      toneMapped: false,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.points.visible = false;
    scene.add(this.points);
  }

  /** @param {{x:number,y:number,z:number}[]|null} arc Puntos de la trayectoria; null la oculta. */
  set(arc) {
    this.points.visible = !!arc && arc.length > 0;
    if (!this.points.visible) return;
    const attr = this.geometry.attributes.position;
    arc.forEach((p, i) => attr.setXYZ(i, p.x, p.y, p.z));
    this.geometry.setDrawRange(0, arc.length);
    attr.needsUpdate = true;
  }

  dispose() {
    this.points.removeFromParent();
    this.geometry.dispose();
    this.material.dispose();
  }
}
