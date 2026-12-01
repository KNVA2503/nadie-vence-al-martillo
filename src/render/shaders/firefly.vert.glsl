// Luciérnagas: los puntos viven en una caja que "envuelve" alrededor del
// jugador (mod), así unos cuantos cubren todo el parque. Vuelo y parpadeo
// salen del tiempo y de una semilla por punto; no hay actualización en CPU.
uniform float uTime;
uniform vec3 uCenter;
uniform float uRange;
uniform float uVisible;
uniform float uScale;

attribute float aSeed;

varying float vGlow;

void main() {
  vec3 rel = position - uCenter;
  rel.xz = mod(rel.xz + uRange, 2.0 * uRange) - uRange;
  vec3 p = uCenter + rel;
  p.x += sin(uTime * 0.6 + aSeed * 17.0) * 1.4;
  p.z += cos(uTime * 0.5 + aSeed * 11.0) * 1.4;
  p.y = 0.7 + aSeed * 2.2 + sin(uTime * 0.9 + aSeed * 30.0) * 0.35;

  float blink = smoothstep(0.15, 1.0, sin(uTime * (1.1 + aSeed) + aSeed * 40.0) * 0.5 + 0.5);
  // Se desvanecen hacia el borde de la caja para que no "salten" al envolver
  float edge = 1.0 - smoothstep(uRange * 0.65, uRange, length(rel.xz));
  vGlow = blink * edge * uVisible;

  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_PointSize = uScale * (0.25 + 0.75 * blink) / max(0.5, -mv.z);
  gl_Position = projectionMatrix * mv;
}
