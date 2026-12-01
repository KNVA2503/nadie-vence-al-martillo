import * as THREE from 'three';
import { MINIMAP_LAYER } from '../../render/Minimap.js';

const MARKER_HEIGHT = 80;

/** Triángulo plano (acostado sobre el suelo) con la punta hacia -z. */
function arrowGeometry(size) {
  const shape = new THREE.Shape();
  shape.moveTo(0, size * 1.3);
  shape.lineTo(size, -size);
  shape.lineTo(0, -size * 0.5);
  shape.lineTo(-size, -size);
  shape.closePath();
  const geometry = new THREE.ShapeGeometry(shape);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

/** Disco plano para el marcador del objetivo. */
function ringGeometry(inner, outer) {
  const geometry = new THREE.RingGeometry(inner, outer, 24);
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

/**
 * Marcadores del minimapa: el jugador (flecha blanca con borde negro) y el
 * objetivo (anillo amarillo que late). Viven en la capa del minimapa, así
 * que la cámara principal no los ve.
 */
export class MapMarkers {
  /** @param {THREE.Scene} scene @param {number} mapRadius Radio del minimapa en metros. */
  constructor(scene, mapRadius) {
    this.edge = mapRadius * 0.86;
    this.player = new THREE.Group();
    const back = new THREE.Mesh(arrowGeometry(3.6), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    const front = new THREE.Mesh(arrowGeometry(2.6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    front.position.y = 0.2;
    this.player.add(back, front);

    this.target = new THREE.Group();
    const material = new THREE.MeshBasicMaterial({ color: 0xffd45c });
    this.target.add(
      new THREE.Mesh(ringGeometry(3.2, 5.2), new THREE.MeshBasicMaterial({ color: 0x000000 })),
      new THREE.Mesh(ringGeometry(3.6, 4.8), material).translateY(0.2),
      new THREE.Mesh(new THREE.CircleGeometry(2, 16).rotateX(-Math.PI / 2), material).translateY(0.2)
    );
    for (const marker of [this.player, this.target]) {
      marker.traverse((o) => o.layers.set(MINIMAP_LAYER));
      marker.position.y = MARKER_HEIGHT;
      scene.add(marker);
    }
  }

  /**
   * @param {{x:number,z:number}} player
   * @param {number} facing Dirección en que mira el jugador (rotación en Y).
   * @param {{x:number,z:number}|null} target Objetivo actual.
   * @param {number} time Para el latido del objetivo.
   */
  update(player, facing, target, time) {
    this.player.position.set(player.x, MARKER_HEIGHT, player.z);
    this.player.rotation.y = facing + Math.PI;
    this.target.visible = target !== null;
    if (!target) return;
    // Si el objetivo cae fuera del mapa, el marcador se queda pegado al borde
    const dx = target.x - player.x;
    const dz = target.z - player.z;
    const dist = Math.hypot(dx, dz);
    const k = dist > this.edge ? this.edge / dist : 1;
    this.target.position.set(player.x + dx * k, MARKER_HEIGHT, player.z + dz * k);
    this.target.scale.setScalar(1 + Math.sin(time * 5) * 0.12);
  }
}
