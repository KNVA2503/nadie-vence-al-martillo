// Pase de paleta fija con dithering ordenado Bayer 4x4 (espejo de src/render/palette.js).
// Entra color lineal, se compara en sRGB contra la paleta y sale el color elegido en lineal.
uniform sampler2D tDiffuse;
uniform vec3 uPalette[PALETTE_SIZE];
uniform float uSpread;

varying vec2 vUv;

const int BAYER[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);

vec3 toSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec3 toLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}

void main() {
  vec3 color = toSrgb(texture2D(tDiffuse, vUv).rgb);

  // El umbral depende de la posición del píxel (a 320x180, un píxel del juego)
  ivec2 p = ivec2(mod(floor(gl_FragCoord.xy), 4.0));
  float threshold = (float(BAYER[p.y * 4 + p.x]) + 0.5) / 16.0 - 0.5;
  color += threshold * uSpread;

  float best = 1e9;
  vec3 pick = uPalette[0];
  for (int i = 0; i < PALETTE_SIZE; i++) {
    vec3 d = color - uPalette[i];
    float dist = dot(d, d);
    if (dist < best) {
      best = dist;
      pick = uPalette[i];
    }
  }
  gl_FragColor = vec4(toLinear(pick), 1.0);
}
