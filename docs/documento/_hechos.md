# Hechos del proyecto: inventario

Proyecto: `C:\Users\KNVA\Desktop\juego` (Three.js + Vite). Documento de datos objetivos, sin opiniones. Generado el 2026-12-01 leyendo el código; no se modificó ningún archivo fuente.

## 1. Dependencias y versiones

Fuente: `package.json` y `node_modules/<paquete>/package.json`.

| Paquete | Rango declarado (package.json) | Versión instalada |
|---|---|---|
| three | ^0.187.0 (dependencies) | 0.187.0 |
| vite | ^8.4.0 (devDependencies) | 8.4.0 |
| vitest | ^5.1.2 (devDependencies) | 5.1.2 |

- Nombre del paquete: `nadie-vence-al-martillo`, versión 0.1.0, `"type": "module"`, privado.
- Scripts: `dev` = `vite`; `build` = `vite build`; `preview` = `vite preview`; `test` = `vitest run`.
- Versión de Node (`node -v`): **v26.3.0**.

## 2. Archivos de `src/`

Líneas contadas con `wc -l` (equivalente: número de saltos de línea). Propósito tomado de la cabecera o JSDoc del archivo; cuando el archivo no tiene cabecera, se indica el propósito según su export principal.

### Resumen por carpeta

