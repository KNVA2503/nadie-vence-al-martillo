// Pase de blanco y negro de la tele vieja: luminancia, contraste, líneas de
// escaneo, viñeta y un poco de nieve. uAmount va de 0 (imagen normal) a 1.
uniform sampler2D tDiffuse;
uniform float uAmount;
uniform float uTime;
uniform vec2 uResolution;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec3 color = texture2D(tDiffuse, vUv).rgb;
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  // Curva de contraste suave para que se vea como un tubo viejo
  float bw = smoothstep(0.0, 1.0, clamp(luma * 1.15, 0.0, 1.0));

  // Líneas de escaneo (una cada 3 px de pantalla) y parpadeo muy leve
  float scan = 0.88 + 0.12 * sin(vUv.y * uResolution.y * 3.14159 / 1.5);
  float flicker = 1.0 + 0.025 * sin(uTime * 55.0);
  float snow = (hash(vUv * uResolution + uTime) - 0.5) * 0.07;

  // Viñeta
  vec2 d = vUv - 0.5;
  float vignette = smoothstep(0.85, 0.25, length(d * vec2(1.0, 0.85)));

  vec3 crt = vec3(bw * scan * flicker + snow) * mix(0.45, 1.0, vignette);
  gl_FragColor = vec4(mix(color, crt, uAmount), 1.0);
}
