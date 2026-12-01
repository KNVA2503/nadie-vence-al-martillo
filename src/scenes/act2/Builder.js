import * as THREE from 'three';
import { createAABB } from '../../physics/Collision.js';
import { toonMesh } from '../../render/ToonMaterials.js';

/**
 * Ayudante para armar escenarios con primitivas: cada pieza se agrega a un
 * grupo y, si es sólida, también deja su AABB de colisión (en coordenadas
 * del mundo: el grupo no debe moverse).
 */
export class Builder {
  constructor() {
    this.group = new THREE.Group();
    this.colliders = [];
  }

  /** Caja toon centrada en (cx, cy, cz). */
  box(cx, cy, cz, sx, sy, sz, color, { solid = false, cast = true, outline = 0.03, emissive, emissiveIntensity } = {}) {
    const mesh = toonMesh(new THREE.BoxGeometry(sx, sy, sz), color, { outline, cast, emissive, emissiveIntensity });
    mesh.position.set(cx, cy, cz);
    this.group.add(mesh);
    if (solid) this.colliders.push(createAABB(cx, cy, cz, sx / 2, sy / 2, sz / 2));
    return mesh;
  }

  /** Cilindro vertical toon (radio superior e inferior iguales por defecto). */
  cylinder(cx, cy, cz, radius, height, color, { segments = 16, topRadius = radius, outline = 0.03, cast = true, emissive, emissiveIntensity } = {}) {
    const mesh = toonMesh(new THREE.CylinderGeometry(topRadius, radius, height, segments), color, { outline, cast, emissive, emissiveIntensity });
    mesh.position.set(cx, cy, cz);
    this.group.add(mesh);
    return mesh;
  }

  /** Agrega una colisión sin malla (por ejemplo, el volumen de un conjunto). */
  collider(cx, cy, cz, hx, hy, hz) {
    this.colliders.push(createAABB(cx, cy, cz, hx, hy, hz));
  }
}
