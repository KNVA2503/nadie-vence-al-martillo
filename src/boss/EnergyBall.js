import * as THREE from 'three';
import { sphereVsAabb } from '../physics/Collision.js';

const RADIUS = 0.45;
const LIFETIME = 7;
/** Giro máximo hacia el jugador (rad/s): persigue "un poco", se esquiva rodando. */
const HOMING = 0.9;

const geometry = new THREE.SphereGeometry(RADIUS, 16, 12);
const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x9fe8ff).multiplyScalar(2.5), toneMapped: false });

/**
 * Bola de energía del jefe: esfera brillante con una luz propia (tomada de un
 * grupo fijo de luces para no recompilar shaders) y puntería con ligera persecución.
 */
export class EnergyBall {
  /**
   * @param {THREE.Vector3} origin Posición inicial.
   * @param {THREE.Vector3} target Dónde está el jugador al lanzarla.
   * @param {number} speed Rapidez en m/s.
   * @param {THREE.PointLight} light Luz del grupo, que la bola mueve y enciende.
   */
  constructor(origin, target, speed, light) {
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(origin);
    this.light = light;
    this.light.intensity = 40;
    this.speed = speed;
    this.direction = target.clone().sub(origin).normalize();
    this.age = 0;
    this.alive = true;
    this.radius = RADIUS;
  }

  get position() {
    return this.mesh.position;
  }

  /**
   * @param {number} dt
   * @param {THREE.Vector3} target Pecho del jugador.
   * @param {object[]} colliders AABB estáticas.
   * @returns {boolean} true si chocó con el entorno en este cuadro.
   */
  update(dt, target, colliders) {
    this.age += dt;
    const desired = target.clone().sub(this.mesh.position).normalize();
    this.direction.lerp(desired, Math.min(1, HOMING * dt)).normalize();
    this.mesh.position.addScaledVector(this.direction, this.speed * dt);
    this.light.position.copy(this.mesh.position);
    this.mesh.scale.setScalar(1 + Math.sin(this.age * 25) * 0.12);

    const p = this.mesh.position;
    const crashed = p.y < 0.2 || colliders.some((box) => sphereVsAabb(p, this.radius, box));
    if (crashed || this.age > LIFETIME) this.alive = false;
    return crashed;
  }

  /** Apaga la luz y la devuelve al grupo. */
  release() {
    this.light.intensity = 0;
  }
}
