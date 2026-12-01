import * as THREE from 'three';
import { BossBrain } from './BossBrain.js';
import { BossFace } from './BossFace.js';
import { BOSS_PARAMS } from '../data/bossParams.js';
import { ROOM } from '../entities/Room.js';
import { createHologramMaterial } from '../render/HologramMaterial.js';
import { toonMesh } from '../render/ToonMaterials.js';
import { verticalCapsule } from '../physics/Collision.js';

const TURN_SPEED = 3.2;
/** Margen con las paredes: el jefe no atraviesa los muros. */
const LIMIT_X = ROOM.halfX - 1.8;
const LIMIT_Z = ROOM.halfZ - 1.8;
const SLAM_REACH = 3.2;
const TELEGRAPH_RADIUS = 3.4;
const DEATH_TIME = 1.8;
const CHEST_LIGHT = 90;
const HEAD_LIGHT = 35;

const cyl = (r, h) => new THREE.CylinderGeometry(r, r, h, 14);
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);

/**
 * Parte visual de El Martillo (la lógica de combate está en BossBrain):
 * gigante holográfico con una tele por cabeza, cables por huesos, una consola
 * de estómago y pelo eléctrico. Lleva dos luces azules que iluminan la sala.
 */
export class MartilloBoss {
  constructor() {
    this.brain = new BossBrain(BOSS_PARAMS);
    this.hologram = createHologramMaterial();
    this.face = new BossFace();
    this.group = new THREE.Group();
    this.facing = 0;
    this.walkPhase = 0;
    this.time = 0;
    this.faceTimer = 0;
    this.deathTime = 0;
    this.exploded = false;
    this.hit = 0;
    this.frame = { x: 0, z: 0, topY: 5.2 };
    this.arms = { left: { shoulder: 0, side: 0 }, right: { shoulder: 0, side: 0 } };

    this.upper = new THREE.Group();
    this.group.add(this.upper);
    this.buildLegs();
    this.buildTorso();
    this.buildHead();
    this.buildArms();
    this.buildCables();
    this.buildLights();
    this.buildTelegraph();
  }

  get position() {
    return this.group.position;
  }

  /** Dirección hacia la que mira el jefe en el plano. */
  get forward() {
    return new THREE.Vector3(Math.sin(this.facing), 0, Math.cos(this.facing));
  }

  /** Cápsula de colisión con los muebles lanzados (cuerpo + cabeza). */
  get capsule() {
    const p = this.group.position;
    return verticalCapsule(p.x, p.y, p.z, 1.5, 5.3);
  }

  /** Lo que la cámara debe encuadrar: posición del jefe y altura de la parte alta de su cara. */
  get frameTarget() {
    const p = this.group.position;
    return Object.assign(this.frame, { x: p.x, z: p.z });
  }

  get chest() {
    return new THREE.Vector3(this.group.position.x, 2.8, this.group.position.z);
  }

  /** Centro del martillazo: delante del jefe. */
  get slamCenter() {
    return this.group.position.clone().addScaledVector(this.forward, SLAM_REACH).setY(0);
  }

  /** Posición de origen de la bola de energía número `index` de `count`. */
  muzzle(index, count) {
    const f = this.forward;
    const right = new THREE.Vector3(f.z, 0, -f.x);
    return this.group.position
      .clone()
      .addScaledVector(f, 2.2)
      .addScaledVector(right, (index - (count - 1) / 2) * 1.5)
      .setY(3.3);
  }

  /** Destello blanco del holograma al recibir un mueble. */
  flashHit() {
    this.hit = 1;
  }

  // ---- Construcción del modelo ----

