# 9. Implementación

## 9.1 Herramientas

El desarrollo se hizo sobre Node.js v26.3.0. Vite sirve el proyecto en modo de desarrollo, con recarga de módulos en caliente, y genera la versión de producción con el comando `npm run build` [18]. Los shaders se escriben en archivos `.glsl` independientes y se importan como texto con el sufijo `?raw` de Vite, lo que permite editarlos con resaltado de sintaxis y mantener el código JavaScript libre de cadenas largas. Las pruebas se ejecutan con Vitest mediante `npm test`. La programación y la redacción base se hicieron con Claude Code [17], bajo el esquema descrito en la sección 7.2. Como editor se utilizó Visual Studio Code, y las pruebas en ejecución se hicieron en navegadores basados en Chromium (Microsoft Edge y el panel de navegador de la aplicación de escritorio de Claude).

## 9.2 Tecnologías

La siguiente tabla reúne las tecnologías con las versiones instaladas, leídas de `package.json` y de los paquetes en `node_modules`.

Tabla: Tecnologías y versiones.

| Tecnología | Versión | Uso en el proyecto |
|---|---|---|
| Three.js | 0.187.0 | Escena, cámaras, materiales, luces, compositor de post-procesamiento |
| Vite | 8.4.0 | Servidor de desarrollo, importación de shaders y empaquetado |
| Vitest | 5.1.2 | Pruebas unitarias de la lógica pura |
| Node.js | v26.3.0 | Entorno de ejecución de las herramientas |
| WebGL 2 y GLSL | — | API de dibujo y lenguaje de los shaders propios |
| Web Audio API | — | Efectos de sonido y música sintetizados |
| Gamepad API y Pointer Lock API | — | Control de mando y captura del ratón |
| Canvas 2D | — | Texturas dibujadas por código (letreros, cara del jefe, HUD retro) |
| HTML y CSS | — | HUD, diálogos y menús sobre el canvas |

El proyecto no usa ninguna biblioteca de física, de audio ni de interfaz: las dependencias de ejecución se reducen a Three.js.

## 9.3 Recursos gráficos

Los directorios `public/models`, `public/textures` y `public/audio` están vacíos: todos los recursos se generan en tiempo de ejecución. La geometría proviene de las primitivas de Three.js (caja, esfera, cilindro, cono, cápsula, plano y extrusión). La extrusión se usa, por ejemplo, para dar volumen al corazón de ayuda a partir de una curva de Bézier 2D. Las texturas son lienzos 2D o `DataTexture` creadas por código. El sonido y la música se sintetizan con osciladores y ruido. La consecuencia práctica es que el proyecto se descarga en un tamaño muy pequeño y que no depende de licencias de terceros.

## 9.4 Módulos implementados

La siguiente tabla resume la estructura de `src/`, con los archivos y las líneas de código por carpeta (conteo con `wc -l`).

Tabla: Módulos del proyecto por carpeta.

| Carpeta | Archivos | Líneas | Contenido |
|---|---:|---:|---|
| `src/` | 1 | 13 | Punto de entrada: registra las escenas y arranca el menú |
| `src/core/` | 9 | 1 007 | Bucle de juego, entrada, audio, música, progreso de la misión, hora del día |
| `src/data/` | 4 | 286 | Parámetros del jefe, diálogos, melodías, tipos de muebles |
| `src/physics/` | 3 | 282 | Colisiones geométricas, cuerpo físico, trayectoria balística |
| `src/entities/` | 21 | 2 179 | Jugador, compañero, muebles, cámara de seguimiento, modelos de personajes |
| `src/boss/` | 6 | 857 | Máquina de estados y modelo de El Martillo, bola de energía, onda, marcas |
| `src/fx/` | 5 | 238 | Partículas en GPU, temblor de cámara, cámara por *keyframes*, *easing* |
| `src/render/` | 14 | 846 | Renderizador, pases de post-proceso, materiales toon, contornos, minimapa |
| `src/render/shaders/` | 21 | 663 | Shaders GLSL |
| `src/scenes/` | 5 | 1 437 | Menú y los tres actos y el final |
| `src/scenes/act1/` | 22 | 2 205 | Arcade: héroes, enemigos, secciones, HUD retro, sala |
| `src/scenes/act2/` | 22 | 1 480 | Parque: terreno, vegetación, agua, ciclo de luz, armado de la tele |
| `src/scenes/act3/` | 3 | 309 | Luces del apagón, ataques del jefe, cinemática de entrada |
| `src/scenes/ending/` | 1 | 64 | Créditos |
| `src/scenes/menu/` | 2 | 193 | Tele CRT del menú |
| `src/ui/` | 6 | 790 | HUD, diálogos, menú de pausa, transición, estilos |
| **Total** | **145** | **12 849** | |

