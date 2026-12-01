import { Health } from '../../entities/Health.js';
import { attackBox, bodyBox } from './hitboxes.js';
import { clamp, stepLane } from './lanes.js';
import { ATTACKS, HERO } from './params.js';
import { poseModel } from './ArcadePoses.js';

const BODY = { halfW: HERO.halfW, halfD: HERO.halfD, height: HERO.height };

/**
 * Peleador controlado por una "intención" (teclado o CPU): Mordecai y Rigby.
 * Estados: idle (caminar/saltar), attack, hurt, down, dead.
 * intent = { moveX, moveZ, faceX?, punch, kick, jump }
 */
export class Hero {
  /**
   * @param {import('./ArcadeModels.js').ArcadeModel} model
   * @param {number} x
   * @param {number} z
   * @param {number} speed
   */
  constructor(model, x, z, speed) {
    this.model = model;
    this.speed = speed;
    this.pos = { x, y: 0, z };
    this.vy = 0;
    this.facing = 1;
    this.health = new Health(HERO.health);
    this.state = 'idle';
    this.timer = 0;
    this.attack = null;
    this.attackT = 0;
    /** Enemigos ya golpeados en el ataque en curso (un golpe por objetivo). */
    this.hits = new Set();
    this.knockDir = 1;
    /** Mueble que carga (lo maneja ArcadeGame). */
    this.carrying = null;
    this.walking = false;
    this.clock = 0;
  }

  get onGround() {
    return this.pos.y <= 0;
  }

  bodyBox() {
    return bodyBox(this.pos, BODY);
  }

  /** Reaparece con la salud llena y un rato de invulnerabilidad. */
  revive(x, z) {
    this.pos.x = x;
    this.pos.z = z;
    this.pos.y = 0;
    this.vy = 0;
    this.health.current = this.health.max;
    this.health.grantInvulnerability(HERO.grace * 1.5);
    this.state = 'idle';
    this.carrying = null;
  }

  update(dt, intent, limits) {
    this.clock += dt;
    this.health.update(dt);
    this.timer -= dt;
    this.walking = false;

    switch (this.state) {
      case 'down':
        if (this.timer > HERO.downTime - 0.3) this.pos.x += this.knockDir * 3 * dt;
        if (this.timer <= 0) {
          if (this.health.isDead) this.state = 'dead';
          else {
            this.state = 'idle';
            this.health.grantInvulnerability(HERO.grace);
          }
        }
        break;
      case 'hurt':
        this.pos.x += this.knockDir * 2.5 * dt;
        if (this.timer <= 0) this.state = 'idle';
        break;
      case 'attack':
        this.attackT += dt;
        if (this.attackT >= this.attack.total) this.state = 'idle';
        break;
      case 'idle':
        this.control(dt, intent, limits);
        break;
    }

    // Gravedad y salto
    if (this.pos.y > 0 || this.vy > 0) {
      this.vy -= HERO.gravity * dt;
      this.pos.y = Math.max(0, this.pos.y + this.vy * dt);
      if (this.pos.y === 0) this.vy = 0;
    }
    this.pos.x = clamp(this.pos.x, limits.min, limits.max);
  }

  control(dt, intent, limits) {
    const dir = { x: intent.moveX, z: intent.moveZ };
    const speed = this.speed * (this.carrying ? HERO.carrySpeed : 1);
    stepLane(this.pos, dir, speed, dt, limits);
    this.walking = dir.x !== 0 || dir.z !== 0;
    const face = intent.faceX || intent.moveX;
    if (Math.abs(face) > 0.1) this.facing = Math.sign(face);

    if (intent.jump && this.onGround) this.vy = HERO.jumpSpeed;
    if (this.carrying) return;
    if (intent.punch) this.startAttack('punch');
    else if (intent.kick) this.startAttack('kick');
  }

  startAttack(name) {
    this.state = 'attack';
    this.attack = ATTACKS[name];
    this.attackT = 0;
    this.hits.clear();
  }

  /** Ataque en su ventana de daño: { attack, box } o null. */
  activeAttack() {
    if (this.state !== 'attack' || this.attackT < this.attack.start || this.attackT > this.attack.end) return null;
    return { attack: this.attack, box: attackBox(this.pos, this.facing, this.attack) };
  }

  /**
   * Recibe un golpe. Devuelve false si lo evitó la invulnerabilidad.
   * Con `knockdown` (o si es el golpe final) cae al piso.
   */
  receiveHit(damage, dir, knockdown) {
    if (this.state === 'dead' || !this.health.damage(damage)) return false;
    this.knockDir = dir;
    this.carrying = null;
    if (knockdown || this.health.isDead) {
      this.state = 'down';
      this.timer = HERO.downTime;
      this.health.grantInvulnerability(HERO.downTime + HERO.grace);
    } else {
      this.state = 'hurt';
      this.timer = HERO.hurtTime;
    }
    return true;
  }

  /** Se acabó la caída y no queda salud. */
  get isOut() {
    return this.state === 'dead';
  }

  /** Aplica la pose y la posición al modelo. */
  sync() {
    const m = this.model;
    switch (this.state) {
      case 'attack':
        poseModel(m, this.attack.name, this.attackT / this.attack.total);
        break;
      case 'hurt':
        poseModel(m, 'hurt');
        break;
      case 'down':
      case 'dead':
        poseModel(m, 'down', HERO.downTime - Math.max(0, this.timer));
        break;
      default:
        if (this.carrying) poseModel(m, 'carry', this.clock);
        else if (!this.onGround) poseModel(m, 'jump');
        else poseModel(m, this.walking ? 'walk' : 'idle', this.clock);
    }
    // Parpadeo mientras es invulnerable (menos cuando está en el piso)
    m.group.visible = !(this.health.invulnerable && this.state === 'idle' && Math.floor(this.clock * 20) % 2 === 0);
    m.place(this.pos.x, this.pos.y, this.pos.z, this.facing);
  }
}
