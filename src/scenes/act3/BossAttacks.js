import * as THREE from 'three';
import { EnergyBall } from '../../boss/EnergyBall.js';
import { ImpactDecals } from '../../boss/ImpactDecals.js';
import { Shockwave } from '../../boss/Shockwave.js';
import { sphereVsCapsule } from '../../physics/Collision.js';
import { BOSS_PARAMS } from '../../data/bossParams.js';

const SLAM_CORE_RADIUS = 3.4;
const SWEEP_RANGE = 5.2;
const SWEEP_HALF_ANGLE = 1.4;
const MAX_BALLS = 3;

/**
 * Ataques de El Martillo en el mundo: onda del martillazo, bolas de energía
 * y barrido. Reacciona a los eventos de la FSM y aplica el daño al jugador.
 */
export class BossAttacks {
  /**
   * @param {object} ctx
   * @param {THREE.Scene} ctx.scene
   * @param {import('../../fx/ParticleSystem.js').ParticleSystem} ctx.particles
   * @param {import('../../fx/CameraShake.js').CameraShake} ctx.shake
   * @param {import('../../core/Audio.js').GameAudio} ctx.audio
   * @param {import('../../entities/Player.js').Player} ctx.player
   * @param {import('../../boss/MartilloBoss.js').MartilloBoss} ctx.boss
   * @param {object[]} ctx.colliders
   */
  constructor(ctx) {
    Object.assign(this, ctx);
    this.balls = [];
    this.waves = [];
    this.decals = new ImpactDecals(this.scene);
    // Luces fijas: crear o quitar luces en caliente obligaría a recompilar los shaders.
    this.lights = Array.from({ length: MAX_BALLS }, () => {
      const light = new THREE.PointLight(0x66ddff, 0, 12, 2);
      this.scene.add(light);
      return light;
    });
  }

  /** Procesa un evento de ataque de la FSM del jefe. */
  handle(event) {
    switch (event.type) {
      case 'slamImpact': return this.slam();
      case 'fireBalls': return this.fireBalls(event.count);
      case 'sweepHit': return this.sweep();
    }
  }

  slam() {
    const center = this.boss.slamCenter;
    const wave = new Shockwave(center);
    // Un martillazo quita como máximo 1 corazón: el impacto directo y la onda comparten golpe.
    wave.hitPlayer = false;
    this.waves.push(wave);
    this.scene.add(wave.mesh);
    this.decals.spawn(center);
    this.shake.addTrauma(0.8);
    this.audio.play('slam');
    this.particles.emit({ position: center.clone().setY(0.2), count: 120, speed: 9, spread: 0.6, color: 0xa8ecff, life: 0.9, gravity: -14, size: 0.3 });
    this.particles.emit({ position: center.clone().setY(0.2), count: 60, speed: 5, spread: 0.3, color: 0xffb347, life: 0.7, gravity: -10, size: 0.25 });
    // Impacto directo en el centro
    const p = this.player.position;
    if (this.player.body.onGround && Math.hypot(p.x - center.x, p.z - center.z) < SLAM_CORE_RADIUS) {
      wave.hitPlayer = this.player.takeHit(1, center);
    }
  }

  fireBalls(count) {
    const target = this.player.chest();
    for (let i = 0; i < count; i++) {
      const light = this.lights.find((l) => l.intensity === 0);
      if (!light) return;
      const ball = new EnergyBall(this.boss.muzzle(i, count), target, BOSS_PARAMS.ballSpeed * this.boss.brain.speedScale, light);
      this.balls.push(ball);
      this.scene.add(ball.mesh);
    }
    this.audio.play('zap');
  }

  /** Barrido: golpea al jugador si está cerca y delante del jefe. */
  sweep() {
    const boss = this.boss.position;
    const p = this.player.position;
    const angle = Math.atan2(p.x - boss.x, p.z - boss.z) - this.boss.facing;
    const diff = Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)));
    this.shake.addTrauma(0.4);
    this.audio.play('hit');
    if (Math.hypot(p.x - boss.x, p.z - boss.z) < SWEEP_RANGE && diff < SWEEP_HALF_ANGLE) {
      this.player.takeHit(1, boss);
    }
  }

  update(dt) {
    this.decals.update(dt);
    const target = this.player.chest();
    for (const ball of this.balls) {
      const crashed = ball.update(dt, target, this.colliders);
      this.particles.emit({ position: ball.position, count: 2, speed: 1, color: 0x66ddff, life: 0.5, gravity: 0, size: 0.3 });
      if (!crashed && ball.alive && sphereVsCapsule(ball.position, ball.radius, this.player.body.capsule)) {
        // Rodando (invulnerable) la bola pasa de largo
        if (this.player.takeHit(1, ball.position)) ball.alive = false;
      }
      if (!ball.alive) this.explodeBall(ball);
    }
    this.balls = this.balls.filter((b) => b.alive);

    for (const wave of this.waves) {
      wave.update(dt);
      if (!wave.hitPlayer && wave.hits(this.player.position, this.player.body.onGround)) {
        wave.hitPlayer = this.player.takeHit(1, wave.center);
      }
      if (!wave.alive) {
        this.scene.remove(wave.mesh);
        wave.dispose();
      }
    }
    this.waves = this.waves.filter((w) => w.alive);
  }

  explodeBall(ball) {
    this.scene.remove(ball.mesh);
    ball.release();
    this.particles.emit({ position: ball.position, count: 30, speed: 6, color: 0x9fe8ff, life: 0.6, size: 0.25 });
    this.audio.play('zap');
  }

  /** Quita todos los proyectiles y ondas (por ejemplo, al morir el jefe). */
  clear() {
    for (const ball of this.balls) {
      this.scene.remove(ball.mesh);
      ball.release();
    }
    for (const wave of this.waves) {
      this.scene.remove(wave.mesh);
      wave.dispose();
    }
    this.balls = [];
    this.waves = [];
    this.decals.clear();
  }

  dispose() {
    this.decals.dispose();
  }
}