Además hay doce archivos de prueba en `tests/`. La carpeta con más código es la del Acto 1, porque implementa por sí sola un juego completo de otro género con sus propias reglas, modelos y HUD.

## 9.5 Técnicas de graficación aplicadas

La siguiente figura resume el pipeline de render completo. El orden es: dibujo de la escena, oclusión ambiental, bloom, pases propios de cada acto, conversión de salida, etalonaje y suavizado de bordes. Cada subsección explica un tramo.

![Diagrama del pipeline de render: RenderPass, oclusión ambiental, bloom, pases propios por acto (CRT y glitch en el Acto 1, blanco y negro y glitch en el Acto 2, glitch en el Acto 3), OutputPass, etalonaje y FXAA, con la rama del objetivo de 320 por 180 para el Acto 1.](../figuras/dia_pipeline_render.png)

### 9.5.1 Sombreado toon y contornos por casco invertido

La teoría del sombreado toon, ecuación (6), se implementa con el material `MeshToonMaterial` de Three.js, que recibe un `gradientMap` propio de tres texels (70, 160 y 255 sobre 255) con filtro de vecino más cercano, de manera que cada objeto muestra exactamente tres tonos de luz. Todos los objetos comparten el mismo mapa (`ToonMaterials.js`):

```js
export function gradientMap() {
  if (!gradient) {
    gradient = new THREE.DataTexture(new Uint8Array([70, 160, 255]), 3, 1, THREE.RedFormat);
    gradient.minFilter = THREE.NearestFilter;
    gradient.magFilter = THREE.NearestFilter;
    gradient.needsUpdate = true;
  }
  return gradient;
}
```

El contorno se logra con el casco invertido (`Outline.js`). Se agrega como hijo una copia del mesh, escalada ligeramente según su caja envolvente y dibujada solo por las caras traseras en negro. El escalado por caja envolvente funciona con las primitivas centradas en su origen, que son las que usa el proyecto; no sería correcto para una malla arbitraria, y para esa se desplazarían los vértices a lo largo de su normal. Los contornos comparten un único material, lo que evita cambios de estado:

```js
const outlineMaterial = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide });

export function addOutline(mesh, thickness = 0.04) {
  mesh.geometry.computeBoundingBox();
  const size = mesh.geometry.boundingBox.getSize(new THREE.Vector3());
  const hull = new THREE.Mesh(mesh.geometry, outlineMaterial);
  const grow = (s) => (s > 1e-4 ? (s + 2 * thickness) / s : 1);
  hull.scale.set(grow(size.x), grow(size.y), grow(size.z));
  mesh.add(hull);
  return mesh;
}
```

Para separar a los personajes de la sala oscura del Acto 3 se añade una luz de contorno (`applyRim`), inyectada con `onBeforeCompile` en el fragment shader del material toon: suma un color emisivo ponderado por (1 - n·v)^2.5, es decir, el término de Fresnel de la ecuación (9) con F₀ = 0 y k = 2.5. El resultado se observa en las figuras de la pelea del capítulo 10, donde el jugador se separa del fondo oscuro.

### 9.5.2 Sombras

El renderizador activa los mapas de sombra con el filtro `PCFShadowMap`, que en la versión de Three.js usada ya suaviza el borde según la ecuación (8). Al principio se usó `PCFSoftShadowMap`, pero la biblioteca lo marca como obsoleto y emitía una advertencia, así que se cambió. Hay tres luces con sombra, con tamaños de mapa distintos según la extensión que cubren: el sol del Acto 2 y, en el Acto 3, la luna y la luz de pecho del jefe.

- El sol del parque (`DayCycle.js`) usa un mapa de 2048×2048 con un volumen de ±38 m que sigue al jugador. Su posición se redondea a metros para que la sombra no "nade" al caminar. Usa un sesgo de −0.0004 y un sesgo normal de 0.05.
- La luna de la sala del Acto 3 (`Act3Lights.js`) usa un mapa de 1024×1024.
- La luz de pecho del jefe usa un mapa de 512×512.

```js
this.sun.castShadow = true;
this.sun.shadow.mapSize.set(2048, 2048);
Object.assign(this.sun.shadow.camera, { left: -SHADOW_HALF, right: SHADOW_HALF, top: SHADOW_HALF, bottom: -SHADOW_HALF, near: 1, far: SUN_DISTANCE * 2 });
this.sun.shadow.bias = -0.0004;
this.sun.shadow.normalBias = 0.05;
```

