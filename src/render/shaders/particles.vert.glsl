// Partículas en GPU: la posición se calcula aquí a partir de atributos,
// así miles de partículas cuestan una sola llamada de dibujo.
//   x(t) = start + velocity·t + ½·g·t²
// Modo suave (aKind = 0): disco que crece poco y se desvanece.
// Modo chispa (aKind = 1): trazo corto alineado con la velocidad en pantalla.
uniform float uTime;
uniform float uViewportH; // alto del destino de dibujo en píxeles

attribute vec3 aStart;
attribute vec3 aVelocity;
attribute float aBirth;
attribute float aLife;
attribute float aGravity;
attribute float aSize;
attribute vec3 aColor;
attribute float aKind;

varying vec3 vColor;
varying float vFade;
varying float vAge;
varying float vKind;
varying vec2 vDir;    // dirección del trazo en pantalla (y hacia arriba)
varying float vWidth; // semigrosor del trazo respecto al tamaño del punto

/** Duración (s) de la cola de una chispa: cuánto "atrás" se extiende el trazo. */
const float TAIL = 0.03;

vec3 positionAt(float t) {
  return aStart + aVelocity * t + vec3(0.0, 0.5 * aGravity * t * t, 0.0);
}

void main() {
  float t = uTime - aBirth;
  float alive = step(0.0, t) * step(t, aLife);
  float k = clamp(t / aLife, 0.0, 1.0);

  vec3 pos = positionAt(t);
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  // Píxeles por metro a esa distancia (la proyección ya incluye el fov)
  float pxPerMeter = projectionMatrix[1][1] * uViewportH * 0.5 / max(0.1, -mv.z);

  vColor = aColor;
  vAge = k;
  vKind = aKind;
  vFade = (1.0 - k) * alive;
  vDir = vec2(1.0, 0.0);
  vWidth = 1.0;
  float size = aSize * pxPerMeter;

  if (aKind > 0.5) {
    // Cola de la chispa: la misma partícula un instante antes, en pantalla
    vec4 tail = projectionMatrix * modelViewMatrix * vec4(positionAt(max(0.0, t - TAIL)), 1.0);
    vec4 head = projectionMatrix * mv;
    float aspect = projectionMatrix[1][1] / projectionMatrix[0][0];
    vec2 d = (head.xy / head.w - tail.xy / tail.w) * vec2(aspect, 1.0) * uViewportH * 0.5;
    float len = length(d);
    float halfW = max(0.7, size * 0.5);
    float span = clamp(len + halfW * 2.0, halfW * 2.0, 90.0);
    vDir = len > 0.001 ? d / len : vec2(0.0, 1.0);
    vWidth = halfW / (span * 0.5);
    // El punto se centra en medio del trazo: se corre medio trazo hacia atrás
    vec2 shift = -vDir * (span * 0.5 - halfW) / (uViewportH * 0.5) / vec2(aspect, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_Position.xy += shift * gl_Position.w;
    gl_PointSize = span * alive;
  } else {
    gl_Position = projectionMatrix * mv;
    gl_PointSize = size * (1.0 - 0.6 * k) * alive;
  }
}
