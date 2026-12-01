// Partículas: disco suave (humo, polvo) o trazo de chispa que pasa de blanco
// a naranja y a rojo con la edad. Mezcla aditiva.
varying vec3 vColor;
varying float vFade;
varying float vAge;
varying float vKind;
varying vec2 vDir;
varying float vWidth;

void main() {
  if (vFade <= 0.0) discard;

  if (vKind < 0.5) {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float soft = 1.0 - d * d;
    gl_FragColor = vec4(vColor * 2.0, soft * vFade);
    return;
  }

  // Coordenadas del punto con y hacia arriba, giradas al eje del trazo
  vec2 p = (gl_PointCoord - 0.5) * vec2(2.0, -2.0);
  float along = dot(p, vDir);
  float across = dot(p, vec2(-vDir.y, vDir.x));
  float core = 1.0 - smoothstep(0.0, vWidth, abs(across));
  float taper = clamp(1.0 - abs(along), 0.0, 1.0);
  // La punta (adelante) brilla más que la cola
  float glow = core * taper * mix(0.35, 1.0, along * 0.5 + 0.5);
  if (glow <= 0.01) discard;

  vec3 hot = mix(vec3(1.0, 0.97, 0.85), vColor, smoothstep(0.0, 0.3, vAge));
  vec3 color = mix(hot, vColor * vec3(1.0, 0.3, 0.12), smoothstep(0.45, 1.0, vAge));
  gl_FragColor = vec4(color * 2.2, glow * min(1.0, vFade * 1.6));
}
