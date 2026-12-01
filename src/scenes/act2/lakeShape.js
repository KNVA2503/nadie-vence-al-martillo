import { createAABB } from '../../physics/Collision.js';

/**
 * Colisiones del lago (lógica pura): la elipse se cubre con franjas verticales
 * de AABB altas y quietas, todas dentro del agua. Por el hueco del muelle
 * pasa una "calle" que el muelle (una caja sólida) llena hasta su final; más
 * allá una tapa cierra el resto del agua.
 *
 * @param {{x:number,z:number,a:number,b:number}} lake Centro y semiejes.
 * @param {{x:number,halfWidth:number,zEnd:number}} dock Centro del muelle y z de su punta.
 * @param {object} [o]
 * @param {number} [o.strip] Ancho de cada franja.
 * @param {number} [o.height] Alto de las cajas.
 */
export function lakeColliders(lake, dock, { strip = 2, height = 4 } = {}) {
  const boxes = [];
  const { x: cx, z: cz, a, b } = lake;
  const gap0 = dock.x - dock.halfWidth;
  const gap1 = dock.x + dock.halfWidth;
  /** Semialto de la elipse en la franja [x0, x1]: se usa el borde más lejano del centro para quedar dentro. */
  const half = (x0, x1) => {
    const far = Math.max(Math.abs(x0 - cx), Math.abs(x1 - cx));
    return far >= a ? 0 : b * Math.sqrt(1 - (far / a) ** 2);
  };
  const addStrip = (x0, x1) => {
    if (x1 - x0 < 0.05) return;
    const h = half(x0, x1);
    if (h > 0.2) boxes.push(createAABB((x0 + x1) / 2, height / 2, cz, (x1 - x0) / 2, height / 2, h));
  };

  for (let x0 = cx - a; x0 < cx + a; x0 += strip) {
    const x1 = Math.min(x0 + strip, cx + a);
    addStrip(x0, Math.min(x1, gap0));
    addStrip(Math.max(x0, gap1), x1);
  }
  // Tapa: el agua del hueco del muelle desde su punta hasta la orilla norte
  const capHalf = half(gap0, gap1);
  const capFrom = dock.zEnd;
  const capTo = cz - capHalf;
  if (capFrom > capTo) boxes.push(createAABB(dock.x, height / 2, (capFrom + capTo) / 2, dock.halfWidth, height / 2, (capFrom - capTo) / 2));
  return boxes;
}
