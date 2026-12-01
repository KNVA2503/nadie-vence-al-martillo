import * as THREE from 'three';
import { Player } from '../entities/Player.js';
import { FollowCamera } from '../entities/FollowCamera.js';
import { TvPart, PartLights } from '../entities/TvPart.js';
import { PARTS, Progress } from '../core/Progress.js';
import { selectTarget } from '../core/Objective.js';
import { timeForProgress } from '../core/TimeOfDay.js';
import { dialogueFor } from '../data/dialogues.js';
import { ParticleSystem } from '../fx/ParticleSystem.js';
import { BlackWhitePass } from '../render/BlackWhitePass.js';
import { GlitchPass } from '../render/GlitchPass.js';
import { Minimap } from '../render/Minimap.js';
import { Dialogue } from '../ui/Dialogue.js';
import { ObjectiveHUD } from '../ui/ObjectiveHUD.js';
import { PauseMenu } from '../ui/PauseMenu.js';
import { Assembly } from './act2/Assembly.js';
import { buildCast } from './act2/Cast.js';
import { DayCycle } from './act2/DayCycle.js';
import { Fireflies } from './act2/Fireflies.js';
import { LAYOUT } from './act2/layout.js';
import { MapMarkers } from './act2/MapMarkers.js';
import { PushCrate } from './act2/PushCrate.js';
import { buildWorld } from './act2/World.js';
import { updateWind } from './act2/Wind.js';

/** Distancia (m) a la que se recoge una parte, medida desde el pecho del jugador. */
const PICKUP_DISTANCE = 1.7;
/** Distancia a la tele (en planta) para poder armarla. */
const TV_DISTANCE = 7;
/** Segundos de glitch antes de pasar al Acto 3. */
const GLITCH_TIME = 1.5;

/** Fuera de este rectángulo (la huella de la casa) empieza la búsqueda de ayuda. */
const insideHouse = (p) => Math.abs(p.x) < 11.2 && Math.abs(p.z) < 8.2;

/**
 * Acto 2: arreglar la tele. Orquesta el parque (mapa, personajes, misión),
 * la hora del día ligada al progreso, la guía del HUD y el armado final.
 * Modos: play → assembly → ready → unpausing (→ Acto 3).
 */
export class Act2Park {
  enter(game) {
    this.game = game;
    game.music.play('park');
    const { hud, input, renderer } = game;

    this.threeScene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 500);
    this.dayCycle = new DayCycle(this.threeScene);
    this.world = buildWorld(this.threeScene);
    this.fireflies = new Fireflies();
    this.threeScene.add(this.fireflies.points);
    this.crate = new PushCrate();
    this.threeScene.add(this.crate.mesh);
    this.cast = buildCast(this.threeScene);
    this.colliders = [...this.world.colliders, this.crate.box, ...this.cast.npcs.map((n) => n.collider)];

    this.houseLamp = new THREE.PointLight(0xffd9a0, 10, 22, 1.6);
    this.houseLamp.position.set(0, 5.5, 0);
    this.threeScene.add(this.houseLamp);

    this.particles = new ParticleSystem(3000);
    this.threeScene.add(this.particles.points);
    this.parts = PARTS.map((id) => {
      const part = new TvPart(id, LAYOUT.parts[id]);
      this.threeScene.add(part.group);
      return part;
    });
    this.partLights = new PartLights(this.threeScene);

    this.player = new Player(LAYOUT.spawn.x, LAYOUT.spawn.z);
    this.threeScene.add(this.player.group);
    this.followCam = new FollowCamera(this.camera);
    this.followCam.snapTo(this.player.position, this.colliders);

    this.progress = new Progress();
    this.dialogue = new Dialogue(hud.root);
    this.objectiveHud = new ObjectiveHUD(hud.root);
    this.minimap = new Minimap();
    this.markers = new MapMarkers(this.threeScene, this.minimap.radius);
    this.menu = new PauseMenu(hud.root);

    this.blackWhite = new BlackWhitePass();
    this.glitch = new GlitchPass();
    renderer.addPass(this.blackWhite);
    renderer.addPass(this.glitch);

