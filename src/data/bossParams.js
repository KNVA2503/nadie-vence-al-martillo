/**
 * Parámetros de El Martillo y del equilibrio de la pelea. Todos los tiempos
 * están en segundos y las distancias en metros. La fase 1 es deliberadamente
 * indulgente (un jugador casual debe sobrevivir); las fases 2 y 3 aceleran
 * mediante `phaseSpeed`.
 */
export const BOSS_PARAMS = {
  name: 'EL MARTILLO',
  maxHealth: 300,
  /** Fracción de vida bajo la cual empieza la fase 2 y la fase 3. */
  phaseThresholds: [0.66, 0.33],
  /** Multiplicador de velocidad por fase (persecución, recuperación y cadencia). */
  phaseSpeed: [1, 1.25, 1.55],
  chaseSpeed: 2.2,
  /** Pausa tras terminar la intro (banner incluido) antes del primer ataque. */
  firstAttackDelay: 2.5,
  /** Pausa entre el fin de la recuperación y el siguiente ataque. */
  attackInterval: 3.6,
  /** Tiempo indefenso tras cada ataque. */
  recoverTime: 2.2,
  stunTime: 1.8,
  /** Segundos tras un aturdimiento en que no se puede volver a aturdir. */
  stunImmunity: 3,
  sweepRange: 5,
  slamRange: 12,
  /** Rapidez de las bolas de energía (m/s, antes del multiplicador de fase). */
  ballSpeed: 5,
  attacks: {
    // windup: segundos de preparación (telegrafía); total: duración completa.
    slam: { windup: 1.1, total: 1.9 },
    energyBall: { windup: 0.9, total: 1.6 },
    sweep: { windup: 0.7, total: 1.2 },
  },
  /** Dónde aparece el jefe al salir de la tele (≥ 9 m del jugador). */
  spawn: { x: -3, z: -4.2 },
};

/** Parámetros del jugador y de los corazones de ayuda. */
export const PLAYER_PARAMS = {
  startX: 2,
  startZ: 4.5,
  hearts: 5,
  /** Invulnerabilidad tras recibir un golpe (con parpadeo). */
  hitInvulnerable: 1.5,
  /** Daño máximo de cualquier ataque, en corazones. */
  maxDamagePerHit: 1,
  /** Cada cuántos segundos puede aparecer un corazón de ayuda. */
  heartSpawnInterval: 40,
  /** Solo aparece si el jugador tiene menos corazones que esto. */
  heartSpawnBelow: 3,
  /** Radio de recogida del corazón. */
  heartPickupRadius: 1.1,
  /** Segundos que dura un corazón en el suelo antes de desvanecerse. */
  heartLifetime: 30,
};
