// Oclusión ambiental en espacio de vista, solo con el buffer de profundidad
// (sin segunda pasada de la escena): las normales se reconstruyen de la
// profundidad vecina. Corre a media resolución; el compuesto la filtra.
// KERNEL (array de muestras en hemisferio) lo antepone AmbientOcclusionPass.
uniform sampler2D tDepth;
uniform mat4 uProj;
uniform mat4 uInvProj;
uniform vec2 uTexel;
uniform float uRadius;
uniform float uBias;

varying vec2 vUv;

vec3 viewPos(vec2 uv) {
  float d = texture2D(tDepth, uv).x;
  vec4 p = uInvProj * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
  return p.xyz / p.w;
}

// Ruido de gradiente entrelazado: reparte el giro de las muestras por pixel
float noise(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

void main() {
  float depth = texture2D(tDepth, vUv).x;
  if (depth >= 0.9999) {
    gl_FragColor = vec4(1.0);
    return;
  }
  vec3 p = viewPos(vUv);
  vec3 pr = viewPos(vUv + vec2(uTexel.x, 0.0));
  vec3 pl = viewPos(vUv - vec2(uTexel.x, 0.0));
  vec3 pu = viewPos(vUv + vec2(0.0, uTexel.y));
  vec3 pd = viewPos(vUv - vec2(0.0, uTexel.y));
  // Se usa el vecino más cercano en profundidad para no cruzar bordes de siluetas
  vec3 dx = abs(pr.z - p.z) < abs(pl.z - p.z) ? pr - p : p - pl;
  vec3 dy = abs(pu.z - p.z) < abs(pd.z - p.z) ? pu - p : p - pd;
  vec3 n = normalize(cross(dx, dy));
  if (dot(n, -p) < 0.0) n = -n;

  float angle = noise(gl_FragCoord.xy) * 6.2831853;
  vec3 rv = vec3(cos(angle), sin(angle), 0.0);
  vec3 t = normalize(rv - n * dot(rv, n));
  mat3 tbn = mat3(t, cross(n, t), n);

  float occlusion = 0.0;
  for (int i = 0; i < KERNEL_SIZE; i++) {
    vec3 sp = p + tbn * KERNEL[i] * uRadius;
    vec4 clip = uProj * vec4(sp, 1.0);
    vec2 uv = clip.xy / clip.w * 0.5 + 0.5;
    float sceneZ = viewPos(uv).z;
    // Solo cuenta si la superficie que tapa está cerca (no una pared lejana al fondo)
    float range = smoothstep(0.0, 1.0, uRadius / abs(p.z - sceneZ));
    occlusion += (sceneZ >= sp.z + uBias ? 1.0 : 0.0) * range;
  }
  float ao = 1.0 - occlusion / float(KERNEL_SIZE);
  // A lo lejos el ruido pesa más que el efecto: se desvanece
  ao = mix(ao, 1.0, smoothstep(35.0, 70.0, -p.z));
  gl_FragColor = vec4(vec3(ao), 1.0);
}