    this.mode = 'play';
    this.paused = false;
    this.time = 0;
    this.smokeTimer = 0;
    this.talkingTo = null;
    this.unpauseTime = 0;
    this.assembly = null;
    input.lockPointer();
    hud.showMessage('¡La tele se descompuso!', 3500);
  }

  update(dt) {
    const { input } = this.game;
    if (input.justPressed('pause') && this.mode === 'play') this.togglePause();
    if (this.paused) return;

    this.time += dt;
    switch (this.mode) {
      case 'play': this.updatePlay(dt); break;
      case 'assembly': this.updateAssembly(dt); break;
      case 'ready': this.updateReady(dt); break;
      case 'unpausing': this.updateUnpausing(dt); break;
    }
    this.updateWorld(dt);
  }

  // ---- Modos ----

  updatePlay(dt) {
    const { input, hud, audio } = this.game;
    const look = input.consumeLook();
    this.followCam.rotate(look.x, look.y);

    const talking = this.dialogue.isOpen;
    this.player.frozen = talking;
    this.player.update(dt, input, this.followCam.yaw, this.colliders);
    this.crate.update(dt, this.player, this.player.wishDirection(input, this.followCam.yaw), this.colliders);
    this.followCam.update(dt, this.player.position, this.colliders);
    if (!insideHouse(this.player.position)) this.progress.leaveHouse();

    if (talking) {
      const advance = input.justPressed('grab') || input.justPressed('attack');
      if (this.dialogue.update(dt, advance)) this.finishTalk();
      else if (advance) audio.play('blip');
      hud.setPrompt(null);
    } else {
      this.updateInteraction();
      this.collectParts();
    }
    this.updateGuide();
  }

  updateAssembly(dt) {
    this.assembly.update(dt);
    if (!this.assembly.done) return;
    this.mode = 'ready';
    this.game.hud.setPrompt('E: quitar pausa');
  }

  /** La tele ya enciende en blanco y negro; solo falta que el jugador quite la pausa. */
  updateReady(dt) {
    const { input, hud, audio } = this.game;
    this.blackWhite.set(1, dt);
    if (!input.justPressed('grab')) return;
    this.progress.unpause();
    hud.setPrompt(null);
    audio.play('zap');
    this.mode = 'unpausing';
  }

  updateUnpausing(dt) {
    this.unpauseTime += dt;
    this.blackWhite.set(1, dt);
    this.glitch.set(Math.min(1, this.unpauseTime / (GLITCH_TIME * 0.7)), dt);
    if (this.unpauseTime > GLITCH_TIME) this.game.switchScene('act3');
  }

  /** Efectos y sistemas que corren en todos los modos. */
  updateWorld(dt) {
    const { player } = this;
    this.consumeEvents();
    this.dayCycle.target = timeForProgress(this.progress.step, this.progress.partCount);
    this.dayCycle.update(dt, player.position, this.camera);
    this.houseLamp.intensity = 8 + 60 * this.dayCycle.time;
    this.updateAmbience(player.position);

    for (const npc of this.cast.npcs) npc.update(dt, player.position);
    this.updateRigby(dt);
    for (const part of this.parts) part.update(dt);
    this.partLights.update(dt, this.parts, player.position);
    this.updateSmoke(dt);
    this.particles.update(dt);
  }

  /** Viento, agua, faroles y luciérnagas: lo que cambia con la hora y el tiempo. */
  updateAmbience(focus) {
    const { stars } = this.dayCycle.sample;
    updateWind(this.time);
    this.world.water.update(this.time, this.dayCycle.sample);
    this.world.lamps.update(this.time, stars, focus);
    this.fireflies.update(this.time, stars, focus);
  }

  // ---- Interacción ----

  /** Muestra el aviso del objeto más cercano con el que se puede interactuar y lo ejecuta con E. */
  updateInteraction() {
    const { input, hud } = this.game;
    const p = this.player.position;
    const npc = this.cast.npcs.find((n) => n.canTalk(p));
    const nearTv = this.progress.step === 4 && Math.hypot(p.x - LAYOUT.tv.x, p.z - LAYOUT.tv.z) < TV_DISTANCE && insideHouse(p);

    let prompt = null;
    let action = null;
    if (nearTv) {
      prompt = 'E: armar la tele';
      action = () => this.startAssembly();
    } else if (npc) {
      prompt = 'E: hablar';
      action = () => this.startTalk(npc);
    }
    hud.setPrompt(prompt);
    if (action && input.justPressed('grab')) action();
  }

  startTalk(npc) {
    const { name, lines } = dialogueFor(npc.id, this.progress);
    this.talkingTo = npc;
    npc.talking = true;
    this.dialogue.open(name, lines);
    this.game.audio.play('blip');
  }

  /** Terminó la plática: se registra en la misión y se atienden los eventos. */
  finishTalk() {
    this.talkingTo.talking = false;
    this.progress.talk(this.talkingTo.id);
    this.talkingTo = null;
  }

  collectParts() {
    const { audio, hud } = this.game;
    const chest = this.player.chest();
    for (const part of this.parts) {
      if (!part.active || part.position.distanceTo(chest) > PICKUP_DISTANCE) continue;
      if (!this.progress.collectPart(part.id)) continue;
      part.hide();
      audio.play('pickup');
      this.particles.emit({ position: part.position, count: 40, speed: 5, color: 0xffd45c, life: 0.8, gravity: -2, size: 0.1 });
      hud.showMessage(`¡Parte conseguida! (${this.progress.partCount}/${PARTS.length})`, 2200);
    }
  }

  /** Reacciona a los cambios de la misión (la lógica vive en Progress). */
  consumeEvents() {
    const { hud } = this.game;
    for (const event of this.progress.consumeEvents()) {
      switch (event.type) {
        case 'step':
          if (event.step === 2) hud.showMessage('Musculoso habló de la tienda de Jimmy, al otro lado de la calle.', 4500);
          if (event.step === 4) hud.showMessage('¡Ya tienes todas las partes! Vuelve a la sala.', 4000);
          break;
        case 'gift':
          this.receiveOldTv();
          break;
        case 'adapterDropped':
          this.dropAdapter();
          break;
      }
    }
  }

  /** Jimmy da la tele vieja: reemplaza a la descompuesta y aparecen las partes por el parque. */
  receiveOldTv() {
    const { room, oldTv } = this.world;
    room.tvBody.visible = false;
    room.tvScreen.visible = false;
    oldTv.group.visible = true;
    for (const part of this.parts) if (part.id !== 'adapter') part.show();
    this.game.hud.showMessage('Recibes una tele vieja en blanco y negro. Le faltan 4 partes.', 4500);
  }

  /** Fantasmín deja caer el adaptador de cable. */
  dropAdapter() {
    const part = this.parts.find((p) => p.id === 'adapter');
    part.show();
    this.particles.emit({ position: part.position, count: 30, speed: 4, color: 0xcfe8ff, life: 0.7, size: 0.2 });
    this.game.audio.play('zap');
    this.game.hud.showMessage('¡Fantasmín dejó caer algo!', 3000);
  }

  // ---- Armado de la tele ----

  startAssembly() {
    const { hud } = this.game;
    this.progress.assemble();
    this.mode = 'assembly';
    this.player.frozen = true;
    this.objectiveHud.setVisible(false);
    hud.setPrompt(null);
    this.assembly = new Assembly({
      camera: this.camera,
      tv: this.world.oldTv.group,
      screen: this.world.oldTv.screen,
      parts: PARTS.map((id) => this.parts.find((p) => p.id === id)),
      from: this.player.chest(),
      bwPass: this.blackWhite,
      audio: this.game.audio,
      particles: this.particles,
    });
  }

  // ---- Personajes y guía ----

  updateRigby(dt) {
    const { rigby } = this.cast;
    rigby.update(dt, { follow: this.player.position, colliders: this.colliders });
    if (rigby.teleported) {
      this.particles.emit({ position: { x: rigby.position.x, y: 0.6, z: rigby.position.z }, count: 20, speed: 3, color: 0xffe36b, life: 0.5, size: 0.15 });
    }
  }

  /** Humo y chispas de la tele descompuesta mientras no llegue la vieja. */
  updateSmoke(dt) {
    if (this.progress.step >= 3) return;
    this.smokeTimer -= dt;
    if (this.smokeTimer > 0) return;
    this.smokeTimer = 0.1;
    const top = { x: 0, y: 2.1, z: -6.1 };
    this.particles.emit({ position: top, count: 2, speed: 1, spread: 0.25, color: 0x6a6a74, life: 2.4, gravity: 0.5, size: 0.55 });
    if (Math.random() < 0.2) this.particles.emit({ position: top, count: 5, speed: 3, color: 0xffd45c, life: 0.4, size: 0.1 });
  }

  /** Objetivo en pantalla, flecha, distancia y marcadores del minimapa. */
  updateGuide() {
    const p = this.player.position;
    const world = {
      helpers: Object.fromEntries(this.cast.npcs.map((n) => [n.id, n.position])),
      jimmy: this.cast.npcs.find((n) => n.id === 'jimmy').position,
      parts: LAYOUT.parts,
      tv: LAYOUT.tv,
    };
    const target = selectTarget(this.progress, p, world);
    const dx = target.x - p.x;
    const dz = target.z - p.z;
    const yaw = this.followCam.yaw;
    const angle = Math.atan2(dx * Math.cos(yaw) - dz * Math.sin(yaw), -dx * Math.sin(yaw) - dz * Math.cos(yaw));
    this.objectiveHud.setText(this.progress.objectiveText());
    this.objectiveHud.setGuide(angle, Math.hypot(dx, dz));
    this.markers.update(p, this.player.facing, target, this.time);
  }

  /** Dibuja el minimapa encima de la imagen final (lo llama Game tras el post-proceso). */
  renderOverlay(webgl) {
    if (this.mode !== 'play') return;
    this.minimap.render(webgl, this.threeScene, this.player.position, this.followCam.yaw);
  }

  // ---- Pausa y salida ----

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

  exit() {
    const { renderer, input } = this.game;
    renderer.removePass(this.blackWhite);
    renderer.removePass(this.glitch);
    input.unlockPointer();
    this.particles.dispose();
    this.minimap.dispose();
    this.menu.hide();
  }
}
