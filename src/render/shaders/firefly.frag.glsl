// Luciérnaga: punto suave amarillo verdoso, más brillante que 1 para que el bloom lo haga resplandecer.
varying float vGlow;

void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  a *= a;
  gl_FragColor = vec4(vec3(0.75, 1.0, 0.3) * 3.5 * a * vGlow, a * vGlow);
}