En calidad baja, `applyShadowQuality` reduce a la mitad por lado el tamaño de todos los mapas de la escena, recordando el tamaño original de cada luz. Como el tamaño del mapa determina el costo de la pasada de profundidad, es la palanca principal para equipos con GPU integrada.

### 9.5.3 Cielo por gradiente y ciclo día-noche

El cielo es una esfera de 300 m de radio con un shader de degradado (`sky.frag.glsl`). La esfera sigue a la cámara y se dibuja primero, sin escribir profundidad, de modo que nunca tapa nada. El fragment shader mezcla el color del horizonte con el del cenit usando la altura de la dirección de mirada elevada a 0.55, de modo que el horizonte conserva un ancho amplio. Añade un resplandor y un disco alrededor de la dirección del sol y estrellas, que se obtienen dividiendo el cielo en celdas y encendiendo un punto en las que superan un umbral de una función de dispersión pseudoaleatoria:

```glsl
vec3 color = mix(uHorizon, uTop, pow(h, 0.55));
float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
color += uSunColor * pow(sunDot, 8.0) * 0.35;
color += uSunColor * pow(sunDot, 120.0) * 0.8;
color = mix(color, uSunColor * 2.2, smoothstep(0.9985, 0.9993, sunDot));
vec3 cell = floor(dir * 160.0);
float star = step(0.9965, hash(cell)) * smoothstep(0.05, 0.35, dir.y);
color += vec3(star) * uStars;
```

La hora del día es un único valor entre 0 (tarde) y 1 (noche), definido en `TimeOfDay.js` como una lógica pura. Cuatro fotogramas clave (en 0, 0.5, 0.78 y 1) guardan la elevación y el azimut del sol, su color e intensidad, la luz hemisférica, la niebla y los colores del cielo; entre dos fotogramas se interpola con la función de Hermite de la ecuación (18). La misión fija la hora objetivo según las partes recogidas (0, 0.3, 0.55, 0.8 y 1 para cero a cuatro partes), y `DayCycle` se acerca a esa hora a una velocidad constante de 0.12 por segundo, así que el atardecer ocurre visiblemente mientras el jugador juega. Un solo valor alimenta el sol, la sombra, la niebla, el cielo, el agua, los faroles, las luciérnagas y el etalonaje, y por eso todas las escenas cambian de manera coherente.

### 9.5.4 Agua

El lago es un plano en XZ subdividido en 72×72 segmentos, escalado a una elipse de 14 por 9 metros de semiejes. El vertex shader (`water.vert.glsl`) suma tres olas direccionales y calcula su normal analítica con las derivadas de los senos, sin consultar vértices vecinos. Un factor de calma atenúa las olas hacia la orilla:

```glsl
for (int i = 0; i < 3; i++) {
  vec4 w = WAVES[i];
  float phase = dot(w.xy, base.xz) * w.z + uTime * (0.8 + w.z * 0.35);
  height += sin(phase) * w.w;
  slope += w.xy * cos(phase) * w.w * w.z;
}
pos.y += height * calm;
vNormalW = normalize(vec3(-slope.x * calm, 1.0, -slope.y * calm));
```

El fragment shader (`water.frag.glsl`) mezcla el color del fondo con el del cielo reflejado usando el término de Fresnel de la ecuación (9), con F₀ = 0.08 y k = 4. Añade un brillo especular del sol o de la luna con exponente 140, destellos que alimentan el bloom y una banda de espuma de borde duro, de estilo caricatura, en la orilla y alrededor del muelle. El agua toma del ciclo de luz los colores del cielo que refleja, por lo que de noche refleja la luna.

### 9.5.5 Instancias y viento

Para el pasto, los árboles y los arbustos se usan `InstancedMesh`, que dibuja cientos de copias de una geometría en una sola llamada. El parque contiene 1 400 matas de pasto, 34 árboles interiores, 240 exteriores y 60 arbustos, con posiciones calculadas por un generador pseudoaleatorio con semilla para que el parque sea idéntico en cada partida. El viento se inyecta con `onBeforeCompile` en el vertex shader del material toon. Un reloj compartido y la posición de cada instancia generan una ráfaga distinta por mata, y el desplazamiento crece con la altura local del vértice para que la punta se mueva más que la base (`Wind.js`):

