// Cúpula de cielo: pasa la dirección de mirada (en el mundo) al fragment shader.
varying vec3 vDir;

void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
