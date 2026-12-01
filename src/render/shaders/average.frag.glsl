// Promedio de color de una textura: 64 muestras repartidas en una rejilla 8x8,
// dibujadas en un objetivo de 1x1 píxel.
uniform sampler2D tMap;
varying vec2 vUv;

void main() {
  vec3 sum = vec3(0.0);
  for (int y = 0; y < 8; y++) {
    for (int x = 0; x < 8; x++) {
      sum += texture2D(tMap, (vec2(float(x), float(y)) + 0.5) / 8.0).rgb;
    }
  }
  gl_FragColor = vec4(sum / 64.0, 1.0);
}
