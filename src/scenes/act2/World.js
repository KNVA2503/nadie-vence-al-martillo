import { buildRoom } from '../../entities/Room.js';
import { buildOldTv, buildShed, buildStore } from './Buildings.js';
import { buildHouseExterior } from './House.js';
import { LAYOUT } from './layout.js';
import { buildFountain, buildLake, buildRock, buildRoofStairs, buildTrailer } from './Landmarks.js';
import { buildLampPosts } from './LampPosts.js';
import { buildTerrain } from './Terrain.js';
import { buildVegetation } from './Vegetation.js';

/**
 * Arma todo el parque estático y lo agrega a la escena.
 * @param {THREE.Scene} scene
 * @returns {{room: object, oldTv: {group: THREE.Group, screen: THREE.Mesh}, water: import('./Water.js').Water, lamps: import('./LampPosts.js').LampPosts, colliders: object[]}}
 */
export function buildWorld(scene) {
  const room = buildRoom({ door: true });
  const terrain = buildTerrain();
  const vegetation = buildVegetation();
  const lake = buildLake();
  const lamps = buildLampPosts();
  const builders = [buildHouseExterior(), buildShed(), buildStore(), buildTrailer(), buildFountain(), lake, buildRock(), buildRoofStairs(), lamps];

  scene.add(room.group, terrain.group, vegetation.group, ...builders.map((b) => b.group));

  // La tele vieja que da Jimmy espera oculta sobre el mueble de la sala
  const oldTv = buildOldTv();
  oldTv.group.position.set(room.tvPosition.x, 1.4, LAYOUT.tv.z - 0.1);
  oldTv.group.visible = false;
  scene.add(oldTv.group);

  const colliders = [...room.colliders, ...terrain.colliders, ...vegetation.colliders, ...builders.flatMap((b) => b.colliders)];
  return { room, oldTv, water: lake.water, lamps, colliders };
}
