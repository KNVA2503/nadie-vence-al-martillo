// Pase de glitch: bloques desplazados, separación de canales RGB y ruido.
// uIntensity va de 0 (sin efecto) a 1 (pantalla rota).
uniform sampler2D tDiffuse;
uniform float uTime;
uniform float uIntensity;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 uv = vUv;
  float slot = floor(uTime * 12.0);

  // Bloques horizontales que se desplazan de lado
  float row = floor(uv.y * 24.0);
  float shifted = step(1.0 - 0.35 * uIntensity, hash(vec2(row, slot)));
  uv.x += shifted * (hash(vec2(slot, row)) - 0.5) * 0.18 * uIntensity;

  // Separación cromática
  float split = 0.012 * uIntensity * (0.5 + hash(vec2(slot, 3.0)));
  float r = texture2D(tDiffuse, uv + vec2(split, 0.0)).r;
  float g = texture2D(tDiffuse, uv).g;
  float b = texture2D(tDiffuse, uv - vec2(split, 0.0)).b;
  vec3 color = vec3(r, g, b);

  // Nieve de estática y líneas de escaneo
  float noise = hash(uv * 800.0 + uTime);
  color = mix(color, vec3(noise), 0.25 * uIntensity * step(0.7, hash(vec2(slot, floor(uv.y * 60.0)))));
  color *= 1.0 - 0.15 * uIntensity * sin(uv.y * 900.0);

  gl_FragColor = vec4(color, 1.0);
}
