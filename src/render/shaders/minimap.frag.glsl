// Dibuja la vista cenital del minimapa dentro de un círculo.
uniform sampler2D tMap;

varying vec2 vUv;

void main() {
  float r = length(vUv - 0.5) * 2.0;
  if (r > 1.0) discard;

  vec3 color = texture2D(tMap, vUv).rgb;
  // La vista cenital usa la luz de la escena (de noche es oscura): se aclara y se comprime
  color = color * 1.5 + 0.06;
  color = color / (1.0 + color * 0.45);
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}