```js
shader.vertexShader = shader.vertexShader
  .replace('#include <common>', `#include <common>
    uniform float uWindTime;
    uniform float uWindStrength;`)
  .replace('#include <begin_vertex>', `#include <begin_vertex>
    vec3 anchor = instanceMatrix[3].xyz;
    float phase = anchor.x * 0.21 + anchor.z * 0.17;
    float height = clamp((transformed.y - (${base.toFixed(2)})) * 0.5, 0.0, 1.5);
    float gust = sin(uWindTime * 1.25 + phase) + 0.5 * sin(uWindTime * 2.7 + phase * 1.9);
    transformed.x += gust * ${sway.toFixed(3)} * height * uWindStrength;`);
```

El fragmento está recortado: el código completo suma también un temblor rápido de las hojas y una componente en Z. El movimiento corre en la GPU, de modo que animar miles de matas no cuesta tiempo de CPU.

### 9.5.6 Holograma

El Martillo es un holograma. Su material (`HologramMaterial.js`, `hologram.vert.glsl` y `hologram.frag.glsl`) es un `ShaderMaterial` transparente con mezcla aditiva y sin escritura de profundidad. El vertex shader agrega un temblor horizontal por bandas, que crece con el uniform `uGlitch`. El fragment shader combina el término de Fresnel (ecuación (9), k = 2.5), líneas de escaneo que suben por el cuerpo y una barra brillante que lo recorre:

```glsl
float fresnel = pow(1.0 - clamp(dot(n, normalize(vViewDir)), 0.0, 1.0), 2.5);
float scan = 0.65 + 0.35 * sin(vWorldPos.y * 38.0 - uTime * 3.0);
float sweep = smoothstep(0.0, 0.25, 1.0 - abs(fract(vWorldPos.y * 0.2 - uTime * 0.25) - 0.5) * 4.0);
float alpha = (0.15 + fresnel * 0.6 + sweep * 0.15) * scan * uFlicker;
vec3 color = uColor * (0.4 + sweep * 0.6) + uRim * fresnel * 0.9;
color += vec3(uHit);
```

La escena actualiza cada cuadro `uFlicker` (parpadeo con dos senos), `uGlitch` (más alto aturdido y en la fase 3) y `uHit`, que da un destello blanco al recibir un mueble. Como la mezcla es aditiva, los valores altos del color pasan el umbral del bloom y el jefe brilla.

### 9.5.7 Partículas en GPU

El sistema de partículas (`ParticleSystem.js`, `particles.vert.glsl`, `particles.frag.glsl`) almacena en cada partícula ocho atributos: posición inicial, velocidad, instante de nacimiento, vida, gravedad, tamaño, color y tipo. Las partículas viven en un búfer circular de 6 000 posiciones: al llenarse, las nuevas sobrescriben a las más antiguas, y las muertas se descartan en el shader. La CPU solo escribe los atributos al emitir. El vertex shader aplica la ecuación (14):

```glsl
vec3 positionAt(float t) {
  return aStart + aVelocity * t + vec3(0.0, 0.5 * aGravity * t * t, 0.0);
}

void main() {
  float t = uTime - aBirth;
  float alive = step(0.0, t) * step(t, aLife);
  ...
  vec3 pos = positionAt(t);
```

Hay dos modos. En el modo suave la partícula es un disco que se desvanece y se encoge poco, útil para polvo, humo y destellos. En el modo chispa, el vertex shader calcula la posición de la misma partícula 0.03 s antes y proyecta ambas a la pantalla; el trazo resultante se alinea con la velocidad y su color pasa de blanco a naranja y a rojo con la edad. Esto da chispas con cola sin geometría adicional. El tamaño en píxeles se calcula con los píxeles por metro a la distancia de la partícula, y un enlace `onBeforeRender` pasa el alto real del destino de dibujo. Las luciérnagas del parque no usan este sistema: son un `Points` con su propio shader, cuyo vuelo y parpadeo salen del tiempo y de una semilla por punto, y que "envuelven" alrededor del jugador con una operación módulo para que 140 puntos cubran todo el parque.

### 9.5.8 Render a 320×180, paleta con Bayer y tubo CRT

La cadena retro del Acto 1 (`RetroPipeline.js`) dibuja el arcade y su HUD en un objetivo de render de 320×180 con filtros de vecino más cercano. Un pase propio lo cuantiza a otro objetivo del mismo tamaño, que sirve de textura de la pantalla de la tele o, ampliado, de pantalla completa. El pase de paleta (`palette.frag.glsl`) convierte el color lineal a sRGB, suma el umbral de Bayer de la ecuación (12) escalado por la dispersión de 0.14 y elige el color de la paleta de 25 colores con menor distancia según la ecuación (13):

