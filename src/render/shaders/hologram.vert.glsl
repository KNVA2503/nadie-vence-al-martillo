// Holograma: vertex shader. Pasa al fragment la normal y la posición en mundo
// y agrega un temblor horizontal que crece con uGlitch.
uniform float uTime;
uniform float uGlitch;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vViewDir;

void main() {
  vec3 pos = position;
  vec4 world = modelMatrix * vec4(pos, 1.0);

  // Desplazamiento por bandas horizontales (efecto de señal inestable)
  float band = step(0.92, fract(sin(floor(world.y * 6.0 + uTime * 8.0) * 12.9898) * 43758.5453));
  world.x += band * uGlitch * 0.18 * sin(uTime * 40.0);

  vNormal = normalize(mat3(modelMatrix) * normal);
  vWorldPos = world.xyz;
  vViewDir = normalize(cameraPosition - world.xyz);
  gl_Position = projectionMatrix * viewMatrix * world;
}
