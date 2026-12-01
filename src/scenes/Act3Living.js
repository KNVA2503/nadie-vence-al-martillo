import * as THREE from 'three';
import { Player } from '../entities/Player.js';
import { CarryController } from '../entities/CarryController.js';
import { FollowCamera } from '../entities/FollowCamera.js';
import { PropField } from '../entities/PropField.js';
import { Companion } from '../entities/Companion.js';
import { buildCritter } from '../entities/CharacterModels.js';
import { buildRoom } from '../entities/Room.js';
import { MartilloBoss } from '../boss/MartilloBoss.js';
import { BOSS_PARAMS, PLAYER_PARAMS } from '../data/bossParams.js';
import { HeartPickup } from '../entities/HeartPickup.js';
import { HeartSpawnTimer } from '../entities/PickupRules.js';
import { throwVelocity } from '../entities/CarryController.js';
import { ballisticArc, occludesView } from '../physics/Trajectory.js';
import { ThrowArc } from '../fx/ThrowArc.js';
import { ParticleSystem } from '../fx/ParticleSystem.js';
import { CameraShake } from '../fx/CameraShake.js';
import { GlitchPass } from '../render/GlitchPass.js';
import { GRADES, mixGrade } from '../render/ColorGrade.js';
import { applyRim } from '../render/ToonMaterials.js';
import { PauseMenu } from '../ui/PauseMenu.js';
import { createAABB, rayVsAabb, sphereVsAabb, sphereVsCapsule } from '../physics/Collision.js';
import { Act3Lights } from './act3/Act3Lights.js';
import { BossAttacks } from './act3/BossAttacks.js';
import { IntroSequence } from './act3/IntroSequence.js';

/** Los muebles que lanzan los amigos hacen esta fracción del daño. */
const COMPANION_DAMAGE = 0.35;
/** Segundos entre la explosión del jefe y el paso a la escena final. */
const VICTORY_DELAY = 6;
const ORBIT_RADIUS = 10;
/** Opacidad de un mueble que queda entre la cámara y el jugador. */
const OCCLUDER_OPACITY = 0.35;

const FURNITURE = [
  ['chair', -7.5, -3.5], ['chair', 7, 3.5], ['chair', 6, -4.5], ['chair', -8, 1],
  ['armchair', 4.5, 4.5], ['table', -3.5, 1.8], ['lamp', 8.4, 5.6],
  ['stool', -7, -5.8], ['stool', 3, -5.4],
];

const FRIENDS = [
  { style: { fur: 0x8a5a3c, belly: 0xe8d8c0, accent: 0x2a1a14, scale: 1 }, x: -8, z: 5.5 },
  { style: { fur: 0xf2f2ee, belly: 0xffffff, accent: 0x8fb4d9, scale: 1.4, ringTail: false }, x: 0, z: 6 },
  { style: { fur: 0x5ab36a, belly: 0xc8f0c0, accent: 0x2a5a30, scale: 1.2, ringTail: false }, x: 8, z: 5.5 },
];

/**
 * Acto 3: la pelea final en la sala a oscuras. Orquesta los sistemas
 * (jugador, jefe, muebles, amigos, efectos) y sus modos:
 * intro → fight → victory | lost, con pausa en cualquier momento.
 */
export class Act3Living {
  enter(game) {
    this.game = game;
    game.music.play('boss');
    const { hud, input, renderer } = game;

    this.threeScene = new THREE.Scene();
    this.threeScene.background = new THREE.Color(0x04060c);
    this.threeScene.fog = new THREE.FogExp2(0x060914, 0.022);
    /** AO y etalonaje frío del apagón; vuelve a cálido al ganar (ver updateEffects). */
    this.look = { ao: true, grade: mixGrade(GRADES.blackout, GRADES.blackout, 0) };
    this.threeScene.userData.look = this.look;
    this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 80);

    const room = buildRoom();
    this.room = room;
    this.colliders = room.colliders;
    this.threeScene.add(room.group);
    this.lights = new Act3Lights(this.threeScene, new THREE.Vector3(7, 4.8, -6.3));
    this.addEmergencyLamp();