```glsl
const int BAYER[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
...
ivec2 p = ivec2(mod(floor(gl_FragCoord.xy), 4.0));
float threshold = (float(BAYER[p.y * 4 + p.x]) + 0.5) / 16.0 - 0.5;
color += threshold * uSpread;
float best = 1e9;
for (int i = 0; i < PALETTE_SIZE; i++) {
  vec3 d = color - uPalette[i];
  float dist = dot(d, d);
  if (dist < best) { best = dist; pick = uPalette[i]; }
}
```

El módulo `palette.js` reproduce el mismo algoritmo en JavaScript. Se mantiene a propósito para documentar el shader y para probarlo sin GPU: seis pruebas verifican que la paleta tiene 25 colores únicos, que un color exacto se asigna a sí mismo, que los intermedios caen en el vecino más cercano y que un gris entre dos colores produce un patrón mezclado en un bloque de 4×4. La imagen final pasa a un pase CRT de pantalla completa (`crt.frag.glsl`) con curvatura de barril, líneas de barrido alineadas a las 180 filas del juego, aberración cromática que crece hacia los bordes, halo de fósforo y viñeta. En esta escena se desactiva la curva de tonos de la salida, porque los colores de la paleta ya son los definitivos, y el bloom se reduce a 0.15 porque el halo lo aporta el CRT. Las dos figuras siguientes muestran la misma toma sin y con el pase CRT.

![Primera calle del Acto 1 renderizada a 320 por 180 y ampliada sin filtrado, sin el pase de tubo CRT: bordes de píxel limpios y colores planos de la paleta.](../figuras/cap_pixel_crudo.png)

![La misma toma con el pase de tubo CRT aplicado: curvatura del vidrio, líneas de barrido, aberración cromática y viñeta sobre la imagen de paleta fija de 25 colores.](../figuras/cap_pixel_final.png)

### 9.5.9 Pase de blanco y negro y glitch

La tele vieja del Acto 2 se enciende en blanco y negro. El pase `blackwhite.frag.glsl` convierte el color a luminancia con los pesos de Rec. 709 (0.2126, 0.7152 y 0.0722), aplica una curva de contraste suave y añade líneas de escaneo, nieve generada con un `hash` dependiente del tiempo, parpadeo y viñeta. Un uniform `uAmount` entre 0 y 1 mezcla la imagen original con la monocroma, de modo que el cambio ocurre gradualmente en 1.2 s después de encender la pantalla.

El pase de glitch (`glitch.frag.glsl`) se usa en las transiciones y en la intro del Acto 3. Desplaza horizontalmente bloques de 24 franjas con un desplazamiento aleatorio por intervalos de 1/12 s, separa los canales rojo, verde y azul y mezcla ruido y líneas de escaneo, todo proporcional a un uniform `uIntensity`. El pase se desactiva por completo cuando la intensidad es menor que 0.01, así que no cuesta nada el resto del tiempo. La versión inicial del shader usaba `active` como nombre de variable; como es una palabra reservada de GLSL, el shader no compilaba. El nombre se cambió y el problema se documenta en el capítulo 11.

### 9.5.10 Oclusión ambiental propia

La oclusión ambiental (`AmbientOcclusionPass.js`, `ao.frag.glsl`, `ao-composite.frag.glsl`) implementa la técnica descrita en la sección 5.8 sin una segunda pasada de la escena. El compositor guarda la profundidad en una textura de profundidad y el pase la lee directamente, por lo que no se usa MSAA (que obligaría a resolver esa textura) y se emplea FXAA al final. El pase corre a media resolución y reconstruye la posición en espacio de vista a partir de la profundidad. La normal se deduce del producto cruzado de diferencias entre el píxel y su vecino más cercano en profundidad, para no cruzar siluetas. El núcleo de muestras tiene 12 puntos en el hemisferio, generados con una secuencia de baja discrepancia de Halton, que además es determinista (no usa `Math.random`). Un ruido de gradiente entrelazado gira el patrón por píxel:

```glsl
float occlusion = 0.0;
for (int i = 0; i < KERNEL_SIZE; i++) {
  vec3 sp = p + tbn * KERNEL[i] * uRadius;
  vec4 clip = uProj * vec4(sp, 1.0);
  vec2 uv = clip.xy / clip.w * 0.5 + 0.5;
  float sceneZ = viewPos(uv).z;
  float range = smoothstep(0.0, 1.0, uRadius / abs(p.z - sceneZ));
  occlusion += (sceneZ >= sp.z + uBias ? 1.0 : 0.0) * range;
}
float ao = 1.0 - occlusion / float(KERNEL_SIZE);
```

