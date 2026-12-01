import * as THREE from 'three';

const mix = THREE.MathUtils.lerp;
/** Acerca `current` a `target` con suavizado exponencial (tasa `k` por segundo). */
const approach = (current, target, k, dt) => current + (target - current) * (1 - Math.exp(-k * dt));
const easeOut = (t) => 1 - (1 - t) ** 3;

/** Golpe (progreso 0..1): el brazo sale rápido hacia el frente y regresa. Devuelve [ángulo, fuerza]. */
function punchArm(p) {
  if (p < 0.35) return [mix(0.5, -1.7, easeOut(p / 0.35)), p / 0.35];
  const back = (p - 0.35) / 0.65;
  return [mix(-1.7, 0, back), 1 - back];
}

/** Lanzamiento (progreso 0..1): latigazo desde atrás de la cabeza al frente y relajación. */
function throwArms(p) {
  if (p < 0.3) return [mix(-2.9, 0.35, easeOut(p / 0.3)), p / 0.3];
  const back = (p - 0.3) / 0.7;
  return [mix(0.35, 0, back), 1 - back];
}

/**
 * Animación procedural de un personaje armado con CharacterParts. Cada cuadro
 * se calcula una pose a partir del estado (velocidad, aire, carga, golpe,
 * lanzamiento, voltereta, plática) y los pesos se suavizan para que el paso
 * de caminar a correr, saltar o cargar no se vea brusco.
 *
 * El modelo puede traer `eyes` (parpadeo), `mouth` (plática), `head`, `tail`,
 * `hovers` (flota) y `pinned` (partes que no se animan, p. ej. la mano en la cabeza).
 */
export class CharacterAnimator {
  /** @param {{rig: THREE.Group, parts: object, eyes?: THREE.Group[], mouth?: THREE.Mesh, head?: THREE.Group, tail?: THREE.Group, hovers?: boolean, pinned?: string[]}} model */
  constructor(model) {
    this.model = model;
    this.rigY = model.rig.position.y;
    this.pinned = new Set(model.pinned ?? []);
    this.phase = Math.random() * 6.28;
    this.time = Math.random() * 10;
    this.move = 0;
    this.air = 0;
    this.carry = 0;
    this.talk = 0;
    this.greet = 0;
    this.blinkIn = 1 + Math.random() * 3;
    this.blink = 0;
  }

  /**
   * @param {number} dt
   * @param {object} s Estado del personaje.
   * @param {number} [s.speed] Velocidad horizontal normalizada (0 quieto, 1 caminata normal, hasta ~1.3 corriendo).
   * @param {boolean} [s.grounded]
   * @param {number} [s.vy] Velocidad vertical (para elegir pose de subida o de caída).
   * @param {boolean} [s.carrying] Lleva un mueble sobre la cabeza.
   * @param {number} [s.punch] Progreso 0..1 del golpe (-1 si no hay).
   * @param {number} [s.throwing] Progreso 0..1 del lanzamiento (-1 si no hay).
   * @param {number} [s.roll] Progreso 0..1 de la voltereta (-1 si no hay).
   * @param {boolean} [s.talking]
   * @param {boolean} [s.greeting] Levanta una mano para saludar.
   */
  update(dt, { speed = 0, grounded = true, vy = 0, carrying = false, punch = -1, throwing = -1, roll = -1, talking = false, greeting = false }) {
    this.time += dt;
    const t = this.time;
    this.move = approach(this.move, Math.min(1.3, speed), 10, dt);
    this.air = approach(this.air, grounded ? 0 : 1, 14, dt);
    this.carry = approach(this.carry, carrying ? 1 : 0, 12, dt);
    this.talk = approach(this.talk, talking ? 1 : 0, 8, dt);
    this.greet = approach(this.greet, greeting ? 1 : 0, 6, dt);
    const { move, air } = this;
    const walking = Math.min(1, move);
    const idle = 1 - walking;
    this.phase += dt * (5 + 7 * move) * Math.min(1, move * 4);
    const swing = Math.sin(this.phase) * walking * 0.85;
    const rising = vy > 0;

    // Cada miembro: rotación en X (adelante/atrás) y en Z (hacia los lados)
    let legL = swing;
    let legR = -swing;
    let armL = -swing * 0.9 + Math.sin(t * 1.7) * 0.05 * idle;
    let armR = -armL;
    let armLz = 0.04 + Math.sin(t * 1.7) * 0.02 * idle;
    let armRz = -armLz;

    // Aire: al subir, brazos arriba y una pierna adelantada; al caer, brazos abiertos
    legL = mix(legL, rising ? 0.7 : 0.25, air);
    legR = mix(legR, rising ? -0.35 : -0.2, air);
    armL = mix(armL, rising ? -2.5 : -0.5, air);
    armR = mix(armR, rising ? -2.5 : -0.5, air);
    armLz = mix(armLz, rising ? 0.3 : 1.15, air);
    armRz = -armLz;

    // Carga: los dos brazos arriba sosteniendo el mueble
    const held = -2.85 + Math.sin(this.phase * 2) * 0.05 * walking;
    armL = mix(armL, held, this.carry);
    armR = mix(armR, held, this.carry);
    armLz = mix(armLz, 0.12, this.carry);
    armRz = -armLz;

    // Plática y saludo (solo con las manos libres)
    const free = (1 - this.carry) * idle;
    armR = mix(armR, -0.7 + Math.sin(t * 5.2) * 0.4, this.talk * free);
    armL = mix(armL, -0.35 + Math.sin(t * 4.1 + 1) * 0.25, this.talk * free * 0.8);
    armRz = mix(armRz, -0.5 - Math.sin(t * 2.6) * 0.15, this.talk * free);
    armRz = mix(armRz, -1.1 - Math.sin(t * 7) * 0.15, this.greet * free * (1 - this.talk));

    let lean = 0.1 * walking;
    let twist = Math.sin(this.phase) * 0.14 * walking;
    let spin = 0;

    if (punch >= 0) {
      const [angle, force] = punchArm(punch);
      armR = angle;
      twist -= force * 0.5;
      lean += 0.12;
    }
    if (throwing >= 0) {
      const [angle, force] = throwArms(throwing);
      armL = armR = angle;
      lean += 0.35 * force;
    }
    if (roll >= 0) {
      // Hecho bolita: piernas y brazos recogidos mientras el cuerpo da la vuelta
      legL = legR = -1.4;
      armL = armR = -1.2;
      armLz = 0.35;
      armRz = -0.35;
      spin = roll * Math.PI * 2;
      lean = twist = 0;
    }

    this.pose(legL, legR, armL, armR, armLz, armRz);
    this.applyBody(t, walking, idle, lean, twist, spin);
    this.applyFace(dt, t);
  }

