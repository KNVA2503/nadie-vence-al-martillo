// Agua del lago: color por profundidad aparente, fresnel hacia el color del
// cielo, brillo especular del sol (o la luna), destellos y espuma en la orilla
// y alrededor del muelle. La espuma es una banda dura (estilo caricatura).
#include <fog_pars_fragment>

uniform float uTime;
uniform float uLight;
uniform vec3 uDeep;
uniform vec3 uShallow;
uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
// Rectángulo del muelle en el mundo: centro (xy) y medias dimensiones (zw)
uniform vec4 uDock;

varying vec2 vLake;
varying vec3 vWorld;
varying vec3 vNormalW;

float boxDistance(vec2 p, vec2 center, vec2 halfSize) {
  vec2 q = abs(p - center) - halfSize;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}

void main() {
  float r = length(vLake);
  if (r > 1.0) discard;

  // Rizos finos encima de las olas grandes
  vec2 ripple = vec2(sin(vWorld.x * 2.3 + uTime * 1.4), cos(vWorld.z * 2.7 - uTime * 1.1)) * 0.05
              + vec2(sin(vWorld.z * 5.1 + uTime * 2.2), cos(vWorld.x * 4.7 - uTime * 1.9)) * 0.025;
  vec3 n = normalize(vNormalW + vec3(ripple.x, 0.0, ripple.y));
  vec3 view = normalize(cameraPosition - vWorld);

  // Fresnel: de frente se ve el fondo, rasante refleja el cielo
  float fresnel = 0.08 + 0.92 * pow(1.0 - max(dot(n, view), 0.0), 4.0);
  vec3 reflected = reflect(-view, n);
  vec3 sky = mix(uSkyHorizon, uSkyTop, clamp(reflected.y * 1.6, 0.0, 1.0));
  vec3 body = mix(uShallow, uDeep, smoothstep(1.0, 0.3, r)) * uLight;
  vec3 color = mix(body, sky, clamp(fresnel * 0.85, 0.0, 1.0));

  // Brillo especular y destellos (valores > 1 alimentan el bloom)
  vec3 halfVec = normalize(uSunDir + view);
  float spec = pow(max(dot(n, halfVec), 0.0), 140.0);
  float glitter = step(0.62, sin(vWorld.x * 9.0 + uTime * 2.0) * sin(vWorld.z * 8.0 - uTime * 1.6) * 0.5 + 0.5);
  color += uSunColor * spec * (1.5 + 2.5 * glitter);

  // Espuma: banda en la orilla que se ondula y anillo alrededor del muelle
  float angle = atan(vLake.y, vLake.x);
  float shoreFoam = step(0.935 + 0.02 * sin(angle * 13.0 + uTime * 1.3), r);
  float dockDistance = boxDistance(vWorld.xz, uDock.xy, uDock.zw) + 0.12 * sin(uTime * 1.8 + vWorld.x * 3.0 + vWorld.z * 2.0);
  float dockFoam = step(dockDistance, 0.28) * step(0.0, dockDistance);
  float foam = max(shoreFoam, dockFoam);
  color = mix(color, vec3(0.92, 0.97, 1.0) * mix(0.35, 1.0, uLight), foam);

  gl_FragColor = vec4(color, 1.0);
  #include <fog_fragment>
}
