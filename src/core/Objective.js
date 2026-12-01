import { HELPERS, PARTS } from './Progress.js';

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

function nearest(from, candidates) {
  let best = null;
  for (const c of candidates) {
    if (!best || distance(from, c) < distance(from, best)) best = c;
  }
  return best;
}

/**
 * Elige hacia dónde apunta la flecha del HUD según el progreso (lógica pura).
 * @param {import('./Progress.js').Progress} progress
 * @param {{x:number,z:number}} from Posición del jugador.
 * @param {{helpers: Object, jimmy: object, parts: Object, tv: object}} world Posiciones {x, z} por id.
 * @returns {{x:number,z:number,id:string}}
 */
export function selectTarget(progress, from, world) {
  const tag = (id, p) => ({ x: p.x, z: p.z, id });
  switch (progress.step) {
    case 0:
    case 1: {
      const pending = HELPERS.filter((id) => !progress.talked.has(id));
      const best = nearest(from, pending.map((id) => ({ ...world.helpers[id], id })));
      return tag(best.id, best);
    }
    case 2:
      return tag('jimmy', world.jimmy);
    case 3: {
      // El adaptador aún no existe: hay que hablar con Fantasmín para que lo suelte.
      const missing = PARTS.filter((id) => !progress.parts.has(id) && (id !== 'adapter' || progress.adapterDropped));
      const best = nearest(from, missing.map((id) => ({ ...world.parts[id], id })));
      return best ? tag(best.id, best) : tag('fantasmin', world.helpers.fantasmin);
    }
    default:
      return tag('tv', world.tv);
  }
}
