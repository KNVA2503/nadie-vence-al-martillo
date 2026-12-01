/** Parámetros de balance del Acto 1 (unidades de mundo ≈ metros, tiempos en segundos). */

export const HERO = {
  speed: 5.2,
  partnerSpeed: 4.4,
  jumpSpeed: 9.5,
  gravity: 28,
  health: 10,
  lives: 3,
  hurtTime: 0.35,
  downTime: 0.9,
  /** Invulnerabilidad al levantarse o tras reaparecer. */
  grace: 1.2,
  halfW: 0.45,
  halfD: 0.4,
  height: 2,
  carrySpeed: 0.75,
};

/** Ataques del jugador. `low` = golpe a ras de piso (patada baja). */
export const ATTACKS = {
  punch: { name: 'punch', damage: 1, reach: 1.3, start: 0.06, end: 0.2, total: 0.3, low: false },
  kick: { name: 'kick', damage: 2, reach: 1.7, start: 0.12, end: 0.3, total: 0.48, low: true },
};

export const PROP = { damage: 3, throwSpeed: 14, flightTime: 0.85, respawn: 5, grabReach: 1.6 };

/** Cuántos golpes inútiles al mini jefe pasan antes de mostrar la pista. */
export const HINT_AFTER = 3;
/** Golpes que aguanta El Martillo; con el último (1 restante) ocurre el giro. */
export const MARTILLO_HITS = 4;

/**
 * Enemigos. `windup` telegrafía; el ataque dura `attackTime` y lastima en la
 * ventana [hitStart, hitEnd] contada desde que empieza.
 */
export const ENEMIES = {
  thug: {
    health: 3, speed: 2.3, attackRange: 1.3, laneTol: 0.35,
    windup: 0.5, attackTime: 0.3, hitStart: 0.08, hitEnd: 0.22, recover: 0.6, cooldown: 0.9,
    hitstun: 0.35, comboLimit: 3, knockback: 0.35, knockSpeed: 5, knockdown: 0.8, deathTime: 0.9,
    damage: 1, attackReach: 1.3, height: 1.8, halfW: 0.4, halfD: 0.4, score: 200,
  },
  miniBoss: {
    health: 3, speed: 1.5, attackRange: 2.1, laneTol: 0.5,
    windup: 1.4, attackTime: 0.45, hitStart: 0.1, hitEnd: 0.35, recover: 0.9, cooldown: 0.9,
    hitstun: 0.2, comboLimit: 99, knockback: 0.4, knockSpeed: 3, knockdown: 1.4, deathTime: 1.4,
    damage: 2, attackReach: 2.3, height: 2.6, halfW: 0.9, halfD: 0.6, score: 1000,
  },
  martillo: {
    // La salud real vive en MartilloHealth; aquí es enorme para que la FSM nunca lo mate.
    health: 999, speed: 1.7, attackRange: 2.6, laneTol: 0.5,
    windup: 1.0, attackTime: 0.4, hitStart: 0.12, hitEnd: 0.32, recover: 1.1, cooldown: 0.8,
    hitstun: 0, comboLimit: 999, knockback: 0.4, knockSpeed: 2.5, knockdown: 2.2, deathTime: 1,
    damage: 3, attackReach: 2.7, height: 3, halfW: 0.8, halfD: 0.6, score: 0,
  },
};
