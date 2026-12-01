import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import vertexShader from './shaders/glitch.vert.glsl?raw';
import fragmentShader from './shaders/grade.frag.glsl?raw';

/**
 * Etalonaje por escena: lift (sombras), gamma (medios) y gain (luces) por canal
 * RGB, saturación y fuerza de la viñeta. Las escenas lo publican en
 * `scene.userData.look.grade`; null o ausente = pase apagado.
 */
export const GRADES = {
  neutral: { lift: [0, 0, 0], gamma: [1, 1, 1], gain: [1, 1, 1], saturation: 1, vignette: 0 },
  parkDay: { lift: [0.01, 0.005, 0], gamma: [1, 1, 1], gain: [1.05, 1.02, 0.96], saturation: 1.12, vignette: 0.25 },
  parkSunset: { lift: [0.025, 0, 0.015], gamma: [1.03, 1, 0.97], gain: [1.12, 0.98, 0.88], saturation: 1.22, vignette: 0.32 },
  parkNight: { lift: [0, 0.012, 0.035], gamma: [1, 1.02, 1.06], gain: [0.9, 0.98, 1.14], saturation: 0.95, vignette: 0.4 },
  blackout: { lift: [0.005, 0.01, 0.03], gamma: [1, 1.02, 1.05], gain: [0.97, 1, 1.08], saturation: 0.95, vignette: 0.45 },
  lightsBack: { lift: [0.012, 0.006, 0], gamma: [1, 1, 1], gain: [1.1, 1.03, 0.92], saturation: 1.1, vignette: 0.25 },
};

const mix = (a, b, k) => a + (b - a) * k;
const mixVec = (a, b, k, out) => a.map((v, i) => (out[i] = mix(v, b[i], k)));

/** Mezcla dos etalonajes (k = 0 → a, k = 1 → b) y deja el resultado en `out`. */
export function mixGrade(a, b, k, out = { lift: [0, 0, 0], gamma: [1, 1, 1], gain: [1, 1, 1], saturation: 1, vignette: 0 }) {
  const u = Math.min(1, Math.max(0, k));
  mixVec(a.lift, b.lift, u, out.lift);
  mixVec(a.gamma, b.gamma, u, out.gamma);
  mixVec(a.gain, b.gain, u, out.gain);
  out.saturation = mix(a.saturation, b.saturation, u);
  out.vignette = mix(a.vignette, b.vignette, u);
  return out;
}

/** Pase de etalonaje (lift/gamma/gain + saturación + viñeta). */
export class GradePass extends ShaderPass {
  constructor() {
    super(
      new THREE.ShaderMaterial({
        uniforms: {
          tDiffuse: { value: null },
          uLift: { value: new THREE.Vector3() },
          uGamma: { value: new THREE.Vector3(1, 1, 1) },
          uGain: { value: new THREE.Vector3(1, 1, 1) },
          uSaturation: { value: 1 },
          uVignette: { value: 0 },
        },
        vertexShader,
        fragmentShader,
      })
    );
    this.enabled = false;
  }

  /** Aplica un etalonaje (o apaga el pase con null). */
  apply(grade) {
    this.enabled = grade != null;
    if (!grade) return;
    const u = this.uniforms;
    u.uLift.value.fromArray(grade.lift);
    u.uGamma.value.fromArray(grade.gamma);
    u.uGain.value.fromArray(grade.gain);
    u.uSaturation.value = grade.saturation;
    u.uVignette.value = grade.vignette;
  }
}
