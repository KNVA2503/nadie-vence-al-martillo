/**
 * Viento del parque: un solo reloj compartido por todos los materiales que se
 * mecen (copas de árboles, arbustos y pasto). Se inyecta en el vertex shader
 * con onBeforeCompile, así el balanceo corre en la GPU y respeta la instancia.
 */
export const windUniforms = { uWindTime: { value: 0 }, uWindStrength: { value: 1 } };

/** Avanza el reloj del viento. */
export function updateWind(time) {
  windUniforms.uWindTime.value = time;
}

/**
 * Hace que el material se mezca con el viento. La ráfaga depende de la posición
 * de la instancia (cada árbol va a su ritmo) y el desplazamiento crece con la
 * altura local del vértice: la copa se mueve más que la base.
 * @param {THREE.Material} material MeshToon/MeshBasic (con o sin instancias).
 * @param {object} [o]
 * @param {number} [o.sway] Amplitud del balanceo (en unidades locales de la malla).
 * @param {number} [o.flutter] Amplitud del temblor rápido de las hojas.
 * @param {number} [o.base] Altura local a partir de la cual empieza a moverse (el pasto usa 0).
 */
export function applyWind(material, { sway = 0.06, flutter = 0.03, base = -1 } = {}) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, windUniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        uniform float uWindTime;
        uniform float uWindStrength;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
          #ifdef USE_INSTANCING
            vec3 anchor = instanceMatrix[3].xyz;
          #else
            vec3 anchor = vec3(0.0);
          #endif
          float phase = anchor.x * 0.21 + anchor.z * 0.17;
          float height = clamp((transformed.y - (${base.toFixed(2)})) * 0.5, 0.0, 1.5);
          float gust = sin(uWindTime * 1.25 + phase) + 0.5 * sin(uWindTime * 2.7 + phase * 1.9);
          float leaf = sin(uWindTime * 5.0 + transformed.x * 3.1 + transformed.z * 2.3 + phase);
          transformed.x += (gust * ${sway.toFixed(3)} + leaf * ${flutter.toFixed(3)}) * height * uWindStrength;
          transformed.z += (gust * ${(sway * 0.6).toFixed(3)} + leaf * ${flutter.toFixed(3)}) * height * uWindStrength;
        }`);
  };
  // Los materiales con distinta onBeforeCompile no deben compartir programa
  material.customProgramCacheKey = () => `wind:${sway}:${flutter}:${base}`;
}
