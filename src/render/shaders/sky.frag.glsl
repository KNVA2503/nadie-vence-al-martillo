// Cielo en degradado: horizonte → cenit según la hora del día, resplandor y
// disco del sol (o luna) y estrellas que aparecen al anochecer.
uniform vec3 uTop;
uniform vec3 uHorizon;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform float uStars;

varying vec3 vDir;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

void main() {
  vec3 dir = normalize(vDir);
  float h = clamp(dir.y, 0.0, 1.0);

  // Degradado: el horizonte se mantiene ancho y el cenit entra poco a poco
  vec3 color = mix(uHorizon, uTop, pow(h, 0.55));
  // Debajo del horizonte se funde con la niebla del suelo
  color = mix(color, uHorizon * 0.8, smoothstep(0.0, -0.25, dir.y));

  // Resplandor alrededor del sol y disco
  float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
  color += uSunColor * pow(sunDot, 8.0) * 0.35;
  color += uSunColor * pow(sunDot, 120.0) * 0.8;
  color = mix(color, uSunColor * 2.2, smoothstep(0.9985, 0.9993, sunDot));

  // Estrellas: celdas con un punto brillante, solo arriba del horizonte
  vec3 cell = floor(dir * 160.0);
  float star = step(0.9965, hash(cell)) * smoothstep(0.05, 0.35, dir.y);
  color += vec3(star) * uStars;

  gl_FragColor = vec4(color, 1.0);
}