  buildLegs() {
    this.legs = [-1, 1].map((side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.7, 1.5, 0);
      this.addHolo(pivot, cyl(0.42, 1.5), 0, -0.75, 0);
      const foot = toonMesh(box(0.9, 0.3, 1.4), 0x1b2230);
      foot.position.set(0, -1.38, 0.25);
      pivot.add(foot);
      this.group.add(pivot);
      return pivot;
    });
  }

  buildTorso() {
    this.addHolo(this.upper, box(2.1, 0.5, 1.2), 0, 1.65, 0);
    this.addHolo(this.upper, box(2.5, 1.9, 1.4), 0, 2.65, 0);
    // Consola de videojuegos como estómago
    const consoleBody = toonMesh(box(1.5, 0.9, 0.4), 0x2a2f3a, { outline: 0.04 });
    consoleBody.position.set(0, 2.2, 0.8);
    this.upper.add(consoleBody);
    const button = (x, y, color) => {
      const b = toonMesh(cyl(0.08, 0.06), color, { outline: 0.01, emissive: color, emissiveIntensity: 1.2, cast: false });
      b.rotation.x = Math.PI / 2;
      b.position.set(x, y, 0.22);
      consoleBody.add(b);
    };
    button(0.4, 0.1, 0xff3b3b);
    button(0.58, -0.08, 0x3bff6b);
    button(0.22, -0.08, 0xffd23b);
    const stick = toonMesh(cyl(0.05, 0.3), 0x111111, { outline: 0.01 });
    stick.rotation.x = Math.PI / 2;
    stick.position.set(-0.4, 0, 0.3);
    consoleBody.add(stick);
    const slot = toonMesh(box(0.7, 0.08, 0.05), 0x000000, { outline: 0 });
    slot.position.set(-0.1, 0.28, 0.21);
    consoleBody.add(slot);
  }

  buildHead() {
    this.head = new THREE.Group();
    this.head.position.set(0, 4.3, 0);
    this.upper.add(this.head);

    const casing = toonMesh(box(1.9, 1.5, 1.4), 0x1b2230, { outline: 0.05, emissive: 0x0a2a55, emissiveIntensity: 0.6 });
    this.head.add(casing);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 1.12),
      new THREE.MeshBasicMaterial({ map: this.face.texture, toneMapped: false })
    );
    screen.position.set(0, 0, 0.71);
    this.head.add(screen);

    // Pelo eléctrico: púas grises que apuntan hacia arriba y a los lados
    this.hair = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 8 - 0.5) * 2;
      const spike = toonMesh(new THREE.ConeGeometry(0.16, 0.8 + (i % 3) * 0.25, 6), 0xcfd6e6, {
        outline: 0.02,
        emissive: 0x6f8fd0,
        emissiveIntensity: 0.9,
        cast: false,
      });
      spike.position.set(a * 0.8, 0.85, -0.1 + (i % 2) * 0.2);
      spike.rotation.z = -a * 0.7;
      spike.userData.baseTilt = spike.rotation.z;
      this.head.add(spike);
      this.hair.push(spike);
    }
  }

  buildArms() {
    this.armPivots = [-1, 1].map((side) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 1.65, 3.4, 0);
      this.addHolo(shoulder, new THREE.SphereGeometry(0.55, 16, 12), 0, 0, 0);
      this.addHolo(shoulder, cyl(0.38, 1.3), 0, -0.65, 0);
      const elbow = new THREE.Group();
      elbow.position.set(0, -1.3, 0);
      this.addHolo(elbow, cyl(0.33, 1.2), 0, -0.6, 0);
      this.addHolo(elbow, new THREE.SphereGeometry(0.55, 16, 12), 0, -1.3, 0);
      shoulder.add(elbow);
      shoulder.userData.elbow = elbow;
      this.upper.add(shoulder);
      return shoulder;
    });
  }

  /** Cables como huesos: unen cabeza, hombros y piernas con el torso, y arrastran por el piso. */
  buildCables() {
    const material = new THREE.MeshToonMaterial({ color: 0x0f1a2a, emissive: 0x0a3a6a, emissiveIntensity: 1.4 });
    const cable = (points, radius, parent) => {
      const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
      parent.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, radius, 6), material));
    };
    for (const s of [-1, 1]) {
      cable([[s * 0.5, 3.5, -0.2], [s * 0.9, 3.9, -0.7], [s * 0.4, 4.3, -0.8]], 0.07, this.upper);
      cable([[s * 0.4, 3.5, 0.3], [s * 1.2, 3.65, 0.5], [s * 1.6, 3.4, 0.2]], 0.06, this.upper);
      cable([[s * 1.0, 1.6, 0.6], [s * 1.2, 0.9, 0.9], [s * 1.8, 0.05, 1.5], [s * 2.6, 0.05, 2.2]], 0.07, this.group);
    }
    cable([[0, 2.0, -0.7], [0.4, 1.0, -1.3], [-0.6, 0.05, -2.2], [-1.6, 0.05, -2.6]], 0.08, this.group);
  }

  buildLights() {
    this.chestLight = new THREE.PointLight(0x3a9cff, CHEST_LIGHT, 34, 2);
    this.chestLight.position.set(0, 2.7, 1.3);
    this.chestLight.castShadow = true;
    this.chestLight.shadow.mapSize.set(512, 512);
    this.chestLight.shadow.camera.near = 0.6;
    this.chestLight.shadow.camera.far = 34;
    this.chestLight.shadow.bias = -0.003;
    this.chestLight.shadow.normalBias = 0.05;
    this.headLight = new THREE.PointLight(0x7fd8ff, HEAD_LIGHT, 22, 2);
    this.headLight.position.set(0, 4.5, 1.8);
    this.group.add(this.chestLight, this.headLight);
  }

  /** Círculo rojo en el suelo que avisa dónde caerá el martillazo. */
  buildTelegraph() {
    this.telegraph = new THREE.Group();
    const material = new THREE.MeshBasicMaterial({ color: 0xff2020, transparent: true, opacity: 0.35, depthWrite: false });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(TELEGRAPH_RADIUS, 40), material);
    const ring = new THREE.Mesh(new THREE.RingGeometry(TELEGRAPH_RADIUS - 0.2, TELEGRAPH_RADIUS, 40), material.clone());
    ring.material.opacity = 0.9;
    this.telegraph.add(disc, ring);
    this.telegraph.rotation.x = -Math.PI / 2;
    this.telegraph.position.set(0, 0.04, SLAM_REACH);
    this.telegraph.visible = false;
    this.group.add(this.telegraph);
  }

  addHolo(parent, geometry, x, y, z) {
    const mesh = new THREE.Mesh(geometry, this.hologram);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  // ---- Actualización ----

  /**
   * @param {number} dt
   * @param {{x:number,z:number}} player Posición del jugador.
   * @returns {object[]} Eventos del cerebro (slamImpact, fireBalls, sweepHit, phase, stunned, died) y 'exploded'.
   */
  update(dt, player) {
    this.time += dt;
    const brain = this.brain;
    const dx = player.x - this.position.x;
    const dz = player.z - this.position.z;
    const dist = Math.hypot(dx, dz);

    brain.update(dt, dist);
    this.move(dt, dx, dz, dist);
    this.animate(dt, (dx * Math.cos(this.facing) - dz * Math.sin(this.facing)) / 6);
    this.updateMaterials(dt);

    const events = brain.drainEvents();
    if (brain.state === 'dead') this.updateDeath(dt, events);
    return events;
  }

  move(dt, dx, dz, dist) {
    const state = this.brain.state;
    const canTurn = state === 'chase' || state === 'energyBall' || state === 'recover' || (state === 'slam' && this.brain.stateTime < 0.4);
    if (canTurn) {
      const target = Math.atan2(dx, dz);
      const diff = Math.atan2(Math.sin(target - this.facing), Math.cos(target - this.facing));
      const maxTurn = TURN_SPEED * dt * (state === 'chase' ? 1 : 0.5);
      this.facing += Math.max(-maxTurn, Math.min(maxTurn, diff));
    }
    if (state === 'chase' && dist > 3) {
      const step = this.brain.moveSpeed * dt;
      this.position.x += Math.sin(this.facing) * step;
      this.position.z += Math.cos(this.facing) * step;
      this.walkPhase += dt * 3.2 * this.brain.speedScale;
    }
    this.position.x = THREE.MathUtils.clamp(this.position.x, -LIMIT_X, LIMIT_X);
    this.position.z = THREE.MathUtils.clamp(this.position.z, -LIMIT_Z, LIMIT_Z);
    this.group.rotation.y = this.facing;
  }

  /** Pose de brazos y cuerpo según el estado de la FSM. */
  animate(dt, look) {
    const { state, stateTime } = this.brain;
    const windup = this.brain.params.attacks[state]?.windup ?? 1;
    const t = Math.min(1, stateTime / windup);
    const swing = Math.sin(this.walkPhase) * 0.6;
    let shoulder = [0.1, 0.1];
    let spread = 0.1;
    let lean = 0;
    let twist = 0;

    switch (state) {
      case 'chase':
        shoulder = [swing, -swing];
        break;
      case 'slam':
        // Brazos arriba durante la telegrafía y golpe hacia abajo al impactar
        shoulder = t < 1 ? [-2.9 * t, -2.9 * t] : [-0.2, -0.2];
        lean = t < 1 ? -0.15 * t : 0.35;
        break;
      case 'energyBall':
        shoulder = [-1.5, -1.5];
        spread = 0.25;
        break;
      case 'sweep':
        shoulder = [-0.2, -0.2];
        spread = 1.4;
        twist = t < 1 ? -1.0 * t : 1.1;
        break;
      case 'stunned':
        shoulder = [0.3, 0.3];
        lean = -0.2;
        break;
    }

    const k = 1 - Math.exp(-14 * dt);
    this.armPivots.forEach((pivot, i) => {
      pivot.rotation.x += (shoulder[i] - pivot.rotation.x) * k;
      pivot.rotation.z += ((i === 0 ? -spread : spread) - pivot.rotation.z) * k;
      pivot.userData.elbow.rotation.x += (-0.25 - pivot.userData.elbow.rotation.x) * k;
    });
    this.upper.rotation.x += (lean - this.upper.rotation.x) * k;
    this.upper.rotation.y += (twist - this.upper.rotation.y) * k;
    this.legs[0].rotation.x = Math.sin(this.walkPhase) * 0.7;
    this.legs[1].rotation.x = -Math.sin(this.walkPhase) * 0.7;
    this.upper.position.y = Math.sin(this.time * 2) * 0.05;
    this.head.rotation.z = state === 'stunned' ? Math.sin(this.time * 22) * 0.12 : 0;
    this.hair.forEach((s, i) => {
      s.rotation.z = s.userData.baseTilt + Math.sin(this.time * 9 + i * 1.7) * 0.18;
    });

    this.animateTelegraph(state, t);
    this.animateFace(dt, state, look);
  }

  animateTelegraph(state, t) {
    const visible = state === 'slam' && t < 1;
    this.telegraph.visible = visible;
    if (!visible) return;
    this.telegraph.scale.setScalar(0.5 + 0.5 * t);
    this.telegraph.children[0].material.opacity = 0.2 + 0.3 * Math.abs(Math.sin(this.time * 18));
  }

  animateFace(dt, state, look) {
    this.faceTimer -= dt;
    if (this.faceTimer > 0) return;
    this.faceTimer = 1 / 12;
    const mode = state === 'dead' ? 'dying' : state === 'stunned' ? 'stunned' : 'angry';
    this.face.draw(mode, this.time, THREE.MathUtils.clamp(look, -1, 1));
  }

  /** Actualiza los uniforms del holograma y el parpadeo de las luces. */
  updateMaterials(dt) {
    const u = this.hologram.uniforms;
    this.hit = Math.max(0, this.hit - dt * 4);
    const flicker = 0.88 + 0.12 * Math.sin(this.time * 37) * Math.sin(this.time * 11);
    u.uTime.value = this.time;
    u.uFlicker.value = flicker;
    u.uGlitch.value = this.brain.state === 'stunned' ? 1 : this.brain.phase === 3 ? 0.35 : 0.05;
    u.uHit.value = this.hit * 0.6;
    const size = this.group.scale.x;
    this.chestLight.intensity = CHEST_LIGHT * flicker * (1 + this.hit * 0.8) * size * size;
    this.headLight.intensity = HEAD_LIGHT * flicker * size * size;
  }

  /** Secuencia de muerte: el holograma se desestabiliza y estalla. */
  updateDeath(dt, events) {
    this.deathTime += dt;
    this.hologram.uniforms.uGlitch.value = 1;
    this.hologram.uniforms.uHit.value = 0.3 + 0.3 * Math.sin(this.deathTime * 50);
    this.group.scale.setScalar(1 + Math.sin(this.deathTime * 30) * 0.03 * this.deathTime);
    if (!this.exploded && this.deathTime >= DEATH_TIME) {
      this.exploded = true;
      this.group.visible = false;
      this.chestLight.intensity = 0;
      this.headLight.intensity = 0;
      events.push({ type: 'exploded' });
    }
  }
}
