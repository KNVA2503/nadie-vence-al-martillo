import { NPC } from '../../entities/NPC.js';
import { buildCritter, buildManager } from '../../entities/CharacterModels.js';
import { Companion } from '../../entities/Companion.js';
import { buildGhost, buildJimmy, buildMuscleMan, buildPops, buildSkips } from '../../entities/NpcModels.js';
import { LAYOUT } from './layout.js';

const BUILDERS = {
  skips: buildSkips,
  papaleta: buildPops,
  musculoso: buildMuscleMan,
  fantasmin: buildGhost,
  benson: buildManager,
  jimmy: buildJimmy,
};

/** Mapache marrón con cola de anillos: el compañero del jugador. */
const RIGBY_STYLE = { fur: 0x8a5a3c, belly: 0xe8d8c0, accent: 0x2a1a14, scale: 1 };

/**
 * Crea a los personajes del parque y los agrega a la escena.
 * @param {THREE.Scene} scene
 * @returns {{npcs: NPC[], rigby: Companion}}
 */
export function buildCast(scene) {
  const npcs = Object.entries(LAYOUT.npcs).map(([id, spot]) => new NPC(id, BUILDERS[id](), spot));
  const rigby = new Companion(buildCritter(RIGBY_STYLE), LAYOUT.rigby.x, LAYOUT.rigby.z, 'follow');
  scene.add(rigby.group, ...npcs.map((n) => n.group));
  return { npcs, rigby };
}
