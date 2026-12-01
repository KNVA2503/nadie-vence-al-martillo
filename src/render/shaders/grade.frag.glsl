// Corrección de color: lift/gamma/gain por canal, saturación y viñeta.
// Corre después del mapeo de tonos, así que trabaja en espacio de pantalla (sRGB).
uniform sampler2D tDiffuse;
uniform vec3 uLift;
uniform vec3 uGamma;
uniform vec3 uGain;
uniform float uSaturation;
uniform float uVignette;

varying vec2 vUv;

void main() {
  vec3 c = texture2D(tDiffuse, vUv).rgb;
  // Gain escala las luces; lift levanta (o hunde) las sombras sin tocar los blancos
  c = c * uGain + uLift * (1.0 - c);
  c = pow(max(c, vec3(0.0)), 1.0 / uGamma);
  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(luma), c, uSaturation);

  vec2 d = (vUv - 0.5) * vec2(1.0, 0.85);
  float vignette = smoothstep(0.85, 0.25, length(d));
  c *= mix(1.0, vignette, uVignette);
  gl_FragColor = vec4(c, 1.0);
}