La última línea es la ecuación (10) con una ponderación por rango para ignorar paredes lejanas. Un segundo pase filtra el resultado con un desenfoque de 4×4 que pesa por diferencia de profundidad, y multiplica la imagen por el cuadrado de la oclusión. El efecto se desvanece entre 35 y 70 m porque a distancia el ruido pesa más que el efecto. Solo está activo en calidad alta y con cámaras en perspectiva. Las dos figuras siguientes comparan una misma escena con la oclusión encendida y apagada.

![La sala del Acto 3 con la oclusión ambiental encendida: se oscurecen las uniones entre los muebles, las paredes y el suelo.](../figuras/cap_ao_on.png)

![La misma sala con la oclusión ambiental apagada: los muebles parecen apoyarse con menos contacto sobre el suelo.](../figuras/cap_ao_off.png)

### 9.5.11 Etalonaje, bloom y FXAA

El etalonaje (`ColorGrade.js`, `grade.frag.glsl`) aplica la ecuación (11) por canal, más saturación y viñeta, después del mapeo de tonos y por tanto en espacio sRGB. Una tabla de ajustes define seis ambientes (neutral, parque de día, atardecer, noche, apagón y luz recuperada), y `mixGrade` los mezcla linealmente. El parque interpola entre ellos con la hora del día y el Acto 3 pasa del apagón a la luz cálida al ganar. El bloom usa el `UnrealBloomPass` de Three.js con fuerza 0.5, radio 0.45 y umbral 0.95. El último pase es FXAA, que se desactiva en las vistas ortográficas porque suaviza los bordes de los píxeles del arcade; la condición es una sola línea en el renderizador:

```js
this.ao.enabled = look.ao && this.quality === 'high' && camera.isPerspectiveCamera;
// Las vistas ortográficas (pantalla del arcade) son pixel art: el FXAA suavizaría los bordes de los píxeles
this.fxaa.enabled = camera.isPerspectiveCamera;
this.grade.apply(look.grade);
this.composer.render(dt);
```

### 9.5.12 Minimapa con *scissor*

El minimapa (`Minimap.js`) es una segunda cámara ortográfica cenital, a 150 m de altura, que cubre un radio de 34 m alrededor del jugador y se orienta con "arriba" igual a la dirección de la cámara principal. Dibuja la escena en un objetivo de render de 256×256 sin niebla y reutilizando los mapas de sombra ya calculados (`shadowMap.autoUpdate = false`). Después de la imagen final del compositor, un rectángulo con un shader que descarta los fragmentos fuera de un círculo se dibuja en la esquina con `setViewport` y `setScissorTest`, de manera que el resto de la pantalla no se toca. Los marcadores del mapa, triángulos planos sobre el suelo, viven en una capa que solo esta cámara ve.

### 9.5.13 Colisiones y física balística

Todas las funciones de `physics/Collision.js` son puras. La detección entre AABB, esferas, cápsulas y rayos sigue la teoría de la sección 5.10; la prueba cápsula-caja alterna proyecciones entre el segmento y la caja tres veces para converger al par de puntos más cercano, y si el segmento está dentro de la caja, sale por la cara más cercana:

```js
export function capsuleVsAabb(capsule, box) {
  const { a, b, radius } = capsule;
  const center = {
    x: (box.min.x + box.max.x) / 2,
    y: (box.min.y + box.max.y) / 2,
    z: (box.min.z + box.max.z) / 2,
  };
  let p = closestPointOnSegment(center, a, b);
  let q = closestPointOnAabb(p, box);
  for (let i = 0; i < 3; i++) {
    p = closestPointOnSegment(q, a, b);
    q = closestPointOnAabb(p, box);
  }
  const dx = p.x - q.x;
  const dy = p.y - q.y;
  const dz = p.z - q.z;
  const d2 = dx * dx + dy * dy + dz * dz;
  if (d2 > radius * radius) return null;
  // ...
}
```

`Body` es un cuerpo cápsula con gravedad (por defecto −22 m/s²). En cada paso integra la posición con la fórmula exacta de aceleración constante, la ecuación (14), resuelve el suelo, y resuelve dos veces las cajas cercanas: mueve el cuerpo en la normal del contacto y elimina la componente de velocidad que penetra, con un coeficiente de rebote. Las pruebas verifican que la integración coincide con la fórmula analítica. Los muebles lanzados reutilizan el mismo `Body`, y el tiro hacia el punto al que apunta la cámara se calcula con la ecuación (17), con un tiempo de vuelo que resulta de dividir la distancia entre la rapidez de lanzamiento (24 m/s). La guía de puntería muestra la trayectoria usando la misma fórmula, y una prueba verifica que coincide con la que simula `Body`.

### 9.5.14 Cámara de seguimiento y temblor

