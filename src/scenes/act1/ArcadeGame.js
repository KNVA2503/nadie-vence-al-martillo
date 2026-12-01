import { HERO } from './params.js';
import { SECTIONS, LOCK_MARGIN } from './sections.js';
import { HALF_VIEW, cameraLimits, followCamera, playerLimits } from './lanes.js';
import { HintCounter, MartilloHealth } from './combatRules.js';
import { PartnerBrain } from './partnerBrain.js';
import { Hero } from './Hero.js';
import { Enemy } from './Enemy.js';
import { ArcadeWorld } from './ArcadeWorld.js';
import { ArcadeHud } from './ArcadeHud.js';
import { ArcadeFx } from './ArcadeFx.js';
import { ArcadeProps } from './ArcadeProps.js';
import { ArcadeCombat } from './ArcadeCombat.js';
import { buildMartillo, buildMordecai, buildPinkMonster, buildRigby, buildThug } from './ArcadeModels.js';

const CONTINUE_SECONDS = 10;
const GAME_OVER_SECONDS = 3;
const TITLE_SECONDS = 2.5;
const ENEMY_MODELS = {
  thug: (variant) => buildThug(variant),
  miniBoss: () => buildPinkMonster(),
  martillo: () => buildMartillo(),
};
/** Desfase en profundidad de cada matón para que no se encimen al rodear al jugador. */
const LANE_OFFSETS = [-0.45, 0.45, 0];
const IDLE_INTENT = { moveX: 0, moveZ: 0, punch: false, kick: false, jump: false, grab: false, confirm: false };

/**
 * El juego dentro de la tele: beat 'em up 2.5D en tres secciones. Posee el
 * mundo (escena ortográfica), los héroes, los enemigos, los muebles y el HUD,
 * y avanza todo con `update(dt, intent)`.
 * intent = { moveX, moveZ, punch, kick, jump, grab, confirm }
 */
export class ArcadeGame {
  /**
   * @param {object} o
   * @param {import('../../core/Audio.js').GameAudio} o.audio
   * @param {() => void} o.onTwist El Martillo quedó a un golpe: arranca el giro.
   * @param {() => void} o.onGameOver Se acabó el CONTINUE.
   */
  constructor({ audio, onTwist, onGameOver }) {
    this.audio = audio;
    this.onTwist = onTwist;
    this.onGameOver = onGameOver;
    this.world = new ArcadeWorld();
    this.hud = new ArcadeHud();
    this.fx = new ArcadeFx(this.world.scene);
    this.props = new ArcadeProps(this.world.scene);
    this.combat = new ArcadeCombat(this);
    this.brain = new PartnerBrain();

    this.player = new Hero(buildMordecai(), 3, 0, HERO.speed);
    this.partner = new Hero(buildRigby(), 1.5, 0.8, HERO.partnerSpeed);
    this.world.scene.add(this.player.model.group, this.partner.model.group);

    this.lives = HERO.lives;
    this.score = 0;
    this.time = 0;
    this.started = false;
    this.mode = 'play'; // play | continue | gameover
    this.continueTimer = 0;
    this.message = null;
    this.titleTimer = 0;
    this.enterSection(0);
  }

  get section() {
    return SECTIONS[this.sectionIndex];
  }

  /** El jugador ya tiene el control: muestra el título de la sección. */
  begin() {
    this.started = true;
    this.titleTimer = TITLE_SECONDS;
  }

  /** Texto de combate en pantalla (pista, "¡No le hace nada!"). */
  say(text, color) {
    this.message = { text, color, ttl: 1.6 };
  }

  // ---- Secciones ----

  /** Carga la sección i y coloca a los héroes al inicio (también sirve para reintentar). */
  enterSection(i) {
    this.loadSection(i);
    const x = this.section.xStart + 3;
    this.player.revive(x, 0);
    this.partner.revive(x - 1.5, 0.8);
    this.camX = this.section.xStart + HALF_VIEW;
  }

  /** Prepara enemigos pendientes, muebles y contadores de la sección. */
  loadSection(i) {
    this.sectionIndex = i;
    for (const e of this.enemies ?? []) this.world.scene.remove(e.model.group);
    this.enemies = [];
    this.pending = this.section.spawns.map((s) => ({ ...s }));
    this.locked = false;
    this.cleared = false;
    this.spawnClock = 0;
    this.spawned = 0;
    this.hints = new HintCounter();
    this.martillo = new MartilloHealth();
    this.props.setup(this.section);
    if (this.started) this.titleTimer = TITLE_SECONDS;
  }

  spawn(spec) {
    const x = this.section.arenaX + spec.side * (HALF_VIEW + 1.5);
    const enemy = new Enemy(spec.kind, ENEMY_MODELS[spec.kind](spec.variant), x, spec.z);
    enemy.laneOffset = spec.kind === 'thug' ? LANE_OFFSETS[this.spawned % LANE_OFFSETS.length] : 0;
    this.spawned += 1;
    this.world.scene.add(enemy.model.group);
    this.enemies.push(enemy);
  }

  // ---- Bucle ----