    this.particles = new ParticleSystem();
    this.threeScene.add(this.particles.points);
    this.shake = new CameraShake();
    this.glitch = new GlitchPass();
    renderer.addPass(this.glitch);

    this.props = new PropField(this.threeScene);
    for (const [kind, x, z] of FURNITURE) this.props.add(kind, x, z);

    this.player = new Player(PLAYER_PARAMS.startX, PLAYER_PARAMS.startZ);
    this.threeScene.add(this.player.group);
    // Luz de contorno azulada para que Mordecai se lea contra la sala oscura
    applyRim(this.player.group);
    this.carry = new CarryController();
    this.followCam = new FollowCamera(this.camera);
    // La cámara empieza mirando hacia donde aparecerá el jefe
    const { spawn } = BOSS_PARAMS;
    this.followCam.yaw = Math.atan2(PLAYER_PARAMS.startX - spawn.x, PLAYER_PARAMS.startZ - spawn.z);
    this.followCam.snapTo(this.player.position, this.colliders);

    this.boss = new MartilloBoss();
    this.threeScene.add(this.boss.group);
    this.attacks = new BossAttacks({
      scene: this.threeScene, particles: this.particles, shake: this.shake, audio: game.audio,
      player: this.player, boss: this.boss, colliders: this.colliders,
    });
    this.companions = [];
    this.throwArc = new ThrowArc(this.threeScene);
    this.heartTimer = new HeartSpawnTimer(PLAYER_PARAMS.heartSpawnInterval, PLAYER_PARAMS.heartSpawnBelow);
    this.heartPickup = null;