`FollowCamera.js` orbita al jugador con distancia de 7 m y un pivote en el hombro derecho, a la altura de la cabeza. Cada cuadro lanza un rayo desde el pivote hacia atrás y lo prueba contra las cajas de la sala con `rayVsAabb`; si una pared queda en el camino, acerca la cámara a 0.4 m de ella, con un mínimo de 1.2 m, y de esa forma nunca atraviesa un muro. Al cargar un mueble, la cámara se aleja 1.6 m y sube 0.8 m para que no tape la vista. Este mecanismo, junto con la atenuación de los muebles que se interponen (sección 11.4), resolvió un problema de la primera versión.

Cuando el jugador mira hacia el jefe, que mide cerca de 5.5 m, la cámara sube su inclinación lo necesario para que la parte alta de su cabeza no quede cortada por la barra de vida. La corrección (`bossFraming.js`) es una función pura que itera tres veces, está acotada a 0.6 rad y se pondera con un `smoothstep` según qué tan de frente mira el jugador. El temblor (`CameraShake.js`) implementa el modelo de trauma de la sección 5.11 con una suma de senos como ruido barato.

### 9.5.15 Animación procedural

`CharacterAnimator.js` calcula la pose de un personaje cada cuadro a partir de su estado: velocidad, si está en el suelo, si carga un mueble, golpe, lanzamiento, voltereta y plática. Los pesos (movimiento, aire, carga, plática) se acercan a su objetivo con el suavizado exponencial de la ecuación (19), por lo que el paso de caminar a saltar no es brusco. Un golpe, por ejemplo, es una curva por tramos del ángulo del brazo con una salida rápida y un regreso lento, y el parpadeo y el balanceo de reposo son senos de baja amplitud con fases aleatorias para que dos personajes no se muevan al unísono. El jefe se anima de la misma manera con senos y pesos, y el armado de la tele usa interpolaciones de posición, de cuaternión (*slerp*) y de escala con una misma curva de suavizado, con un arco vertical para el vuelo (`Assembly.js`).

### 9.5.16 Máquinas de estados del jefe y de los enemigos

El jefe se rige por una máquina de estados finita en `BossBrain.js`, sin Three.js. La figura siguiente muestra sus estados y transiciones.

![Máquina de estados del jefe: reposo, persecución, martillazo, bola de energía, barrido, recuperación, aturdimiento y muerte, con las transiciones por distancia, por daño de un mueble y por umbrales de vida de 66 y 33 por ciento.](../figuras/dia_fsm_jefe.png)

El jefe duerme en `idle` hasta que termina la introducción; después persigue al jugador. Cuando el contador de enfriamiento llega a cero elige un ataque según la distancia: de cerca, barrido o martillazo; a distancia media, martillazo o bola de energía; de lejos, casi siempre bola de energía. Cada ataque tiene un tiempo de preparación (*windup*) que se telegrafía en pantalla, con un círculo rojo en el piso para el martillazo, y emite un evento al terminar esa preparación. Un mueble lanzado lo aturde, pero tras un aturdimiento tiene tres segundos de inmunidad adicionales para que no se pueda encadenar. Al bajar al 66 % y al 33 % de su vida de 300 puntos cambia de fase, lo que multiplica su velocidad por 1.25 y 1.55 y, en la tercera, hace que dispare tres bolas de energía. El evento de cambio de fase hace aparecer a los amigos.

```js
pickAttack(dist) {
  const r = this.rng();
  if (dist < this.params.sweepRange) return r < 0.55 ? 'sweep' : 'slam';
  if (dist < this.params.slamRange) return r < 0.45 ? 'slam' : 'energyBall';
  return r < 0.8 ? 'energyBall' : 'slam';
}
```

El generador aleatorio se inyecta en el constructor, de modo que las pruebas lo sustituyen por uno determinista. La parte visual (`MartilloBoss.js`) lee `state`, `phase` y `stateTime` y reacciona a la cola de eventos con `drainEvents()`.

Los enemigos del arcade tienen otra máquina (`enemyFsm.js`), cuyos estados se muestran en la figura siguiente.

![Máquina de estados de un enemigo del arcade: acercarse, preparar el golpe, atacar, recuperarse, aturdimiento por golpe, retroceso, caída, muerte y retiro.](../figuras/dia_fsm_enemigos.png)

