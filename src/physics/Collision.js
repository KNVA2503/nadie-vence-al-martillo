/**
 * Colisiones geométricas puras (sin dependencia de Three.js).
 * Los puntos son objetos { x, y, z }; cualquier Vector3 también sirve.
 * Una caja (AABB) es { min, max }; una cápsula es { a, b, radius },
 * donde a y b son los extremos de su segmento central.
 */

/** Crea una AABB a partir de su centro y sus semi-extensiones. */
export function createAABB(cx, cy, cz, hx, hy, hz) {
  return {
    min: { x: cx - hx, y: cy - hy, z: cz - hz },
    max: { x: cx + hx, y: cy + hy, z: cz + hz },
  };
}

/** Cápsula vertical cuya base (pies) está en (x, y, z). */
export function verticalCapsule(x, y, z, radius, height) {
  return {
    a: { x, y: y + radius, z },
    b: { x, y: y + Math.max(radius, height - radius), z },
    radius,
  };
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** ¿Se traslapan dos AABB? */
export function aabbOverlap(p, q) {
  return (
    p.min.x <= q.max.x && p.max.x >= q.min.x &&
    p.min.y <= q.max.y && p.max.y >= q.min.y &&
    p.min.z <= q.max.z && p.max.z >= q.min.z
  );
}

/** ¿Se tocan dos esferas? */
export function sphereOverlap(c1, r1, c2, r2) {
  const dx = c1.x - c2.x;
  const dy = c1.y - c2.y;
  const dz = c1.z - c2.z;
  const r = r1 + r2;
  return dx * dx + dy * dy + dz * dz <= r * r;
}

/** Punto de la caja más cercano a p (se obtiene recortando cada coordenada). */
export function closestPointOnAabb(p, box) {
  return {
    x: clamp(p.x, box.min.x, box.max.x),
    y: clamp(p.y, box.min.y, box.max.y),
    z: clamp(p.z, box.min.z, box.max.z),
  };
}

/** Punto del segmento a-b más cercano a p (proyección con parámetro t en [0,1]). */
export function closestPointOnSegment(p, a, b) {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const abz = b.z - a.z;
  const len2 = abx * abx + aby * aby + abz * abz;
  if (len2 === 0) return { x: a.x, y: a.y, z: a.z };
  const t = clamp(((p.x - a.x) * abx + (p.y - a.y) * aby + (p.z - a.z) * abz) / len2, 0, 1);
  return { x: a.x + abx * t, y: a.y + aby * t, z: a.z + abz * t };
}

/** Salida por la cara más cercana cuando el punto p ya está dentro de la caja. */
function pushOutOfBox(p, box, radius) {
  const options = [
    { d: p.x - box.min.x, nx: -1, ny: 0, nz: 0 },
    { d: box.max.x - p.x, nx: 1, ny: 0, nz: 0 },
    { d: p.y - box.min.y, nx: 0, ny: -1, nz: 0 },
    { d: box.max.y - p.y, nx: 0, ny: 1, nz: 0 },
    { d: p.z - box.min.z, nx: 0, ny: 0, nz: -1 },
    { d: box.max.z - p.z, nx: 0, ny: 0, nz: 1 },
  ];
  const best = options.reduce((m, o) => (o.d < m.d ? o : m));
  return { nx: best.nx, ny: best.ny, nz: best.nz, depth: best.d + radius };
}

/**
 * Cápsula contra AABB. Devuelve null si no se tocan o un contacto
 * { nx, ny, nz, depth } con la normal apuntando de la caja hacia la cápsula.
 * Busca el par de puntos más cercano (segmento, caja) alternando proyecciones.
 */
export function capsuleVsAabb(capsule, box) {
  const { a, b, radius } = capsule;
  const center = {
    x: (box.min.x + box.max.x) / 2,
    y: (box.min.y + box.max.y) / 2,
    z: (box.min.z + box.max.z) / 2,
  };
  let p = closestPointOnSegment(center, a, b);
  let q = closestPointOnAabb(p, box);
  for (let i = 0; i < 3; i++) {
    p = closestPointOnSegment(q, a, b);
    q = closestPointOnAabb(p, box);
  }
  const dx = p.x - q.x;
  const dy = p.y - q.y;
  const dz = p.z - q.z;
  const d2 = dx * dx + dy * dy + dz * dz;
  if (d2 > radius * radius) return null;
  if (d2 > 1e-10) {
    const d = Math.sqrt(d2);
    return { nx: dx / d, ny: dy / d, nz: dz / d, depth: radius - d };
  }
  return pushOutOfBox(p, box, radius);
}

/** Esfera contra AABB (es una cápsula de longitud cero). */
export function sphereVsAabb(center, radius, box) {
  return capsuleVsAabb({ a: center, b: center, radius }, box);
}

/** ¿Toca una esfera a una cápsula? */
export function sphereVsCapsule(center, radius, capsule) {
  const p = closestPointOnSegment(center, capsule.a, capsule.b);
  return sphereOverlap(center, radius, p, capsule.radius);
}

/**
 * Rayo contra AABB (método de las losas). dir debe estar normalizada.
 * Devuelve la distancia a la entrada o null si no hay impacto dentro de maxDist.
 */
export function rayVsAabb(origin, dir, box, maxDist = Infinity) {
  let tMin = 0;
  let tMax = maxDist;
  for (const axis of ['x', 'y', 'z']) {
    const o = origin[axis];
    const d = dir[axis];
    if (Math.abs(d) < 1e-9) {
      if (o < box.min[axis] || o > box.max[axis]) return null;
      continue;
    }
    let t1 = (box.min[axis] - o) / d;
    let t2 = (box.max[axis] - o) / d;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }
  return tMin;
}