  update(dt, intent = IDLE_INTENT) {
    this.time += dt;
    this.titleTimer = Math.max(0, this.titleTimer - dt);
    if (this.message) {
      this.message.ttl -= dt;
      if (this.message.ttl <= 0) this.message = null;
    }

    if (this.mode === 'play') this.updatePlay(dt, intent);
    else this.updateContinue(dt, intent);

    this.fx.update(dt);
    this.world.setCameraX(this.camX);
    this.player.sync();
    this.partner.sync();
    for (const e of this.enemies) e.sync();
    this.hud.draw(this.hudView());
  }

  updatePlay(dt, intent) {
    const { player, partner, enemies } = this;
    const limits = playerLimits(this.section, this.locked, this.cleared, this.camX);
    player.update(dt, intent, limits);
    if (intent.grab) this.grab();
    partner.update(dt, this.brain.think(dt, partner, player, enemies), limits);
    if (player.isOut) {
      this.loseLife();
      return;
    }

    if (!this.locked && !this.cleared && player.pos.x >= this.section.arenaX - LOCK_MARGIN) this.locked = true;
    if (this.locked) this.spawnPending(dt);
    for (const enemy of enemies) this.updateEnemy(enemy, dt);

    this.combat.heroAttack(player, true);
    this.combat.heroAttack(partner, false);
    this.combat.enemyAttacks();
    this.combat.propFlights();
    this.props.update(dt, player);

    this.enemies = enemies.filter((e) => {
      if (e.fsm.removed) this.world.scene.remove(e.model.group);
      return !e.fsm.removed;
    });
    this.checkProgress();
    this.camX = followCamera(this.camX, player.pos.x, cameraLimits(this.section, this.locked, this.cleared), dt);
  }

  spawnPending(dt) {
    this.spawnClock += dt;
    while (this.pending.length && this.pending[0].delay <= this.spawnClock) this.spawn(this.pending.shift());
  }

  updateEnemy(enemy, dt) {
    const target = { x: this.player.pos.x, z: this.player.pos.z + enemy.laneOffset };
    if (enemy.update(dt, target).includes('dying')) {
      this.audio.play('kill');
      this.score += enemy.def.score;
      this.fx.burst(enemy.pos.x, 1.2, enemy.pos.z, 0xfcfcfc, 12);
    }
  }

  /** Sección limpia → se abre el paso; al cruzar el borde se carga la siguiente. */
  checkProgress() {
    if (this.locked && !this.pending.length && !this.enemies.length) {
      this.locked = false;
      this.cleared = true;
      this.audio.play('coin');
    }
    if (this.cleared && this.player.pos.x >= this.section.xEnd && this.sectionIndex < SECTIONS.length - 1) {
      this.loadSection(this.sectionIndex + 1);
    }
  }

  /** E: lanza el mueble que carga o agarra el más cercano. */
  grab() {
    const { player, props, audio } = this;
    if (player.state !== 'idle') return;
    if (player.carrying) {
      props.throwFrom(player.carrying, player);
      player.carrying = null;
      audio.play('throw');
      return;
    }
    const item = props.nearest(player.pos);
    if (!item) return;
    props.pickUp(item);
    player.carrying = item;
    audio.play('coin');
  }

  // ---- Vidas y CONTINUE ----

  loseLife() {
    this.lives -= 1;
    if (this.lives > 0) {
      this.player.revive(this.player.pos.x, this.player.pos.z);
      return;
    }
    this.mode = 'continue';
    this.continueTimer = CONTINUE_SECONDS;
    this.lastTick = CONTINUE_SECONDS;
  }

  updateContinue(dt, intent) {
    if (this.mode === 'gameover') {
      this.continueTimer -= dt;
      if (this.continueTimer <= 0) this.onGameOver();
      return;
    }
    if (intent.confirm || intent.punch || intent.jump) {
      this.lives = HERO.lives;
      this.mode = 'play';
      this.audio.play('coin');
      this.enterSection(this.sectionIndex);
      return;
    }
    this.continueTimer -= dt;
    if (Math.ceil(this.continueTimer) < this.lastTick) {
      this.lastTick = Math.ceil(this.continueTimer);
      this.audio.play('blip');
    }
    if (this.continueTimer <= 0) {
      this.mode = 'gameover';
      this.continueTimer = GAME_OVER_SECONDS;
    }
  }

  // ---- HUD ----

  /** Barra de jefe del mini jefe o de El Martillo si están en escena. */
  bossBar() {
    for (const e of this.enemies) {
      if (e.kind === 'miniBoss') return { name: 'MONSTRUO ROSA', fraction: e.fsm.health / e.def.health };
      if (e.kind === 'martillo') return { name: 'EL MARTILLO', fraction: this.martillo.fraction };
    }
    return null;
  }

  hudView() {
    const last = this.sectionIndex === SECTIONS.length - 1;
    return {
      health: this.player.health.fraction,
      lives: Math.max(0, this.lives),
      score: this.score,
      boss: this.bossBar(),
      title: this.titleTimer > 0 && this.mode === 'play' ? { line1: this.section.title, line2: this.section.subtitle } : null,
      message: this.message,
      go: this.cleared && !last && Math.floor(this.time * 3) % 2 === 0,
      continueSeconds: this.mode === 'continue' ? Math.max(0, Math.ceil(this.continueTimer) - 1) : null,
      gameOver: this.mode === 'gameover',
    };
  }
}
