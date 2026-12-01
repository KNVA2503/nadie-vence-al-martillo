// Holograma: fragment shader. Fresnel (borde brillante) + líneas de escaneo
// + parpadeo temporal. Se mezcla de forma aditiva.
uniform float uTime;
uniform float uFlicker;
uniform float uHit;
uniform vec3 uColor;
uniform vec3 uRim;

varying vec3 vNormal;
varying vec3 vWorldPos;
varying vec3 vViewDir;

void main() {
  vec3 n = normalize(vNormal);
  float fresnel = pow(1.0 - clamp(dot(n, normalize(vViewDir)), 0.0, 1.0), 2.5);

  // Líneas de escaneo que suben por el cuerpo
  float scan = 0.65 + 0.35 * sin(vWorldPos.y * 38.0 - uTime * 3.0);
  // Barra brillante que recorre el cuerpo de abajo hacia arriba
  float sweep = smoothstep(0.0, 0.25, 1.0 - abs(fract(vWorldPos.y * 0.2 - uTime * 0.25) - 0.5) * 4.0);

  float alpha = (0.15 + fresnel * 0.6 + sweep * 0.15) * scan * uFlicker;
  vec3 color = uColor * (0.4 + sweep * 0.6) + uRim * fresnel * 0.9;
  color += vec3(uHit);  // destello blanco al recibir un mueble

  gl_FragColor = vec4(color, alpha);
}
