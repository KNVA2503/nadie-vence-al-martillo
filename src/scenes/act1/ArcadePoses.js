/**
 * Poses procedurales de los modelos del arcade. `pose` es el nombre y `t` su
 * progreso (0..1) o, para 'walk', la fase. No guarda estado: cada cuadro
 * reescribe todas las rotaciones.
 */

/** Deja el modelo en reposo (rotaciones en rad: x negativa levanta el brazo o pierna hacia donde mira). */
function reset(model) {
  model.lift = 0;
  const { armL, armR, legL, legR, head } = model.parts;
  for (const p of [armL, armR, legL, legR, head]) p.rotation.set(0, 0, 0);
  model.body.rotation.set(0, 0, 0);
  model.body.scale.set(1, 1, 1);
}

export function poseModel(model, pose, t = 0) {
  reset(model);
  const { armL, armR, legL, legR } = model.parts;
  const { body } = model;
  switch (pose) {
    case 'idle':
      body.scale.y = 1 + Math.sin(t * 3) * 0.015;
      armL.rotation.x = 0.1;
      armR.rotation.x = -0.15;
      break;
    case 'walk': {
      const s = Math.sin(t * 11);
      legL.rotation.x = s * 0.8;
      legR.rotation.x = -s * 0.8;
      armL.rotation.x = -s * 0.6;
      armR.rotation.x = s * 0.6;
      break;
    }
    case 'jump':
      legL.rotation.x = -0.6;
      legR.rotation.x = 0.4;
      armL.rotation.x = -2.4;
      armR.rotation.x = -2.4;
      break;
    case 'punch':
      armR.rotation.x = -1.55 * Math.sin(Math.min(1, t * 1.3) * Math.PI * 0.8);
      armL.rotation.x = 0.7;
      body.rotation.x = 0.1;
      break;
    case 'kick':
      legR.rotation.x = -1.5 * Math.sin(Math.min(1, t * 1.2) * Math.PI);
      body.rotation.x = -0.25 * Math.sin(t * Math.PI);
      armL.rotation.x = 0.6;
      armR.rotation.x = -0.6;
      break;
    case 'carry':
      armL.rotation.x = -2.9;
      armR.rotation.x = -2.9;
      legL.rotation.x = Math.sin(t * 11) * 0.5;
      legR.rotation.x = -Math.sin(t * 11) * 0.5;
      break;
    case 'windup':
      if (model.windupStyle === 'crouch') crouch(model, t);
      else {
        armR.rotation.x = -2.9 * t;
        armL.rotation.x = -0.3;
        body.rotation.x = -0.15 * t;
      }
      break;
    case 'attack':
      if (model.windupStyle === 'crouch') {
        // Embestida: se estira hacia adelante con ambos brazos
        body.rotation.x = 0.3;
        armL.rotation.x = -1.6;
        armR.rotation.x = -1.6;
      } else {
        armR.rotation.x = -2.9 + 2.6 * Math.min(1, t * 2.2);
        body.rotation.x = 0.25 * Math.min(1, t * 2.2);
        armL.rotation.x = -0.3;
      }
      break;
    case 'recover':
      armR.rotation.x = -0.4;
      body.rotation.x = 0.1;
      break;
    case 'hurt':
      body.rotation.x = -0.4;
      armL.rotation.x = -1.2;
      armR.rotation.x = -1.0;
      break;
    case 'down': {
      // Tumbado de espaldas; t = 0..1 de la caída
      const k = Math.min(1, t * 4);
      body.rotation.x = (-Math.PI / 2) * k;
      model.lift = 0.3 * k;
      armL.rotation.x = -0.4;
      armR.rotation.x = 0.4;
      break;
    }
  }
}

/** Agachado: baja el cuerpo, dobla las piernas y adelanta los brazos. */
function crouch(model, t) {
  const k = Math.min(1, t * 4);
  const { armL, armR, legL, legR } = model.parts;
  model.body.scale.y = 1 - 0.38 * k;
  legL.rotation.x = -0.9 * k;
  legR.rotation.x = -0.9 * k;
  armL.rotation.x = -0.9 * k;
  armR.rotation.x = -0.9 * k;
}
