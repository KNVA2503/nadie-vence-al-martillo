// Pase de tubo CRT para la pantalla completa del Acto 1: curvatura de barril,
// líneas de barrido alineadas con los 180 píxeles del juego, aberración
// cromática leve, brillo de fósforo (halation) y viñeta.
uniform sampler2D tDiffuse;
uniform float uTime;
uniform vec2 uResolution;

varying vec2 vUv;

const float GAME_LINES = 180.0;
const float TAU = 6.2831853;

// Combado del vidrio: empuja las coordenadas hacia afuera según la distancia al centro
vec2 curve(vec2 uv) {
  vec2 c = uv * 2.0 - 1.0;
  vec2 offset = abs(c.yx) / vec2(5.5, 4.0);
  c += c * offset * offset;
  return c * 0.5 + 0.5;
}

void main() {
  vec2 uv = curve(vUv);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
    return;
  }

  vec2 fromCenter = uv - 0.5;
  float r2 = dot(fromCenter, fromCenter);

  // Aberración cromática: crece hacia las orillas
  vec2 shift = vec2(0.0007 + 0.004 * r2, 0.0);
  vec3 color = vec3(
    texture2D(tDiffuse, uv + shift).r,
    texture2D(tDiffuse, uv).g,
    texture2D(tDiffuse, uv - shift).b
  );

  // Fósforo: un poco de luz de los vecinos se derrama
  vec2 px = 2.5 / uResolution;
  vec3 glow = texture2D(tDiffuse, uv + vec2(px.x, 0.0)).rgb + texture2D(tDiffuse, uv - vec2(px.x, 0.0)).rgb
            + texture2D(tDiffuse, uv + vec2(0.0, px.y)).rgb + texture2D(tDiffuse, uv - vec2(0.0, px.y)).rgb;
  color += glow * 0.04;

  // Línea de barrido: brillante al centro de cada fila del juego, oscura en el borde
  float row = 0.5 - 0.5 * cos(uv.y * GAME_LINES * TAU);
  color *= 0.62 + 0.55 * pow(row, 0.7);

  // Parpadeo muy leve y viñeta
  color *= 0.985 + 0.015 * sin(uTime * 60.0);
  color *= mix(0.55, 1.0, smoothstep(0.75, 0.15, sqrt(r2)));

  gl_FragColor = vec4(color, 1.0);
}
