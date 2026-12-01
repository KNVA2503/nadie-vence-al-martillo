/**
 * Encuadre de la cámara durante la pelea (lógica pura). Con el jefe de 5.5 m de
 * alto, mirar un poco hacia abajo (como en terreno plano) deja su cara fuera
 * de cuadro o debajo de la barra de vida. Esta función dice cuánto hay que
 * subir la mirada (restar a la inclinación) para que la parte alta de la
 * cabeza entre con margen, y solo cuando el jugador está mirando hacia el jefe.
 */

/** Tope de corrección (rad): más que esto la cámara dejaría de mostrar el piso cerca del jugador. */
const MAX_ASSIST = 0.6;
/** La cámara no baja de esta inclinación por la corrección (mirando un poco hacia arriba). */
const MIN_PITCH = -0.15;

const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Posición de la cámara dado el pivote, el giro, la inclinación y la distancia. */
function cameraFrom(pivot, yaw, pitch, distance) {
  const cp = Math.cos(pitch);
  return {
    x: pivot.x + Math.sin(yaw) * cp * distance,
    y: pivot.y + Math.sin(pitch) * distance,
    z: pivot.z + Math.cos(yaw) * cp * distance,
  };
}

/**
 * @param {object} o
 * @param {{x:number,y:number,z:number}} o.pivot Punto que sigue la cámara.
 * @param {number} o.yaw Giro horizontal de la cámara.
 * @param {number} o.pitch Inclinación del jugador (positivo = mirar hacia abajo).
 * @param {number} o.distance Distancia cámara-pivote.
 * @param {{x:number,z:number,topY:number}} o.focus Jefe: posición y altura de lo que debe verse.
 * @param {number} o.halfFov Mitad del campo de visión vertical (rad).
 * @param {number} o.margin Ángulo (rad) que se reserva arriba para el HUD.
 * @returns {number} Cuánto restar a la inclinación (rad, ≥ 0).
 */
export function bossFramingAssist({ pivot, yaw, pitch, distance, focus, halfFov, margin }) {
  const start = cameraFrom(pivot, yaw, pitch, distance);
  const dx = focus.x - start.x;
  const dz = focus.z - start.z;
  const flat = Math.hypot(dx, dz) || 1;
  // ¿Mira el jugador hacia el jefe? (coseno entre la dirección de la cámara y la del jefe)
  const facing = (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / flat;
  const weight = smoothstep(0.55, 0.9, facing);
  if (weight === 0) return 0;

  // Al subir la mirada la cámara baja y el jefe se ve más arriba: se afina en pocas iteraciones
  let assist = 0;
  for (let i = 0; i < 3; i++) {
    const cam = cameraFrom(pivot, yaw, pitch - assist, distance);
    const elevation = Math.atan2(focus.topY - cam.y, Math.hypot(focus.x - cam.x, focus.z - cam.z));
    const maxPitch = halfFov - margin - elevation;
    assist = Math.max(0, pitch - maxPitch);
  }
  return Math.min(assist, MAX_ASSIST, Math.max(0, pitch - MIN_PITCH)) * weight;
}