| Carpeta | Archivos | Líneas |
|---|---:|---:|
| `src/` | 1 | 13 |
| `src/boss/` | 6 | 857 |
| `src/core/` | 9 | 1007 |
| `src/data/` | 4 | 286 |
| `src/entities/` | 21 | 2179 |
| `src/fx/` | 5 | 238 |
| `src/physics/` | 3 | 282 |
| `src/render/` | 14 | 846 |
| `src/render/shaders/` | 21 | 663 |
| `src/scenes/` | 5 | 1437 |
| `src/scenes/act1/` | 22 | 2205 |
| `src/scenes/act2/` | 22 | 1480 |
| `src/scenes/act3/` | 3 | 309 |
| `src/scenes/ending/` | 1 | 64 |
| `src/scenes/menu/` | 2 | 193 |
| `src/ui/` | 6 | 790 |
| **TOTAL src/** | **145** | **12849** |

### Detalle

### `src/` (1 archivos, 13 líneas)

| Archivo | Líneas | Propósito |
|---|---:|---|
| `main.js` | 13 | Punto de entrada: registra las escenas y arranca en la escena menu |

### `src/boss/` (6 archivos, 857 líneas)

| Archivo | Líneas | Propósito |
|---|---:|---|
| `BossBrain.js` | 141 | Máquina de estados finita de El Martillo (lógica pura) |
| `BossFace.js` | 94 | Cara animada de El Martillo dibujada en canvas 2D (textura de la pantalla-cabeza) |
| `EnergyBall.js` | 63 | Bola de energía del jefe con luz propia y puntería con leve persecución |
| `ImpactDecals.js` | 125 | Marcas de impacto que se desvanecen con el tiempo |
| `MartilloBoss.js` | 383 | Clase del jefe El Martillo (cuerpo, animación, luces, material holográfico) |
| `Shockwave.js` | 51 | Onda expansiva del martillazo: anillo que crece y daña dentro de su banda |

### `src/core/` (9 archivos, 1007 líneas)

| Archivo | Líneas | Propósito |
|---|---:|---|
| `Audio.js` | 158 | Efectos de sonido sintetizados con Web Audio |
| `Game.js` | 102 | Bucle principal y cambio de escenas (enter, update, exit) |
| `Input.js` | 251 | Entrada unificada (teclado, ratón con pointer lock, gamepad) traducida a acciones |
| `Music.js` | 199 | Compases de texto a celdas por paso y programación de la música |
| `Objective.js` | 40 | Elige hacia dónde apunta la flecha del HUD según el progreso |
| `Progress.js` | 119 | Máquina de estados de la misión del Acto 2 |
| `TimeOfDay.js` | 64 | Hora del día del Acto 2 (valor 0..1) que fija sol, luz, niebla y cielo |
| `inputFallback.js` | 60 | Control de cámara de respaldo cuando no hay pointer lock |
| `notes.js` | 14 | Semitonos desde C de cada letra de nota |

### `src/data/` (4 archivos, 286 líneas)

| Archivo | Líneas | Propósito |
|---|---:|---|
| `bossParams.js` | 55 | Constantes de El Martillo y del equilibrio de la pelea |
| `dialogues.js` | 94 | Diálogos del Acto 2 (nombres de amigos y líneas según la misión) |
| `musicTracks.js` | 126 | Melodías originales escritas como patrones de pasos |
| `props.js` | 11 | Datos de muebles lanzables: masa y tamaño del cuerpo físico |

### `src/entities/` (21 archivos, 2179 líneas)

| Archivo | Líneas | Propósito |
|---|---:|---|
| `CarryController.js` | 92 | Agarre y lanzamiento de muebles (THROW_SPEED, throwVelocity) |
| `CharacterAnimator.js` | 184 | Animación de personajes: suavizado exponencial hacia poses objetivo |
| `CharacterModels.js` | 171 | Modelos de personajes armados con primitivas |
| `CharacterParts.js` | 86 | Piezas comunes para personajes: ojos, bocas, brazos y piernas con pivote |
| `Companion.js` | 236 | Compañero del Acto 2 con modos de ayuda y seguimiento con steering y evasión |
| `FollowCamera.js` | 103 | Cámara de seguimiento del jugador |
| `FollowRules.js` | 43 | Reglas puras para que el compañero siga al jugador |
| `Health.js` | 51 | Salud con cuadros de invulnerabilidad (i-frames) |
| `HeartPickup.js` | 75 | Corazón de ayuda 2D extruido para darle volumen |
| `NPC.js` | 56 | Personaje no jugable: respira, parpadea, voltea al jugador y tiene colisión fija |
| `NpcModels.js` | 187 | Modelos de los personajes del Acto 2 con primitivas |
| `PickupRules.js` | 28 | Reglas puras del corazón de ayuda (cuándo aparece) y su temporizador |
| `Player.js` | 169 | Clase del jugador (usa Body de física) |
| `PropField.js` | 69 | Conjunto de muebles lanzables: los actualiza, retira y repone junto a las paredes |
| `PropModels.js` | 68 | Modelos de muebles lanzables con primitivas |
| `PropRules.js` | 26 | Reglas puras de los muebles lanzables |
| `PushRules.js` | 57 | Reglas puras del empuje de la caja del lago |
| `Room.js` | 104 | Sala de la casa: paredes, mobiliario, ventana, tele y cajas de colisión |
| `ThrowableProp.js` | 147 | Mueble que se agarra y lanza (idle, carried, thrown, resting) |
| `TvPart.js` | 168 | Partes de la tele con material emisivo y luces de parte (PartLights) |
| `bossFraming.js` | 59 | Encuadre de la cámara durante la pelea con el jefe |

### `src/fx/` (5 archivos, 238 líneas)

| Archivo | Líneas | Propósito |
|---|---:|---|
| `CameraPath.js` | 34 | Cámara por keyframes para las cinemáticas |
| `CameraShake.js` | 35 | Temblor de cámara basado en trauma (intensidad = trauma al cuadrado) |
| `Easing.js` | 5 | Funciones de suavizado (t en 0..1) |
| `ParticleSystem.js` | 121 | Sistema de partículas en GPU (atributos por partícula) |
| `ThrowArc.js` | 43 | Guía de puntería: puntos de la trayectoria prevista del tiro |

### `src/physics/` (3 archivos, 282 líneas)

| Archivo | Líneas | Propósito |
|---|---:|---|
| `Body.js` | 98 | Cuerpo físico: cápsula con gravedad, balística y colisión con suelo y cajas |
| `Collision.js` | 142 | Colisiones geométricas puras (AABB, esfera, cápsula, rayo) |
| `Trajectory.js` | 42 | Puntos de la trayectoria balística de un cuerpo lanzado |

### `src/render/` (14 archivos, 846 líneas)

| Archivo | Líneas | Propósito |
|---|---:|---|
| `AmbientOcclusionPass.js` | 113 | Pase de oclusión ambiental con muestras deterministas |
| `BlackWhitePass.js` | 40 | Pase propio de blanco y negro (tele vieja) |
| `CRTPass.js` | 38 | Pase propio de tubo CRT |
| `ColorGrade.js` | 65 | Etalonaje por escena: lift, gamma, gain, saturación y viñeta |
| `GlitchPass.js` | 34 | Pase propio de glitch (solo activo con intensidad mayor que 0) |
| `HologramMaterial.js` | 26 | Material holográfico propio (GLSL) |
| `Minimap.js` | 94 | Minimapa: cámara ortográfica cenital en render target dentro de un círculo |
| `Outline.js` | 22 | Contornos por casco invertido (copia más grande, caras traseras en negro) |
| `PaletteDitherPass.js` | 38 | Pase de cuantización a la paleta fija de 25 colores con dithering Bayer |
| `Renderer.js` | 144 | Renderizador: EffectComposer, pases, calidad y sombras |
| `RetroPipeline.js` | 57 | Objetivo de render sin filtrar a 320x180 y pipeline retro del Acto 1 |
| `SkyDome.js` | 49 | Cúpula de cielo con shader de degradado |
| `ToonMaterials.js` | 77 | Materiales de cel shading con mapa de gradiente de 3 tonos |
| `palette.js` | 49 | Paleta fija de 25 colores y dithering Bayer en JS (espejo del shader) |

### `src/render/shaders/` (21 archivos, 663 líneas)

| Archivo | Líneas | Propósito |
|---|---:|---|
| `ao-composite.frag.glsl` | 40 | Compuesto AO: desenfoque 4x4 que respeta bordes y multiplica la imagen |
| `ao.frag.glsl` | 61 | Oclusión ambiental en espacio de vista desde el buffer de profundidad |
| `average.frag.glsl` | 14 | Color promedio de una textura (64 muestras en objetivo 1x1) |
| `blackwhite.frag.glsl` | 31 | Blanco y negro de tele vieja: luminancia, escaneo, viñeta y nieve |
| `crt.frag.glsl` | 54 | Tubo CRT de pantalla completa: curvatura, barrido, aberración y halación |
| `firefly.frag.glsl` | 9 | Punto luminoso de luciérnaga |
| `firefly.vert.glsl` | 30 | Vuelo y parpadeo de luciérnagas en GPU |
| `glitch.frag.glsl` | 35 | Glitch: bloques desplazados, separación RGB y ruido |
| `glitch.vert.glsl` | 7 | Vertex de pantalla completa para los pases de post-proceso |
| `grade.frag.glsl` | 24 | Etalonaje lift/gamma/gain, saturación y viñeta |
| `hologram.frag.glsl` | 27 | Holograma: fresnel, líneas de escaneo y parpadeo |
| `hologram.vert.glsl` | 22 | Holograma: normal y posición en mundo con temblor |
| `minimap.frag.glsl` | 16 | Vista cenital del minimapa dentro de un círculo |
| `minimap.vert.glsl` | 7 | Cuadrado del minimapa en la esquina |
| `palette.frag.glsl` | 39 | Paleta fija de 25 colores con dithering Bayer 4x4 |
| `particles.frag.glsl` | 34 | Partícula: disco suave o chispa (blanco, naranja, rojo con la edad) |
| `particles.vert.glsl` | 70 | Posición de partículas en GPU a partir de atributos |
| `sky.frag.glsl` | 38 | Cielo en degradado con sol o luna, resplandor y estrellas |
| `sky.vert.glsl` | 7 | Cúpula de cielo: pasa la dirección de mirada al fragment |
| `water.frag.glsl` | 59 | Agua del lago: color por profundidad, fresnel, especular y espuma |
| `water.vert.glsl` | 39 | Olas por vértice (suma de senos direccionales) |

### `src/scenes/` (5 archivos, 1437 líneas)

| Archivo | Líneas | Propósito |
|---|---:|---|
| `Act1Arcade.js` | 265 | Escena del Acto 1 (arcade): fases couch, dolly, cut, play, freeze, glitch, blackout, pullback, shout |
| `Act2Park.js` | 375 | Escena del Acto 2 (parque): fases play, assembly, ready, unpausing |
| `Act3Living.js` | 492 | Escena del Acto 3 (sala y pelea contra El Martillo): fases intro, fight, victory |
| `EndingScene.js` | 168 | Escena final: créditos y botón Fin |
| `MenuScene.js` | 137 | Pantalla de título: tele CRT en cuarto oscuro y menú de actos |

### `src/scenes/act1/` (22 archivos, 2205 líneas)

| Archivo | Líneas | Propósito |
|---|---:|---|
| `ArcadeCombat.js` | 101 | Resuelve golpes: héroes contra enemigos, muebles y ataques enemigos |
| `ArcadeFx.js` | 43 | Chispas de impacto en cubitos de color plano |
| `ArcadeGame.js` | 272 | Juego de arcade: combate, secciones y fin de partida |
| `ArcadeHud.js` | 93 | HUD retro dibujado en canvas 320x180 como textura |
| `ArcadeModels.js` | 209 | Modelos del arcade con cajas de color plano |
| `ArcadePoses.js` | 107 | Poses procedurales de los modelos del arcade |
| `ArcadeProps.js` | 116 | Muebles lanzables de la azotea |
| `ArcadeStages.js` | 190 | Decorado y capas de fondo de cada sección |
| `ArcadeWorld.js` | 44 | Escena del arcade: cámara ortográfica inclinada 30 grados y parallax |
| `Enemy.js` | 94 | Enemigo del arcade (thug, miniBoss, martillo) |
| `Hero.js` | 174 | Peleador controlado por intención (Mordecai y Rigby) |
| `LivingRoomStage.js` | 201 | Tomas de cámara de la sala y pantalla de la tele |
| `ScreenView.js` | 24 | Pantalla completa del arcade: quad con textura 320x180 sin filtrar |
| `TvGlow.js` | 50 | Color promedio de la imagen para la luz de la tele |
| `combatRules.js` | 60 | Reglas de daño del Acto 1 (puras) |
| `enemyFsm.js` | 143 | Máquina de estados de un enemigo del arcade |
| `hitboxes.js` | 22 | Cajas de ataque y de cuerpo con tolerancia de profundidad |
| `lanes.js` | 45 | Geometría de carriles del beat em up |
| `params.js` | 57 | Parámetros de balance del Acto 1 |
| `partnerBrain.js` | 60 | IA del compañero CPU (Rigby) |
| `pixelFont.js` | 68 | Fuente de píxeles 3x5 para el HUD del arcade |
| `sections.js` | 32 | Datos de las tres secciones del arcade |

### `src/scenes/act2/` (22 archivos, 1480 líneas)

| Archivo | Líneas | Propósito |
|---|---:|---|
| `Assembly.js` | 107 | Posición, giro y escala de cada parte al armar la tele |
| `Builder.js` | 37 | Ayudante para armar escenarios con primitivas y AABB de colisión |
| `Buildings.js` | 99 | Edificios del parque (cobertizo, tienda, tele vieja) |
| `Cast.js` | 29 | Construcción del elenco del Acto 2 (buildCast) |
| `DayCycle.js` | 72 | Ciclo de luz: sol con sombra, luz ambiente, niebla, cielo y etalonaje |
| `Fireflies.js` | 56 | Luciérnagas nocturnas como Points con shader propio |
| `Grass.js` | 46 | Pasto en InstancedMesh que se mece con el viento |
| `House.js` | 52 | Exterior de la casa (paredes, techo, marco, ventanas, chimenea) |
| `Hut.js` | 68 | Cabaña de paredes con puerta y dintel (buildHut) |
| `LampPosts.js` | 100 | Faroles junto a senderos, fuente, muelle y edificios |
| `Landmarks.js` | 122 | Textura de tablones, fuente, lago y tráiler |
| `MapMarkers.js` | 74 | Marcadores del mapa (triángulo plano sobre el suelo) |
| `PausedScreen.js` | 58 | Imagen de la tele en pausa al inicio de la pelea final |
| `PushCrate.js` | 44 | Caja empujable del lago |
| `Terrain.js` | 121 | Terreno y senderos de tierra (PATHS) |
| `Vegetation.js` | 134 | Vegetación con generador pseudoaleatorio con semilla |
| `Water.js` | 59 | Agua del lago con shader propio (malla plana en XZ) |
| `Wind.js` | 47 | Reloj de viento compartido inyectado en los vertex shaders |
| `World.js` | 33 | Arma el parque estático y lo agrega a la escena |
| `assemblyTimeline.js` | 33 | Tiempos del armado de la tele (TIMELINE) |
| `lakeShape.js` | 42 | Colisiones del lago con franjas de AABB dentro del agua |
| `layout.js` | 47 | Plano del parque en metros |

### `src/scenes/act3/` (3 archivos, 309 líneas)

| Archivo | Líneas | Propósito |
|---|---:|---|
| `Act3Lights.js` | 75 | Luces del apagón: ambiente tenue, luna con sombra y relleno azul |
| `BossAttacks.js` | 146 | Ataques de El Martillo en el mundo: onda, bolas de energía y barrido |
| `IntroSequence.js` | 88 | Cinemática de entrada con glitch y apagón |

### `src/scenes/ending/` (1 archivos, 64 líneas)

| Archivo | Líneas | Propósito |
|---|---:|---|
| `CreditsRoll.js` | 64 | Rol de créditos (lista de pares rol y texto) |

### `src/scenes/menu/` (2 archivos, 193 líneas)

| Archivo | Líneas | Propósito |
|---|---:|---|
| `CrtTv.js` | 74 | Modelo de la tele CRT del menú |
| `TvScreen.js` | 119 | Pantalla del menú: estática y cara de El Martillo a tirones |

### `src/ui/` (6 archivos, 790 líneas)

| Archivo | Líneas | Propósito |
|---|---:|---|
| `Dialogue.js` | 82 | Diálogo con efecto de máquina de escribir (55 letras por segundo) |
| `HUD.js` | 95 | HUD HTML/CSS: corazones, barra del jefe, mensajes y textos flotantes |
| `ObjectiveHUD.js` | 48 | HUD de misión: texto, flecha con distancia y marco del minimapa |
| `PauseMenu.js` | 46 | Panel modal HTML con título y botones (pausa, game over, título) |
| `Transition.js` | 75 | Transición de fundido (0.3 s salir, 0.28 s entrar) |
| `ui.css` | 444 | Estilos del HUD y de los menús |


## 3. Shaders GLSL (`src/render/shaders/`)

Cada archivo se importa en JS con `?raw` (Vite). Líneas según `wc -l`. Descripción según el comentario de cabecera del archivo.

| Shader | Líneas | Qué hace | Módulo JS que lo usa |
|---|---:|---|---|
| `ao-composite.frag.glsl` | 40 | Compuesto AO: desenfoque 4x4 que respeta bordes y multiplica la imagen | render/AmbientOcclusionPass.js |
| `ao.frag.glsl` | 61 | Oclusión ambiental en espacio de vista desde el buffer de profundidad | render/AmbientOcclusionPass.js |
| `average.frag.glsl` | 14 | Color promedio de una textura (64 muestras en objetivo 1x1) | scenes/act1/TvGlow.js |
| `blackwhite.frag.glsl` | 31 | Blanco y negro de tele vieja: luminancia, escaneo, viñeta y nieve | render/BlackWhitePass.js |
| `crt.frag.glsl` | 54 | Tubo CRT de pantalla completa: curvatura, barrido, aberración y halación | render/CRTPass.js |
| `firefly.frag.glsl` | 9 | Punto luminoso de luciérnaga | scenes/act2/Fireflies.js |
| `firefly.vert.glsl` | 30 | Vuelo y parpadeo de luciérnagas en GPU | scenes/act2/Fireflies.js |
| `glitch.frag.glsl` | 35 | Glitch: bloques desplazados, separación RGB y ruido | render/GlitchPass.js |
| `glitch.vert.glsl` | 7 | Vertex de pantalla completa para los pases de post-proceso | render/AmbientOcclusionPass.js, BlackWhitePass.js, ColorGrade.js, CRTPass.js, GlitchPass.js, PaletteDitherPass.js (vértice compartido de pantalla completa) |
| `grade.frag.glsl` | 24 | Etalonaje lift/gamma/gain, saturación y viñeta | render/ColorGrade.js |
| `hologram.frag.glsl` | 27 | Holograma: fresnel, líneas de escaneo y parpadeo | render/HologramMaterial.js |
| `hologram.vert.glsl` | 22 | Holograma: normal y posición en mundo con temblor | render/HologramMaterial.js |
| `minimap.frag.glsl` | 16 | Vista cenital del minimapa dentro de un círculo | render/Minimap.js |
| `minimap.vert.glsl` | 7 | Cuadrado del minimapa en la esquina | render/Minimap.js |
| `palette.frag.glsl` | 39 | Paleta fija de 25 colores con dithering Bayer 4x4 | render/PaletteDitherPass.js |
| `particles.frag.glsl` | 34 | Partícula: disco suave o chispa (blanco, naranja, rojo con la edad) | fx/ParticleSystem.js |
| `particles.vert.glsl` | 70 | Posición de partículas en GPU a partir de atributos | fx/ParticleSystem.js |
| `sky.frag.glsl` | 38 | Cielo en degradado con sol o luna, resplandor y estrellas | render/SkyDome.js |
| `sky.vert.glsl` | 7 | Cúpula de cielo: pasa la dirección de mirada al fragment | render/SkyDome.js |
| `water.frag.glsl` | 59 | Agua del lago: color por profundidad, fresnel, especular y espuma | scenes/act2/Water.js |
| `water.vert.glsl` | 39 | Olas por vértice (suma de senos direccionales) | scenes/act2/Water.js |

Total: 21 shaders, 663 líneas.

Nota: `palette.frag.glsl` es el espejo en GLSL de `src/render/palette.js` (según su comentario).

## 4. Tests

Archivos en `tests/`: 12. Títulos extraídos con grep de `describe`, `it` y `test`.

Salida de `npm test` (copiada tal cual):

```
 Test Files  12 passed (12)
      Tests  130 passed (130)
   Start at  12:16:01
   Duration  693ms (import 41%, transform 36%, worker 12%, tests 11%)
```

Conteo por grep: 130 llamadas `it`/`test` y 33 `describe`. Coincide con los 130 tests del resumen.

**tests/act1.test.js**

- describe: FSM de enemigos
  - it: se acerca cuando el objetivo está lejos
  - it: en rango pasa por windup → attack → recover → approach
  - it: la ventana de daño solo existe dentro del ataque
  - it: un golpe normal causa hitstun y regresa a approach
  - it: un golpe en windup interrumpe el ataque
  - it: knockdown: sale volando, queda en el piso y se levanta
  - it: el tercer golpe seguido del combo lo tumba
  - it: con vida 0 muere: knockback → knockdown → dead (parpadeo) → removed
- describe: Mini jefe: punto débil
  - it: solo una patada durante el windup (agachado) le hace daño
  - it: la pista aparece cada 3 golpes fallidos
  - it: con tres patadas válidas muere
- describe: El Martillo: solo muebles
  - it: puños y patadas no hacen nada y muestran el texto
  - it: los muebles bajan su salud, nunca de 1, y el giro ocurre una sola vez
- describe: Matones
  - it: el mueble los daña más y la patada los tumba
- describe: Carriles y cámara
  - it: stepLane recorta la profundidad al carril y x a los límites
  - it: con la arena bloqueada el jugador solo cabe en una pantalla
  - it: libre y sin limpiar, no pasa de la arena; limpia, puede salir de la sección
  - it: el jugador no puede retroceder más allá de la cámara ni de la sección
  - it: la cámara sigue al jugador dentro de los límites de la sección
- describe: Compañero CPU
  - it: sin enemigos sigue al jugador y no ataca
  - it: va hacia el enemigo vulnerable más cercano y ataca al llegar
- describe: Paleta y dithering
  - it: tiene 25 colores únicos
  - it: un color exacto de la paleta se asigna a sí mismo
  - it: colores intermedios caen en el vecino más cercano
  - it: el umbral de Bayer cubre [-0.5, 0.5) con 16 valores distintos y se repite cada 4 px
  - it: un gris entre dos colores mezcla ambos en un bloque 4x4 (dithering)
  - it: un color plano de la paleta no se ensucia con el dithering

**tests/balance.test.js**

- describe: equilibrio de la pelea (jugador casual)
  - it: el jefe empieza lejos y tarda en atacar
  - it: parámetros de la fase 1 son indulgentes
  - it: un jugador inmóvil sobrevive al menos 30 s aunque todo ataque lo alcance (fase 1)
- describe: corazón de ayuda
  - it: aparece tras el intervalo solo si hay pocos corazones
  - it: no aparece otro si ya hay uno en el suelo
  - it: Health.heal no pasa del máximo
- describe: guía de tiro
  - it: el arco coincide con la trayectoria que simula Body
  - it: se corta en el suelo y en obstáculos
- describe: oclusión de cámara
  - it: un mueble sobre la línea cámara-jugador estorba
  - it: uno a un lado o detrás del jugador no

**tests/body.test.js**

- describe: Body
  - it: cae por gravedad y aterriza en el suelo
  - it: integración balística coincide con la fórmula analítica
  - it: se detiene contra una pared y no la atraviesa
  - it: aterriza sobre una caja
  - it: la fricción frena un cuerpo que se desliza
  - it: ballisticVelocity llega al objetivo

**tests/bossBrain.test.js**

- describe: BossBrain
  - it: permanece en idle hasta despertar y entonces persigue
  - it: es inmune mientras duerme
  - it: cerca del jugador elige barrido, y sigue chase → sweep → recover → chase
  - it: a distancia media elige martillazo o bola de energía según el azar
  - it: el martillazo golpea justo al terminar su telegrafía (>= 1.0 s)
  - it: un mueble aturde y luego vuelve a perseguir
  - it: no se puede encadenar aturdimiento (inmunidad breve)
  - it: cambia a fase 2 con 66 % de vida y a fase 3 con 33 %
  - it: la fase 3 lanza tres bolas de energía
  - it: muere con vida 0 y deja de actualizarse

**tests/collision.test.js**

- describe: Collision
  - it: AABB: detecta traslape y separación
  - it: esfera contra esfera
  - it: esfera contra AABB devuelve normal y profundidad
  - it: esfera dentro de la caja sale por la cara más cercana
  - it: cápsula contra AABB: de pie sobre la caja la normal apunta hacia arriba
  - it: cápsula contra AABB: contacto lateral y sin contacto
  - it: esfera contra cápsula
  - it: rayo contra AABB
  - it: punto más cercano sobre un segmento se limita a sus extremos

**tests/health.test.js**

- describe: Health
  - it: descuenta daño y reporta muerte
  - it: los i-frames bloquean el daño hasta que se agotan
  - it: la invulnerabilidad extra (voltereta) también bloquea
- describe: Reglas de muebles
  - it: solo un mueble lanzado hace daño al jefe
  - it: más masa causa más daño y el factor lo reduce
  - it: solo se agarra un mueble quieto y sin enfriamiento

**tests/inputFallback.test.js**

- describe: DragLook (cámara sin pointer lock)
  - it: el botón derecho gira de inmediato
  - it: el botón izquierdo solo gira tras superar el umbral
  - it: sin botón pulsado no gira
- describe: keyLook
  - it: Q/R y las flechas giran la cámara en sentidos opuestos
  - it: teclas opuestas se cancelan y sin teclas no hay giro

**tests/music.test.js**

- describe: notas
  - it: A4 vale 440 Hz y una octava arriba el doble
  - it: entiende sostenidos y bemoles; lo demás es silencio
- describe: pistas
  - it: todos los canales de todas las pistas tienen compases de 16 pasos
  - it: las notas ligadas alargan la anterior y el silencio la corta

**tests/progress.test.js**

- describe: Progress: pasos de la misión
  - it: empieza en el paso 0 y avanza al salir de la casa
  - it: hablar con un amigo en el paso 0 también inicia la búsqueda de ayuda
  - it: se necesitan 3 pláticas distintas para pasar al paso 2
  - it: Jimmy solo da la tele en el paso 2
  - it: no se recogen partes antes del paso 3
- describe: Progress: Fantasmín y las partes
  - it: Fantasmín suelta el adaptador al platicar con él desde el paso 3
  - it: platicar con Fantasmín antes del paso 3 no suelta nada
  - it: el adaptador solo se suelta una vez
  - it: una parte no cuenta dos veces
  - it: con las 4 partes pasa al paso 4
- describe: Progress: armado y final
  - it: solo se arma con las 4 partes
  - it: quitar la pausa solo vale en el paso 5 y una vez
  - it: publica los eventos en orden y los vacía al consumirlos
  - it: el texto del objetivo cuenta pláticas y partes
- describe: Objective: elección del objetivo de la flecha
  - it: al pedir ayuda apunta al amigo pendiente más cercano
  - it: en el paso 2 apunta a Jimmy
  - it: en el paso 3 apunta a la parte más cercana y a Fantasmín mientras no suelte el adaptador
  - it: con todas las partes apunta a la tele
- describe: Diálogos según la misión
  - it: la primera plática y las siguientes usan líneas distintas
  - it: Musculoso menciona a Jimmy y Skips al cobertizo
  - it: Fantasmín cambia de líneas cuando va a soltar el adaptador
  - it: Jimmy tiene líneas distintas antes, durante y después del regalo

**tests/pushAndFollow.test.js**

- describe: Empuje de la caja
  - it: se empuja en la dirección opuesta a la normal solo si el jugador camina hacia ella
  - it: elige el eje dominante cuando el contacto es diagonal
  - it: no se empuja si el jugador está parado encima
  - it: la caja avanza la distancia pedida sobre un eje
  - it: se detiene pegada a un obstáculo en su camino
  - it: un obstáculo que no está en su carril no la detiene
  - it: respeta los límites de la zona
  - it: la cápsula del jugador pegada a la caja se detecta con holgura y da la normal correcta
- describe: Compañero que sigue al jugador
  - it: no se mueve si ya está cerca y camina hacia el jugador si está lejos
  - it: se teletransporta si está muy lejos o atascado
  - it: detecta que está atascado solo si lleva rato lejos sin avanzar
- describe: Colisiones del lago
  - it: todas las cajas quedan dentro de la elipse del agua
  - it: el hueco del muelle queda libre hasta su punta y la tapa cierra el resto
  - it: el agua queda cubierta: cualquier punto del lago está dentro de una caja

**tests/timeOfDay.test.js**

- describe: Hora del día ligada al progreso
  - it: antes de conseguir partes sigue la tarde y al armar es de noche
  - it: cada parte acerca la noche
  - it: el sol baja de la tarde al atardecer
  - it: de noche hay estrellas, el cielo es oscuro y azul, y sigue habiendo luz suficiente
  - it: la dirección del sol es unitaria y se recorta la hora fuera de 0..1
  - it: la interpolación es continua entre fotogramas clave
  - it: la hora se acerca al objetivo sin pasarse
- describe: Secuencia de armado
  - it: las partes vuelan una tras otra y todas aterrizan antes de que encienda la pantalla
  - it: el blanco y negro entra después de encender la pantalla y la cámara termina el zoom
  - it: el suavizado va de 0 a 1
- describe: Máquina de escribir
  - it: muestra más letras con el tiempo y nunca pasa del texto

**tests/visualPolish.test.js**

- describe: Etalonaje de color
  - it: mezcla en los extremos y a la mitad
  - it: recorta k fuera de 0..1 y reutiliza el objeto de salida
- describe: Encuadre de la cámara con el jefe
  - it: no corrige si el jefe queda a la espalda de la cámara
  - it: sube la mirada cuando la cabeza del jefe quedaría cortada
  - it: no corrige de más cuando el jefe está lejos y ya se ve
  - it: la corrección nunca pasa del tope


## 5. Escenas y flujo

Registro en `src/main.js`: `game.register({ menu: MenuScene, act1: Act1Arcade, act2: Act2Park, act3: Act3Living, ending: EndingScene })`; arranque con `game.start('menu')`. Solo en `import.meta.env.DEV` se expone `window.__game`.

Mecanismo (`src/core/Game.js`): `switchScene(name, style = 'fade')` ejecuta `exit()` de la escena actual y `enter(game)` de la nueva. `MAX_DT = 1/20` limita el paso de simulación.

Escenas y fases internas:

| Escena (clave) | Clase / archivo | Fases (`mode`) |
|---|---|---|
| menu | `MenuScene` (`src/scenes/MenuScene.js`) | Menú de título con botones |
| act1 | `Act1Arcade` (`src/scenes/Act1Arcade.js`) | couch, dolly, cut, play, freeze, glitch, blackout, pullback, shout |
| act2 | `Act2Park` (`src/scenes/Act2Park.js`) | play, assembly, ready, unpausing |
| act3 | `Act3Living` (`src/scenes/Act3Living.js`) | intro, fight, victory |
| ending | `EndingScene` (`src/scenes/EndingScene.js`) | créditos (`CreditsRoll`) y botón Fin |

Cadena de transiciones (líneas verificadas con grep de `switchScene`):

- **menu → act1**: botón "Jugar" (`MenuScene.js:69`). En el menú de selección también hay entradas directas a act1, act2 y act3 (`MenuScene.js:80-82`).
- **act1 → act2**: en la fase `shout`, cuando `timer > T.shout`, `switchScene('act2', 'tv')` (`Act1Arcade.js:93`).
- **act1 → menu**: game over (`Act1Arcade.js:34`) y botón "Menú principal" (`Act1Arcade.js:248`).
- **act2 → act3**: en la fase `unpausing`, cuando `unpauseTime > GLITCH_TIME` (1.5 s) (`Act2Park.js:31`, `:162`).
- **act2 → menu**: botón "Menú principal" (`Act2Park.js:361`).
- **act3 → ending**: en `victory`, cuando `victoryTimer > VICTORY_DELAY` (`Act3Living.js:214`).
- **act3 → act3**: botón "Reintentar" (`Act3Living.js:444`). **act3 → menu**: botones "Menú principal" (`Act3Living.js:445`, `:465`).
- **ending → menu**: botón "Fin" tras los créditos (`EndingScene.js:158`).

## 6. Parámetros ajustables

Valores copiados de las exportaciones (compactados).

**`src/data/bossParams.js`**

- `BOSS_PARAMS`: name `EL MARTILLO`; maxHealth 300; phaseThresholds [0.66, 0.33]; phaseSpeed [1, 1.25, 1.55]; chaseSpeed 2.2; firstAttackDelay 2.5; attackInterval 3.6; recoverTime 2.2; stunTime 1.8; stunImmunity 3; sweepRange 5; slamRange 12; ballSpeed 5; attacks: slam {windup 1.1, total 1.9}, energyBall {windup 0.9, total 1.6}, sweep {windup 0.7, total 1.2}; spawn {x -3, z -4.2}.
- `PLAYER_PARAMS`: startX 2; startZ 4.5; hearts 5; hitInvulnerable 1.5; maxDamagePerHit 1; heartSpawnInterval 40; heartSpawnBelow 3; heartPickupRadius 1.1; heartLifetime 30.

**`src/data/props.js`**

- `PROP_TYPES`: chair {mass 1, radius 0.4, height 1.1}; stool {0.7, 0.35, 0.7}; lamp {0.8, 0.25, 1.9}; table {2, 0.7, 0.6}; armchair {3, 0.7, 1.1}.

**`src/data/dialogues.js`**: exporta `NPC_NAMES` (objeto de nombres) y la función `dialogueFor(id, progress)`. No se copian las líneas de texto.

**`src/data/musicTracks.js`**: exporta `TRACKS = { menu, arcade, park, boss }`. Las melodías son patrones de texto y no se copian.

**`src/scenes/act1/params.js`**

- `HERO`: speed 5.2; partnerSpeed 4.4; jumpSpeed 9.5; gravity 28; health 10; lives 3; hurtTime 0.35; downTime 0.9; grace 1.2; halfW 0.45; halfD 0.4; height 2; carrySpeed 0.75.
- `ATTACKS`: punch {damage 1, reach 1.3, start 0.06, end 0.2, total 0.3, low false}; kick {damage 2, reach 1.7, start 0.12, end 0.3, total 0.48, low true}.
- `PROP`: damage 3; throwSpeed 14; flightTime 0.85; respawn 5; grabReach 1.6.
- `HINT_AFTER` = 3; `MARTILLO_HITS` = 4.
- `ENEMIES`:
  - thug: health 3, speed 2.3, attackRange 1.3, laneTol 0.35, windup 0.5, attackTime 0.3, hitStart 0.08, hitEnd 0.22, recover 0.6, cooldown 0.9, hitstun 0.35, comboLimit 3, knockback 0.35, knockSpeed 5, knockdown 0.8, deathTime 0.9, damage 1, attackReach 1.3, height 1.8, halfW 0.4, halfD 0.4, score 200.
  - miniBoss: health 3, speed 1.5, attackRange 2.1, laneTol 0.5, windup 1.4, attackTime 0.45, hitStart 0.1, hitEnd 0.35, recover 0.9, cooldown 0.9, hitstun 0.2, comboLimit 99, knockback 0.4, knockSpeed 3, knockdown 1.4, deathTime 1.4, damage 2, attackReach 2.3, height 2.6, halfW 0.9, halfD 0.6, score 1000.
  - martillo: health 999, speed 1.7, attackRange 2.6, laneTol 0.5, windup 1.0, attackTime 0.4, hitStart 0.12, hitEnd 0.32, recover 1.1, cooldown 0.8, hitstun 0, comboLimit 999, knockback 0.4, knockSpeed 2.5, knockdown 2.2, deathTime 1, damage 3, attackReach 2.7, height 3, halfW 0.8, halfD 0.6, score 0.

## 7. Pipeline de render

Fuente: `src/render/Renderer.js` (`class Renderer`), con `EffectComposer` y render target con `DepthTexture`.

Configuración del `WebGLRenderer`: `powerPreference: 'high-performance'`; shadowMap activado con `PCFShadowMap`; `toneMapping = ACESFilmicToneMapping`.

Orden de pases (comentario en `Renderer.js:37`: RenderPass → AO → Bloom → [pases propios] → OutputPass → Etalonaje → FXAA):

1. `RenderPass` (escena y cámara activas).
2. `AmbientOcclusionPass` (`src/render/AmbientOcclusionPass.js`), solo si `look.ao` y calidad alta y cámara perspectiva.
3. `UnrealBloomPass`: strength 0.5, radius 0.45, threshold 0.95.
4. Pases propios insertados antes de `OutputPass` con `renderer.addPass()`:
   - Acto 1: `CRTPass`, `GlitchPass` (`Act1Arcade.js:40-41`). El Acto 1 además usa `RetroPipeline` con `PaletteDitherPass` a 320x180 (`RetroPipeline.js:27`) y `ScreenView`.
   - Acto 2: `BlackWhitePass`, `GlitchPass` (`Act2Park.js:83-84`).
   - Acto 3: `GlitchPass` (`Act3Living.js:76-77`).
5. `OutputPass` (mapeo de tonos y conversión a sRGB de Three.js).
6. `GradePass` (`src/render/ColorGrade.js`, etalonaje por escena).
7. `ShaderPass(FXAAShader)` (antialiasing final en lugar de MSAA). Se desactiva en cámaras ortográficas (`Renderer.js:140`: `fxaa.enabled = camera.isPerspectiveCamera`).

Opciones de calidad (`Renderer.js`):

- Valores: `'high'` (por defecto) o `'low'`.
- Fuente de la elección: parámetro `?quality=` en la URL, o `localStorage` con la clave `nvm.quality`. La tecla **F9** alterna entre ambas; `setQuality(q)` guarda la elección en `localStorage`.
- `'high'`: AO activo en cámaras perspectiva; pixel ratio hasta `min(devicePixelRatio, 1.5)`; mapas de sombra a tamaño completo.
- `'low'`: pixel ratio 1; mapas de sombra al 50% (`LOW_SHADOW_SCALE = 0.5`, `Renderer.js:13`); AO desactivado.

Bucle (`src/core/Game.js`): `requestAnimationFrame` → `dt` limitado a `MAX_DT = 1/20` → `input.update(dt)` → `scene.update(dt)` → `renderer.render(scene.threeScene, scene.camera, dt)`.

## 8. Mapa de los 12 elementos de la rúbrica a archivos

Evidencia obtenida con grep de APIs de Three.js, palabras clave y lectura de cabeceras.

| Elemento | Archivos que lo implementan | Evidencia |
|---|---|---|
| Modelado | `entities/CharacterModels.js`, `entities/NpcModels.js`, `entities/PropModels.js`, `entities/Room.js`, `scenes/act1/ArcadeModels.js`, `scenes/act2/Hut.js`, `scenes/act2/House.js`, `scenes/act2/Buildings.js`, `entities/HeartPickup.js` (extruido), `scenes/act2/Grass.js` | Primitivas: `BoxGeometry`, `CylinderGeometry`, `SphereGeometry`, `ConeGeometry`, `ExtrudeGeometry`, `PlaneGeometry` |
| Transformaciones geométricas | `scenes/act2/Assembly.js` (posición, giro Euler y escala de cada parte), `entities/CharacterAnimator.js`, `scenes/act1/ArcadePoses.js`, `render/Outline.js` (copia escalada), `fx/CameraPath.js` | `.position.set`, `.rotation.*`, `.scale.set`, `lookAt` |
| Iluminación | `scenes/act2/DayCycle.js` (DirectionalLight sol, HemisphereLight, Fog), `scenes/act3/Act3Lights.js` (ambiente, luna, relleno), `entities/TvPart.js` (PartLights), `boss/EnergyBall.js`, `boss/MartilloBoss.js` (chestLight), `scenes/act2/LampPosts.js`, `scenes/MenuScene.js` (PointLight 0x78b8ff y HemisphereLight) | `AmbientLight`, `DirectionalLight`, `HemisphereLight`, `PointLight` |
| Texturizado | `scenes/act2/Landmarks.js` (`crateTexture`, textura de tablones en canvas), `boss/BossFace.js` (canvas 2D), `scenes/act2/Buildings.js` (letrero en canvas), `render/ToonMaterials.js` (`gradientMap` de 3 tonos, `NearestFilter`), `scenes/act1/ArcadeHud.js` (canvas 320x180), `scenes/act2/PausedScreen.js`, `scenes/menu/TvScreen.js`, `scenes/act1/LivingRoomStage.js` | `CanvasTexture`, `map`, `gradientMap`, `NearestFilter` |
| Cámaras y proyecciones | `entities/FollowCamera.js` (perspectiva de seguimiento), `fx/CameraPath.js` (keyframes de cinemáticas), `scenes/act1/ArcadeWorld.js` (ortográfica inclinada 30 grados), `scenes/act1/ScreenView.js` y `ArcadeHud.js` (ortográfica de pantalla), `render/Minimap.js` (ortográfica cenital), `scenes/MenuScene.js` (PerspectiveCamera, FOV 48), `entities/bossFraming.js` (encuadre con el jefe), `fx/CameraShake.js` (trauma) | `PerspectiveCamera`, `OrthographicCamera`, `FogExp2`, `Fog` |
| Animación | `scenes/act2/assemblyTimeline.js` y `Assembly.js` (línea de tiempo del armado), `entities/CharacterAnimator.js` (suavizado exponencial), `scenes/act1/ArcadePoses.js` (poses procedurales por cuadro), `fx/Easing.js`, `scenes/act2/Wind.js` y `shaders/water.vert.glsl` (animación en GPU), `ui/Transition.js` | `lerp`, funciones `ease`, `onBeforeCompile`, uniforms `uTime` |
| Interacción | `core/Input.js` (teclado, ratón con pointer lock, gamepad; `KEY_ACTIONS`, `PAD_ACTIONS`), `core/inputFallback.js` (cámara de respaldo), `entities/CarryController.js` y `ThrowableProp.js` (agarrar y lanzar), `scenes/act1/ArcadeProps.js`, `ui/Dialogue.js`, `ui/PauseMenu.js` (botones) | `addEventListener('keydown')`, `pointerlockchange`, `navigator.getGamepads` |
| Renderizado en tiempo real | `core/Game.js` (bucle `requestAnimationFrame`, `MAX_DT`), `render/Renderer.js` (`EffectComposer`, pases, calidad), `render/RetroPipeline.js` | `WebGLRenderer`, `EffectComposer`, `requestAnimationFrame` |
| Sombras | `render/Renderer.js` (`shadowMap`, `PCFShadowMap`, `applyShadowQuality` con escala en calidad baja), `scenes/act2/DayCycle.js` (sol, mapa 2048, bias -0.0004), `scenes/act3/Act3Lights.js` (luna, mapa 1024), `boss/MartilloBoss.js` (chestLight, mapa 512), `scenes/act2/Terrain.js` (`castShadow`) | `castShadow = true`, `shadow.mapSize`, `shadow.camera`, `shadow.bias` |
| Partículas | `fx/ParticleSystem.js` con `shaders/particles.vert.glsl` y `particles.frag.glsl` (GPU), `scenes/act1/ArcadeFx.js` (chispas), `boss/ImpactDecals.js`, `boss/Shockwave.js`, `scenes/act2/Fireflies.js` (Points con `firefly.vert/frag`), `scenes/act3/BossAttacks.js` | `Points`, `InstancedMesh`, `BufferGeometry`, blending aditivo |
| Colisiones | `physics/Collision.js` (AABB, esfera, cápsula, rayo), `physics/Body.js` (cápsula con gravedad y suelo), `physics/Trajectory.js` (balística), `entities/Room.js` y `scenes/act2/Builder.js` (AABB de muebles y paredes), `entities/PushRules.js` y `scenes/act2/PushCrate.js` (empuje), `scenes/act2/lakeShape.js` (AABB del lago), `scenes/act1/hitboxes.js` y `combatRules.js` (golpes), `entities/PropRules.js` | `createAABB`, `Body.step`, `collide` |
| Navegación | `entities/Companion.js` (steering con evasión de cajas; `steer()`) y `entities/FollowRules.js` (seguir y teletransportar), `scenes/act1/lanes.js` y `sections.js` (carriles y límites de sección), `scenes/act2/MapMarkers.js` y `render/Minimap.js` (minimapa), `ui/ObjectiveHUD.js` y `core/Objective.js` (flecha hacia el objetivo) | No se encontró NavMesh, A* ni búsqueda de rutas (grep: `NavMesh`, `pathfind`, `astar`, `waypoint`) |