El enemigo se acerca hasta quedar en rango y en el mismo carril, prepara el golpe con una telegrafía, ataca durante una ventana de daño breve y se recupera. Si recibe un golpe antes de atacar, la interrupción cancela el ataque. El tercer golpe seguido de un combo lo tumba, y con vida cero pasa por retroceso, caída, parpadeo de muerte y retiro. El mini jefe y El Martillo de 8 bits comparten la máquina y se diferencian solo por sus parámetros y por las reglas de daño de `combatRules.js`: el mini jefe solo recibe daño de una patada en el estado de preparación (agachado), y El Martillo ignora puños y patadas y, aunque un mueble lo hiere, nunca baja de un golpe restante; al llegar a ese punto se activa, una sola vez, el giro de la trama.

### 9.5.17 Navegación del compañero por *steering*

La navegación del proyecto no usa una malla de navegación ni una búsqueda de rutas como A\*; se buscó en el código un uso de esas técnicas y no existe. El compañero (`Companion.js`) se mueve con un comportamiento de *steering*: calcula la velocidad deseada hacia su objetivo y le suma una repulsión de cada caja baja cercana. El empuje crece de forma lineal cuando la distancia a la caja es menor que 1.1 m. El `Body` se encarga de resolver las colisiones restantes:

```js
for (const box of ctx.colliders) {
  if (box.min.y > 1.5) continue;
  const q = closestPointOnAabb({ x: p.x, y: 0.5, z: p.z }, box);
  const ax = p.x - q.x;
  const az = p.z - q.z;
  const d = Math.hypot(ax, az);
  if (d < AVOID_RADIUS && d > 1e-4) {
    const push = ((AVOID_RADIUS - d) / AVOID_RADIUS) * speed * 1.5;
    wx += (ax / d) * push;
    wz += (az / d) * push;
  }
}
```

Este método es suficiente en el parque, que es abierto y con obstáculos dispersos, pero tiene una limitación conocida: puede atorarse en un obstáculo cóncavo. Para eso existe una regla pura de respaldo (`FollowRules.js`): si el compañero está a más de 22 m, o lleva más de 2.2 s sin avanzar estando lejos del jugador, se teletransporta a 2.2 m de él. Las pruebas de `pushAndFollow.test.js` cubren ambas condiciones. En el Acto 3 el mismo módulo funciona como una pequeña máquina de modos (entrar, buscar mueble, apuntar, descansar) que lleva a los amigos a recoger un mueble y lanzarlo al jefe desde unos 9 m de distancia.

La orientación del jugador en el parque y en el arcade se resuelve con otras herramientas de navegación: los carriles del arcade (`lanes.js`) recortan la posición al carril y a los límites de la sección, y el minimapa y la flecha de objetivo (`Objective.js`) eligen el siguiente destino según el progreso.

### 9.5.18 Música y efectos con Web Audio

Los efectos se sintetizan con osciladores cuya frecuencia se barre de forma exponencial y cuya amplitud decae con una envolvente [16]. Un navegador no permite iniciar el audio sin un gesto del usuario; por eso el contexto se crea de forma perezosa en el primer clic o tecla y la música espera ese momento. La música (`Music.js`) es un secuenciador: las melodías, escritas como texto en `musicTracks.js`, se dividen en compases de 16 pasos, y un temporizador de 50 ms programa por adelantado las notas de los siguientes 0.25 s en el reloj del contexto de audio, que es preciso. Cada canal usa una onda (cuadrada, triangular, de sierra) o percusión de ruido, y la intensidad de la pista activa canales adicionales y acelera el tempo, lo que se usa en la pelea del jefe según avanza de fase. La frecuencia de una nota se calcula con la fórmula estándar de afinación temperada, con A4 igual a 440 Hz:

```js
const midi = 12 * (Number(m[3]) + 1) + SEMITONES[m[1]] + accidental;
return 440 * 2 ** ((midi - 69) / 12);
```

Las cuatro pistas (menú, arcade, parque y jefe) son composiciones originales. Se prueban con cuatro pruebas automatizadas que verifican la afinación, el reconocimiento de sostenidos y bemoles, que cada canal tenga compases de 16 pasos y que las notas ligadas alarguen la anterior.

### 9.5.19 Entrada y modo alterno sin captura del ratón

El módulo `Input.js` traduce teclado, ratón y mando a acciones (`move`, `jump`, `attack`, `grab`, `roll`, `interact`, `pause`), y el resto del juego solo lee acciones. El primer clic solo captura el ratón con la API de bloqueo del puntero para no producir un golpe no deseado. Si el navegador no concede el bloqueo (error, falta de soporte o sin respuesta en 400 ms), el módulo activa un modo alterno: cada clic ataca o lanza, la cámara se gira arrastrando con el botón derecho (o con el izquierdo si el arrastre supera 4 píxeles) y con las teclas Q y R o las flechas. La lógica de ese modo está en `inputFallback.js`, separada del DOM para poder probarla.
