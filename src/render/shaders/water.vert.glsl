// Agua del lago: olas por vértice (suma de senos direccionales) que se calman
// hacia la orilla. Calcula también la normal analítica para fresnel y brillo.
#include <fog_pars_vertex>

uniform float uTime;

varying vec2 vLake;
varying vec3 vWorld;
varying vec3 vNormalW;

// dirección (xy), frecuencia (z), amplitud (w)
const vec4 WAVES[3] = vec4[3](
  vec4(0.96, 0.28, 0.9, 0.035),
  vec4(-0.45, 0.89, 1.7, 0.02),
  vec4(0.2, -0.98, 3.1, 0.01)
);

void main() {
  vec3 pos = position;
  vLake = pos.xz;
  vec4 base = modelMatrix * vec4(pos, 1.0);
  float calm = 1.0 - smoothstep(0.5, 1.0, length(vLake));

  float height = 0.0;
  vec2 slope = vec2(0.0);
  for (int i = 0; i < 3; i++) {
    vec4 w = WAVES[i];
    float phase = dot(w.xy, base.xz) * w.z + uTime * (0.8 + w.z * 0.35);
    height += sin(phase) * w.w;
    slope += w.xy * cos(phase) * w.w * w.z;
  }
  pos.y += height * calm;
  vNormalW = normalize(vec3(-slope.x * calm, 1.0, -slope.y * calm));
  vWorld = (modelMatrix * vec4(pos, 1.0)).xyz;

  vec4 mvPosition = viewMatrix * vec4(vWorld, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