  /** Escribe las rotaciones de brazos y piernas (salta las partes fijas y las que no existen). */
  pose(legL, legR, armL, armR, armLz, armRz) {
    const { parts } = this.model;
    const set = (name, x, z = 0) => {
      const part = parts[name];
      if (!part || this.pinned.has(name)) return;
      part.rotation.x = x;
      part.rotation.z = z;
    };
    set('leftLeg', legL);
    set('rightLeg', legR);
    set('leftArm', armL, armLz);
    set('rightArm', armR, armRz);
  }

  /** Respiración, rebote del paso, inclinación, giro de cadera, flote y cola. */
  applyBody(t, walking, idle, lean, twist, spin) {
    const { rig, head, tail, hovers } = this.model;
    const bob = Math.abs(Math.sin(this.phase)) * 0.055 * walking * (1 - this.air);
    const breath = Math.sin(t * 2.2) * 0.012 * idle;
    const float = hovers ? Math.sin(t * 1.6) * 0.14 : 0;
    rig.position.y = this.rigY + bob + breath + float;
    rig.rotation.x = lean + spin;
    rig.rotation.y = twist;
    rig.rotation.z = hovers ? Math.sin(t * 1.1) * 0.08 : 0;
    if (head) {
      head.rotation.y = -twist * 0.6;
      head.rotation.x = Math.sin(t * 6.3) * 0.05 * this.talk - lean * 0.5 + Math.sin(t * 1.3) * 0.015 * idle;
    }
    if (tail) tail.rotation.y = Math.sin(t * 3.1) * (0.12 + 0.2 * walking);
  }

  /** Parpadeo aleatorio y boca que se abre y cierra al hablar. */
  applyFace(dt, t) {
    const { eyes, mouth } = this.model;
    this.blinkIn -= dt;
    if (this.blinkIn <= 0) {
      this.blink = 0.14;
      this.blinkIn = 2 + Math.random() * 3.5;
    }
    this.blink = Math.max(0, this.blink - dt);
    const lid = this.blink > 0 ? 0.12 : 1;
    for (const eye of eyes ?? []) eye.scale.y = lid;
    if (mouth) {
      const open = this.talk * Math.abs(Math.sin(t * 11)) * (0.6 + 0.4 * Math.sin(t * 3.7));
      mouth.scale.y = mouth.userData.baseY + open * 0.9;
    }
  }
}
