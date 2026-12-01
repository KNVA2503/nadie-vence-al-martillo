/**
 * Reglas puras del empuje de la caja del lago (sin Three.js).
 * La caja es una AABB { min, max } que se modifica en el lugar.
 */

const EPS = 1e-4;

/**
 * Dirección en la que se empuja la caja: opuesta a la normal del contacto
 * (que apunta de la caja al jugador), solo si el jugador camina hacia ella
 * y el contacto es lateral (no está parado encima).
 * @param {{nx:number,ny:number,nz:number}} contact
 * @param {{x:number,z:number}} wish Dirección deseada del jugador (módulo ≤ 1).
 * @returns {{x:number,z:number}|null} Eje unitario de empuje.
 */
export function pushDirection(contact, wish) {
  if (Math.abs(contact.ny) > 0.5) return null;
  const horizontal = Math.hypot(contact.nx, contact.nz);
  if (horizontal < 1e-6) return null;
  const into = (-contact.nx * wish.x - contact.nz * wish.z) / horizontal;
  if (into < 0.3) return null;
  // Se empuja solo por el eje dominante, como una caja sobre una cuadrícula
  if (Math.abs(contact.nx) >= Math.abs(contact.nz)) return { x: -Math.sign(contact.nx), z: 0 };
  return { x: 0, z: -Math.sign(contact.nz) };
}

/**
 * Desliza la caja hasta `dist` metros en el eje `dir`, deteniéndose junto a
 * los obstáculos y dentro de los límites.
 * @param {{min:object,max:object}} crate
 * @param {{x:number,z:number}} dir Eje unitario (de pushDirection).
 * @param {number} dist
 * @param {{min:object,max:object}[]} obstacles
 * @param {{minX:number,maxX:number,minZ:number,maxZ:number}} bounds Zona donde puede estar la caja.
 * @returns {number} Metros que se movió realmente.
 */
export function pushCrate(crate, dir, dist, obstacles, bounds) {
  const axis = dir.x !== 0 ? 'x' : 'z';
  const other = axis === 'x' ? 'z' : 'x';
  const sign = dir[axis];
  const [lo, hi] = axis === 'x' ? [bounds.minX, bounds.maxX] : [bounds.minZ, bounds.maxZ];
  let allowed = Math.min(dist, sign > 0 ? hi - crate.max[axis] : crate.min[axis] - lo);

  for (const box of obstacles) {
    if (box === crate) continue;
    const overlapsY = box.min.y < crate.max.y - EPS && box.max.y > crate.min.y + EPS;
    const overlapsOther = box.min[other] < crate.max[other] - EPS && box.max[other] > crate.min[other] + EPS;
    if (!overlapsY || !overlapsOther) continue;
    const gap = sign > 0 ? box.min[axis] - crate.max[axis] : crate.min[axis] - box.max[axis];
    if (gap >= -EPS) allowed = Math.min(allowed, gap);
  }

  const moved = Math.max(0, allowed);
  crate.min[axis] += sign * moved;
  crate.max[axis] += sign * moved;
  return moved;
}
