// Compuesto de la oclusión ambiental: filtra la textura de media resolución con
// un desenfoque 4x4 que respeta los bordes (pesa por diferencia de profundidad)
// y la multiplica por la imagen.
#include <packing>

uniform sampler2D tDiffuse;
uniform sampler2D tAO;
uniform sampler2D tDepth;
uniform vec2 uAoTexel;
uniform float uIntensity;
uniform float uNear;
uniform float uFar;

varying vec2 vUv;

float viewZ(vec2 uv) {
  return perspectiveDepthToViewZ(texture2D(tDepth, uv).x, uNear, uFar);
}

void main() {
  vec3 color = texture2D(tDiffuse, vUv).rgb;
  float centerDepth = texture2D(tDepth, vUv).x;
  if (centerDepth >= 0.9999) {
    gl_FragColor = vec4(color, 1.0);
    return;
  }
  float z = viewZ(vUv);
  float sum = 0.0;
  float weights = 0.0;
  for (int x = 0; x < 4; x++) {
    for (int y = 0; y < 4; y++) {
      vec2 uv = vUv + (vec2(float(x), float(y)) - 1.5) * uAoTexel;
      float w = max(0.0001, 1.0 - abs(viewZ(uv) - z) / (0.04 * abs(z) + 0.05));
      sum += texture2D(tAO, uv).r * w;
      weights += w;
    }
  }
  float ao = sum / weights;
  gl_FragColor = vec4(color * mix(1.0, ao * ao, uIntensity), 1.0);
}
