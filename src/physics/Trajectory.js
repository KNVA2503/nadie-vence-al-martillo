import { closestPointOnSegment } from './Collision.js';

/**
 * Puntos de la trayectoria balística de un cuerpo lanzado (lógica pura).
 * Usa la misma fórmula que Body.step: p = p0 + v·t + ½·g·t² (sin rozamiento del aire).
 * Se detiene al tocar el suelo (y <= 0) o si `blocked(punto)` devuelve true.
 * @param {{x:number,y:number,z:number}} from Posición inicial.
 * @param {{x:number,y:number,z:number}} velocity Velocidad inicial.
 * @param {number} gravity Aceleración vertical (negativa).
 * @param {object} [o]
 * @param {number} [o.step] Segundos entre puntos.
 * @param {number} [o.maxPoints]
 * @param {(p: object) => boolean} [o.blocked]
 * @returns {{x:number,y:number,z:number}[]}
 */
export function ballisticArc(from, velocity, gravity, { step = 0.04, maxPoints = 40, blocked = null } = {}) {
  const points = [];
  for (let i = 1; i <= maxPoints; i++) {
    const t = i * step;
    const p = {
      x: from.x + velocity.x * t,
      y: from.y + velocity.y * t + 0.5 * gravity * t * t,
      z: from.z + velocity.z * t,
    };
    if (p.y <= 0) {
      points.push({ x: p.x, y: 0.05, z: p.z });
      break;
    }
    if (blocked?.(p)) break;
    points.push(p);
  }
  return points;
}

/**
 * ¿Tapa algo esférico (centro, radio) la vista de la cámara hacia el objetivo?
 * Distancia del centro al segmento cámara→objetivo contra el radio.
 */
export function occludesView(center, radius, camera, target) {
  const q = closestPointOnSegment(center, camera, target);
  return Math.hypot(center.x - q.x, center.y - q.y, center.z - q.z) < radius;
}