    this.menu = new PauseMenu(hud.root);
    this.time = 0;
    this.paused = false;
    this.mode = 'intro';
    this.victoryTimer = 0;
    this.orbitAngle = 0;
    this.lastHearts = -1;
    this.player.frozen = true;
    this.updateHearts();
    this.intro = new IntroSequence({
      camera: this.camera, boss: this.boss, tvScreen: room.tvScreen, tvPosition: room.tvPosition,
      lights: this.lights, glitch: this.glitch,
      endPosition: this.camera.position.clone(), endLook: this.followCam.pivot.clone(),
    });
    input.lockPointer();
  }

  /** Lámpara de emergencia pegada a la pared norte (su luz está en Act3Lights). */
  addEmergencyLamp() {
    const lamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.25, 0.2),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff6a30).multiplyScalar(2), toneMapped: false })
    );
    lamp.position.set(7, 4.8, -6.85);
    this.threeScene.add(lamp);
  }

  update(dt) {
    const { input } = this.game;
    if (input.justPressed('pause') && this.mode !== 'lost') this.togglePause();
    if (this.paused) return;

    this.time += dt;
    switch (this.mode) {
      case 'intro': this.updateIntro(dt); break;
      case 'fight': this.updateFight(dt); break;
      case 'victory': this.updateVictory(dt); break;
    }
    this.updateEffects(dt);
  }

  // ---- Modos ----

  updateIntro(dt) {
    const { audio, hud } = this.game;
    this.boss.update(dt, this.player.position);
    this.player.update(dt, this.game.input, this.followCam.yaw, this.colliders);
    this.props.update(dt, this.colliders, () => {}, this.player.position);
    this.game.input.consumeLook();
    if (this.intro.update(dt, { shake: this.shake, audio, hud })) this.startFight();
  }

  startFight() {
    const { hud } = this.game;
    this.intro = null;
    this.glitch.set(0, 0);
    this.lights.level = 1;
    this.player.frozen = false;
    this.mode = 'fight';
    this.boss.brain.wake();
    hud.showBoss(BOSS_PARAMS.name);
    hud.setBossHealth(1);
  }

  updateFight(dt) {
    const { input, hud, audio } = this.game;
    const look = input.consumeLook();
    this.followCam.rotate(look.x, look.y);

    this.player.update(dt, input, this.followCam.yaw, this.colliders);
    const aim = this.computeAim();
    const carry = this.carry.update(this.player, this.props.props, input, aim, this.followCam.yaw);
    this.updateThrowArc(aim);
    if (carry.action === 'throw') {
      audio.play('throw');
      this.player.snapThrow();
    }
    hud.setPrompt(carry.prompt);
    hud.setCrosshair(this.carry.carried !== null);
    if (this.player.punched) this.punchBoss();

    this.props.update(dt, this.colliders, (prop) => this.breakProp(prop), this.player.position);
    this.updateCompanions(dt);
    this.resolveThrownProps();

    for (const event of this.boss.update(dt, this.player.position)) this.onBossEvent(event);
    this.attacks.update(dt);

    this.updateHeartPickup(dt);
    this.updateHearts();
    if (this.player.health.isDead) this.lose();
  }

  updateVictory(dt) {
    const { position } = this.boss;
    for (const event of this.boss.update(dt, this.player.position)) this.onBossEvent(event);
    this.props.update(dt, this.colliders, () => {}, this.player.position);

    // Cámara orbitando el lugar donde cayó el jefe
    this.orbitAngle += dt * 0.55;
    this.camera.position.set(
      position.x + Math.sin(this.orbitAngle) * ORBIT_RADIUS,
      3.8,
      position.z + Math.cos(this.orbitAngle) * ORBIT_RADIUS
    );
    this.camera.lookAt(position.x, 2.6, position.z);

    if (this.boss.exploded) {
      this.lights.warm = Math.min(1, this.lights.warm + dt * 0.45);
      this.victoryTimer += dt;
      if (this.victoryTimer > VICTORY_DELAY) this.game.switchScene('ending');
    }
  }

  /** Efectos comunes a todos los modos: luces, partículas, temblor y cámara. */
  updateEffects(dt) {
    this.lights.update(dt, this.time, this.boss.brain.phase);
    this.particles.update(dt);
    this.shake.update(dt);
    mixGrade(GRADES.blackout, GRADES.lightsBack, this.lights.warm, this.look.grade);
    if (this.mode === 'fight' || this.mode === 'lost') {
      const focus = this.mode === 'fight' ? this.boss.frameTarget : null;
      this.followCam.update(dt, this.player.position, this.colliders, this.carry.carried !== null, focus);
      this.fadeOccluders(dt);
    }
    if (this.mode === 'fight') this.game.hud.setBossHealth(this.boss.brain.health.fraction);
    this.shake.apply(this.camera);
  }

  // ---- Combate ----

  /** Punto al que apunta la cámara: sirve para dirigir el tiro de los muebles. */
  computeAim() {
    const origin = this.camera.position;
    const dir = this.followCam.direction;
    const p = this.boss.position;
    const bossBox = createAABB(p.x, 2.7, p.z, 1.5, 2.7, 1.5);
    let t = 40;
    const hitBoss = rayVsAabb(origin, dir, bossBox, t);
    if (hitBoss !== null) t = hitBoss + 1;
    for (const box of this.colliders) {
      const wall = rayVsAabb(origin, dir, box, t);
      if (wall !== null && wall < t) t = wall;
    }
    return origin.clone().addScaledVector(dir, t);
  }

  /** Guía de puntería: arco previsto del mueble que se carga (misma balística que el tiro real). */
  updateThrowArc(aim) {
    const prop = this.carry.carried;
    if (!prop) {
      this.throwArc.set(null);
      return;
    }
    const from = prop.hitSphere.center;
    const arc = ballisticArc(from, throwVelocity(prop, aim), prop.body.gravity, {
      blocked: (p) => this.colliders.some((box) => sphereVsAabb(p, 0.2, box)) || sphereVsCapsule(p, 0.2, this.boss.capsule),
    });
    this.throwArc.set(arc);
  }

  /** Los muebles entre la cámara y el jugador se atenúan para no tapar la vista. */
  fadeOccluders(dt) {
    const cam = this.camera.position;
    const target = this.player.chest();
    for (const prop of this.props.props) {
      const { center, radius } = prop.hitSphere;
      const blocks = occludesView(center, radius + 0.35, cam, target);
      prop.fadeTo(blocks ? OCCLUDER_OPACITY : 1, dt);
    }
  }

  // ---- Corazones de ayuda ----

  updateHeartPickup(dt) {
    const { hud, audio } = this.game;
    if (this.heartTimer.update(dt, this.player.health.current, this.heartPickup !== null)) {
      const { x, z } = this.pickHeartSpot();
      this.heartPickup = new HeartPickup(x, z);
      this.threeScene.add(this.heartPickup.group);
      hud.showMessage('¡Aparece un corazón!', 2000);
    }
    const heart = this.heartPickup;
    if (!heart) return;
    heart.update(dt);
    if (heart.touches(this.player.position) && this.player.health.heal(1)) {
      audio.play('zap');
      this.particles.emit({ position: { x: heart.position.x, y: 1.2, z: heart.position.z }, count: 30, speed: 4, color: 0xff6a85, life: 0.7, size: 0.22 });
      heart.alive = false;
    }
    if (!heart.alive) {
      heart.dispose();
      this.heartPickup = null;
    }
  }

  /** Lugar libre de la sala, a distancia media del jugador y lejos del jefe. */
  pickHeartSpot() {
    const p = this.player.position;
    const b = this.boss.position;
    let spot = { x: -p.x * 0.5, z: -p.z * 0.5 };
    for (let i = 0; i < 20; i++) {
      const c = { x: (Math.random() * 2 - 1) * 8, z: (Math.random() * 2 - 1) * 5 };
      const dp = Math.hypot(c.x - p.x, c.z - p.z);
      const free = !this.colliders.some((box) => sphereVsAabb({ x: c.x, y: 1, z: c.z }, 0.8, box));
      if (free && dp > 3.5 && dp < 9 && Math.hypot(c.x - b.x, c.z - b.z) > 4.5) {
        spot = c;
        break;
      }
    }
    return spot;
  }

  /** Golpe con el puño: no daña al jefe, solo muestra el aviso. */
  punchBoss() {
    const { audio, hud } = this.game;
    const p = this.player.position;
    const b = this.boss.position;
    if (Math.hypot(p.x - b.x, p.z - b.z) > 3.6) return;
    audio.play('hit');
    const at = this.screenPosition(this.boss.chest);
    hud.floatText('¡No le hace nada!', at.x, at.y);
    this.particles.emit({ position: this.boss.chest, count: 8, speed: 3, color: 0x9fe8ff, life: 0.4, size: 0.15 });
  }

  /** Revisa si algún mueble lanzado golpeó al jefe. */
  resolveThrownProps() {
    const { audio, hud } = this.game;
    const brain = this.boss.brain;
    for (const prop of this.props.thrown) {
      const sphere = prop.hitSphere;
      if (!sphereVsCapsule(sphere.center, sphere.radius, this.boss.capsule)) continue;
      const fromFriend = prop.thrownBy === 'companion';
      const damage = prop.damage(fromFriend ? COMPANION_DAMAGE : 1);
      if (brain.takeDamage(damage)) {
        this.boss.flashHit();
        this.shake.addTrauma(fromFriend ? 0.15 : 0.35);
        audio.play('hit');
        audio.play('zap');
        this.particles.emit({ position: sphere.center, count: 50, speed: 8, color: 0x9fe8ff, life: 0.7, size: 0.22 });
        this.particles.emit({ position: sphere.center, count: 20, speed: 5, color: 0xffffff, life: 0.4, size: 0.18 });
        const at = this.screenPosition(sphere.center);
        hud.floatText(`-${damage}`, at.x, at.y);
      }
      prop.registerHit();
    }
  }

  breakProp(prop) {
    this.particles.emit({ position: prop.hitSphere.center, count: 25, speed: 5, color: 0xb88a5a, life: 0.8, gravity: -14, size: 0.2 });
  }

  onBossEvent(event) {
    const { hud, audio } = this.game;
    switch (event.type) {
      case 'slamImpact':
      case 'fireBalls':
      case 'sweepHit':
        this.attacks.handle(event);
        break;
      case 'stunned':
        audio.play('zap');
        break;
      case 'phase':
        this.game.music.setIntensity((event.phase - 1) / 2);
        if (this.companions.length === 0) {
          hud.showMessage('¡Los amigos llegan a ayudar!');
          this.spawnCompanions();
        }
        if (event.phase === 3) hud.showMessage('¡La casa se está volviendo loca!');
        break;
      case 'died':
        this.startVictory();
        break;
      case 'exploded':
        this.explodeBoss();
        break;
    }
  }

  // ---- Amigos ----

  spawnCompanions() {
    for (const { style, x, z } of FRIENDS) {
      const friend = new Companion(buildCritter(style), x, z);
      this.companions.push(friend);
      this.threeScene.add(friend.group);
      this.particles.emit({ position: { x, y: 0.5, z }, count: 30, speed: 4, color: 0xffe36b, life: 0.7, size: 0.2 });
    }
    this.game.audio.play('zap');
  }

  updateCompanions(dt) {
    const ctx = { props: this.props.props, boss: this.boss.position, colliders: this.colliders };
    for (const friend of this.companions) {
      if (friend.update(dt, ctx)) this.game.audio.play('throw');
    }
  }

  // ---- Final de la pelea ----

  startVictory() {
    const { hud } = this.game;
    this.mode = 'victory';
    this.attacks.clear();
    this.throwArc.set(null);
    hud.setPrompt(null);
    hud.setCrosshair(false);
    hud.hideBoss();
    this.player.speedFactor = 1;
    this.carry.carried?.drop();
    this.carry.carried = null;
    this.orbitAngle = Math.atan2(this.camera.position.x - this.boss.position.x, this.camera.position.z - this.boss.position.z);
    this.shake.addTrauma(0.6);
  }

  /** El holograma estalla y regresa la luz de la casa. */
  explodeBoss() {
    const { audio, hud } = this.game;
    const center = this.boss.chest;
    for (const [color, count, speed] of [[0x9fe8ff, 300, 14], [0xffffff, 150, 9], [0x1f8fff, 200, 18]]) {
      this.particles.emit({ position: center, count, speed, color, life: 1.6, gravity: -3, size: 0.4 });
    }
    this.shake.addTrauma(1);
    audio.play('slam');
    audio.play('victory');
    hud.showBanner('¡Victoria!', 4500);
  }

  lose() {
    const { input, hud } = this.game;
    this.mode = 'lost';
    this.throwArc.set(null);
    hud.setPrompt(null);
    hud.setCrosshair(false);
    input.unlockPointer();
    this.menu.show({
      title: '¡Derrotado!',
      subtitle: 'El Martillo sigue en pie. Inténtalo de nuevo.',
      buttons: [
        { label: 'Reintentar', onClick: () => this.game.switchScene('act3') },
        { label: 'Menú principal', onClick: () => this.game.switchScene('menu') },
      ],
    });
  }

  // ---- Pausa y utilidades ----

  togglePause() {
    const { input } = this.game;
    this.paused = !this.paused;
    if (!this.paused) {
      this.menu.hide();
      input.lockPointer();
      return;
    }
    input.unlockPointer();
    this.menu.show({
      title: 'Pausa',
      buttons: [
        { label: 'Continuar', onClick: () => this.togglePause() },
        { label: 'Menú principal', onClick: () => this.game.switchScene('menu') },
      ],
    });
  }

  updateHearts() {
    const hearts = this.player.health.current;
    if (hearts === this.lastHearts) return;
    this.lastHearts = hearts;
    this.game.hud.setHearts(hearts, this.player.health.max);
  }

  /** Proyecta un punto del mundo a coordenadas de pantalla (para textos flotantes). */
  screenPosition(point) {
    const v = new THREE.Vector3(point.x, point.y, point.z).project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * window.innerWidth, y: (-v.y * 0.5 + 0.5) * window.innerHeight };
  }

  exit() {
    this.game.renderer.removePass(this.glitch);
    this.game.input.unlockPointer();
    this.particles.dispose();
    this.throwArc.dispose();
    this.attacks.dispose();
    this.heartPickup?.dispose();
    this.menu.hide();
  }
}
