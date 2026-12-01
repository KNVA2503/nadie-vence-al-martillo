# Nadie Vence al Martillo — Documento de diseño base

Videojuego 3D fan-made basado en el episodio *Ira Contra el Televisor* (Un Show Más, T2E8).
Proyecto final de Graficación por Computadora, Ago–Dic 2026.

> Proyecto académico sin fines de lucro. Todos los modelos, texturas y sonidos son propios
> o de bibliotecas con licencia declarada. No se usan recursos extraídos de la serie.

---

## 1. Concepto

Mordecai y Rigby llevan 20 horas jugando *Nadie Vence al Martillo*. Llegan al jefe final,
descubren que solo recibe daño cuando le pegan con muebles, y justo entonces la tele se
descompone. Para terminar la partida tienen que conseguir otra tele, repararla con partes
viejas y, al quitar la pausa, El Martillo sale de la pantalla convertido en un gigante
eléctrico. Hay que vencerlo a muebletazos antes de que destruya la casa.

**Género:** acción y aventura en tercera persona, con un acto de *beat 'em up* retro.
**Plataforma:** navegador web (escritorio), WebGL 2 con **Three.js**.
**Estilo visual:** caricatura (*cel shading*), contornos negros, colores planos como la serie.
**Público:** jóvenes y jugadores casuales que conocen la serie.
**Duración objetivo:** 15–20 minutos.

## 2. Estructura en tres actos

Cada acto muestra una técnica distinta de graficación; esa es la idea central del proyecto.

| Acto | Nivel | Jugabilidad | Técnicas que lo distinguen |
|---|---|---|---|
| 1. El nivel final | `Act1Arcade` | Beat 'em up de desplazamiento lateral dentro del juego de la tele. Pelea contra los Triple Maliantes y luego El Martillo (versión 8 bits). Se descubre que solo le hacen daño los muebles. A 1 golpe de ganar, la imagen falla. | Cámara **ortográfica**, post-proceso de **pixelado + paleta limitada + líneas CRT**, sprites/meshes planos, *glitch* de pantalla |
| 2. Arreglar la tele | `Act2Park` | Exploración del parque y la casa al atardecer. Pedir ayuda (Skips, Papaleta, Musculoso, Fantasmín, Benson: todos dicen que no). Ir con Jimmy a la tienda de electrónica: tele a blanco y negro. Recolectar 4 partes viejas y armarla. | Cámara en **perspectiva** con *spring arm*, **ciclo de iluminación** (sol direccional que baja), **sombras** dinámicas, objetos recolectables con material emisivo + luz puntual, **colisiones** y triggers, post-proceso **blanco y negro** al encender la tele vieja |
| 3. Nadie vence al Martillo | `Act3Living` | Toda la ciudad se apaga. El Martillo real sale de la tele. Pelea de jefe en la sala: agarrar muebles, lanzarlos, esquivar martillazos y bolas de energía. Los amigos se unen en la fase 2. Final: Benson confundido viendo el desastre. | Escena casi a oscuras iluminada por el propio jefe (**luces dinámicas**), **shader holográfico** propio en GLSL (fresnel + emisivo + desplazamiento), **sistema de partículas** propio en GPU (chispas, ondas de choque, explosión final), **física** balística de los muebles, *camera shake*, **bloom**, cinemática con cámara por *keyframes* |

### 2.1 Partes de la tele (Acto 2)

| Parte | Dónde está | Pista |
|---|---|---|
| Antena de conejo | Techo de la casa (subir por la escalera) | Brilla contra el cielo |
| Bulbo (tubo de vacío) | Cobertizo de Skips | Skips menciona que "guarda de todo" |
| Adaptador de cable | Remolque de Musculoso y Fantasmín | Fantasmín lo deja caer |
| Perilla de canales | Cerca del lago | Hay que empujar una caja para alcanzarla |

### 2.2 Flujo del Acto 1: "Nadie Vence al Martillo" (el juego dentro de la tele)

**Encuadre:** el acto empieza en la sala de noche: Mordecai y Rigby en el sillón con los
controles, el HUD dice "Tiempo jugado: 19:59:47". La imagen del juego se dibuja en la pantalla
de la tele con un **render target** (el juego se renderiza a una textura de baja resolución que
se pega al mesh de la tele). La cámara hace *zoom* hasta la pantalla y el juego pasa a pantalla
completa.

**Estilo:** *beat 'em up* 2.5D: meshes 3D simples vistos con **cámara ortográfica** inclinada,
renderizados a **320 × 180** y escalados sin filtrado (*nearest*), con un pase propio que
cuantiza a una **paleta de 8 bits** (tipo NES) con *dithering* ordenado y otro de **CRT**
(curvatura, líneas de barrido, aberración cromática leve). Fondo con capas en **parallax**.

| Sección | Escenario | Enemigos | Truco |
|---|---|---|---|
| 1 | Calle de noche | Los Triple Maliantes (3 matones) | Combate básico: golpe, patada, salto |
| 2 | Callejón | Monstruo Rosa Gigante (mini jefe) | Solo cae con una patada baja en el momento en que se agacha |
| 3 | Azotea | El Martillo (versión videojuego: piel azul, *mullet* negro, ojos rojos, playera café, pantalón verde) | Los golpes no le hacen nada; hay sillas, mesas y botes en la azotea: agarrar y lanzar |

- El jugador controla a un karateka (avatar de Mordecai); el avatar de Rigby es un compañero
  controlado por la CPU.
- Movimiento en **carriles** (A/D horizontal, W/S profundidad), J o clic golpe, K patada,
  Espacio salto, E agarrar/lanzar.
- Contador de vidas y "CONTINUE?" retro; puntaje.
- **El giro:** cuando a El Martillo le queda un solo golpe, la imagen se congela, sale *glitch*,
  la tele echa chispas (partículas) y se apaga. La cámara se aleja de la pantalla a la sala:
  Mordecai y Rigby gritan → transición al Acto 2.

### 2.3 Flujo del Acto 2

Mapa del parque (~120 × 120 m, límites con cerca y árboles): la **casa** al centro, el
**cobertizo** de Skips, el **remolque** de Musculoso y Fantasmín, el **lago** con muelle, la
**fuente**, y del otro lado de la calle la **tienda de electrónica** de Jimmy. Árboles y
arbustos con `InstancedMesh` (cientos de copias en una sola llamada de dibujo).

| Paso | Objetivo en pantalla | Qué pasa |
|---|---|---|
| 0 | "La tele se descompuso. Pide ayuda." | Empieza en la sala: la tele echa humo (partículas). Rigby sigue al jugador. |
| 1 | "Pide ayuda (0/3)" | Skips (cobertizo), Papaleta (fuente), Musculoso y Fantasmín (remolque) y Benson (frente a la casa) dicen que no, cada uno con su chiste. Con 3 pláticas se avanza; Musculoso menciona a su amigo Jimmy. |
| 2 | "Ve a la tienda de electrónica" | Jimmy no les puede dar una tele a color; les da una vieja en blanco y negro. El cable no conecta: hay que arreglarla. |
| 3 | "Consigue las partes (0/4)" | Las 4 partes de la tabla 2.1. Cada una brilla (emisivo + luz puntual) y gira. Fantasmín suelta el adaptador después de hablar con él. |
| 4 | "Arma la tele en la sala" | Al interactuar con el mueble de la tele, las partes vuelan a su lugar (interpolación de transformaciones), la tele enciende en **blanco y negro** con efecto CRT y aparece el juego en pausa. |
| 5 | "Quita la pausa" | *Glitch* de pantalla → transición al Acto 3. |

**Hora del día ligada al progreso:** el sol (`DirectionalLight`) baja y cambia de color de tarde
a atardecer a anochecer conforme se consiguen partes; el cielo es un shader de gradiente que usa
la misma variable. Al armar la tele ya es de noche, que conecta con el apagón del Acto 3.

**Guía al jugador:** flecha de objetivo en el HUD con distancia, y un minimapa circular
(segunda cámara ortográfica cenital renderizada en una esquina, con *scissor test*).

## 3. Personajes

| Personaje | Rol en el juego | Representación |
|---|---|---|
| Mordecai | Personaje jugable | Modelo estilizado low-poly con rig de Mixamo |
| Rigby | Compañero que sigue al jugador (IA por *steering* con evasión de obstáculos); en el Acto 3 lanza muebles | Igual |
| Skips, Papaleta, Musculoso, Fantasmín, Benson | NPC con diálogo (Acto 2); Skips, Papaleta, Musculoso y Fantasmín ayudan en el Acto 3 | Modelos simples, animación idle |
| Jimmy | NPC de la tienda; entrega la tele vieja | Modelo simple |
| El Martillo (videojuego) | Jefe del Acto 1 | Piel azul, *mullet* negro, ojos rojos, playera café, pantalón verde |
| El Martillo (real) | Jefe del Acto 3 | Gigante azul eléctrico: la tele es su cara, los cables son sus huesos, la consola es su estómago. Única frase: "Nadie vence al Martillo." |

### 3.1 El Martillo real: comportamiento

Máquina de estados finita (`src/boss/MartilloBoss.js`):

```
Idle → Perseguir → { Martillazo | BolaDeEnergia | Barrido } → Recuperación → Perseguir
                                    ↓ (recibe mueble)
                                 Aturdido → Perseguir
Vida ≤ 66 %  → Fase 2: entran los amigos, ataques más rápidos
Vida ≤ 33 %  → Fase 3: la casa parpadea, bolas de energía triples
Vida = 0     → Muerte (explosión de partículas, regresa la luz) → cinemática final
```

- **Martillazo:** telegrafiado con un círculo rojo en el piso 0.8 s antes; onda expansiva (partículas) y *camera shake*.
- **Bola de energía:** proyectil que persigue un poco al jugador; se esquiva rodando.
- **Barrido:** ataque en arco cuando el jugador está cerca.
- **Punto débil:** solo recibe daño de un `ThrowableProp` lanzado. Los golpes normales no le hacen nada y muestran el texto "¡No le hace nada!".


## 4. Controles

| Acción | Teclado/ratón | Control (Gamepad API) |
|---|---|---|
| Moverse / cámara | WASD / ratón (*pointer lock*) | Stick izq. / der. |
| Saltar | Espacio | A |
| Golpe | Clic izq. | X |
| Agarrar / lanzar mueble | E / clic izq. | Y / X |
| Rodar | Shift | B |
| Interactuar / hablar | E | Y |
| Pausa | Esc | Start |

El módulo `Input` traduce teclado, ratón y control a **acciones** (`move`, `jump`, `attack`,
`grab`, `roll`, `interact`, `pause`); el resto del juego solo lee acciones.

## 5. Arquitectura técnica

**Tecnologías:** JavaScript (ES modules), **Three.js** (WebGL 2), **Vite** (servidor de
desarrollo y empaquetado), **GLSL** para shaders propios, **Vitest** para pruebas unitarias,
Web Audio API para sonido. Sin motor de física externo: las colisiones y la física son propias
(se explican en el documento técnico).

```
src/
├── main.js            punto de entrada
├── core/              Game (bucle y cambio de escenas), Input, Assets (GLTFLoader), Audio, Progress
├── render/            Renderer (EffectComposer), ToonMaterials, Outline
│   └── shaders/       toon, hologram, crt, pixelate, blackwhite, glitch (.glsl)
├── physics/           Collision (AABB, esferas, cápsulas, rayos), Body (gravedad, balística)
├── entities/          Player, CarryController, ThrowableProp, Health, NPC, Companion
├── boss/              MartilloBoss (FSM), EnergyBall, Shockwave
├── fx/                ParticleSystem (GPU, THREE.Points + ShaderMaterial), CameraShake
├── scenes/            MenuScene, Act1Arcade, Act2Park, Act3Living, EndingScene
├── ui/                HUD, Dialogue, PauseMenu (capa HTML/CSS sobre el canvas)
└── data/              diálogos, partes de la tele, parámetros del jefe
public/
├── models/            .glb (Blender / Tripo AI, animaciones de Mixamo)
├── textures/
└── audio/
tests/                 pruebas de colisiones, FSM del jefe, vida, inventario
```

Reglas de código: un módulo por responsabilidad, cada escena implementa
`enter() / update(dt) / exit()`, la lógica pura (colisiones, máquina de estados, vida) no
depende de Three.js para poder probarse con Vitest.

### 5.1 Pipeline gráfico

1. **Escena** con `MeshToonMaterial` + mapa de gradiente de 3 tonos (*cel shading*).
2. **Contornos** por casco invertido (*inverted hull*): copia del mesh escalada sobre la normal y
   renderizada por la cara trasera en negro.
3. **Sombras** con `DirectionalLight` / `SpotLight` y *shadow maps* PCF suaves.
4. **Post-proceso** (`EffectComposer`): `RenderPass` → `UnrealBloomPass` (para lo emisivo del
   Martillo) → pase propio según el acto (pixelado + paleta en el Acto 1, blanco y negro en el
   Acto 2, *glitch* en transiciones) → `OutputPass`.
5. **Partículas** en GPU: posición inicial, velocidad y tiempo de vida en atributos; la vertex
   shader calcula la trayectoria, así miles de partículas cuestan una sola llamada de dibujo.

### 5.2 Recursos gráficos

- Al principio todo se construye con **primitivas** (cajas, cápsulas, esferas) para tener el
  juego jugable desde el día 1.
- Después se reemplazan por modelos `.glb` hechos en **Blender** o generados con **Tripo AI**,
  con animaciones de **Mixamo** (`AnimationMixer`). El código no cambia: cada entidad pide su
  modelo a `Assets` y si no existe usa la versión de primitivas.

## 6. Cobertura de la rúbrica

Elementos mínimos (se piden 3; el proyecto cubre los 12):

| Elemento | Dónde se ve |
|---|---|
| Modelado 2D/3D | Personajes, sala, parque, muebles, tele (primitivas → Blender/Tripo) |
| Transformaciones geométricas | Jerarquía de objetos, lanzamiento de muebles, ensamblado de la tele, el Martillo creciendo al salir |
| Iluminación | Atardecer del Acto 2, apagón y luces del jefe en el Acto 3 |
| Texturizado | Mapas de gradiente toon, texturas de la sala, pantalla CRT |
| Cámaras y proyecciones | `OrthographicCamera` (Acto 1) vs `PerspectiveCamera` (Actos 2–3), cinemáticas |
| Animación | Mixamo + `AnimationMixer`, animación procedural del jefe, interpolación de cámara |
| Interacción | Combate, agarrar/lanzar, diálogos, recolección |
| Renderizado en tiempo real | Bucle a 60 FPS con `requestAnimationFrame` |
| Sombras | *Shadow maps* del sol y de las luces del jefe |
| Partículas | Sistema propio en GPU: chispas, ondas, explosión, estática |
| Colisiones | Muebles contra jefe, jugador contra paredes, proyectiles, triggers |
| Navegación | Recorrido del parque; Rigby sigue al jugador evitando obstáculos |

Shaders escritos a mano en GLSL: toon, holograma, CRT, pixelado, blanco y negro, *glitch*.
Esto alimenta la sección de shaders del marco teórico.

## 7. Plan de trabajo

| Semana | Entregable |
|---|---|
| 1 | Proyecto Vite + Three.js, repositorio, Acto 3 jugable con primitivas |
| 2 | Acto 3 completo (fases, amigos, final), menú y HUD |
| 3 | Acto 2: parque, NPC, recolección, tele blanco y negro |
| 4 | Acto 1: arcade ortográfico y post-procesos |
| 5 | Arte final (modelos, animaciones), sonido, pulido |
| 6 | Pruebas (casos de prueba, FPS), documento técnico, video y presentación |

Se empieza por el Acto 3 porque concentra la mecánica principal y la mayor parte de las
técnicas; si el tiempo se acaba, el juego sigue siendo presentable.

## 8. Riesgos

| Riesgo | Mitigación |
|---|---|
| Un solo integrante | Confirmar con la profesora; commits frecuentes y pequeños para evidenciar el progreso |
| Cambio de Unreal a Three.js respecto a la propuesta | Avisar a la profesora; justificarlo en Metodología (tiempo, control sobre shaders) |
| Rendimiento en el navegador | Limitar luces con sombra, instanciar partículas, medir FPS en las pruebas |
| Modelos pesados | Exportar `.glb` comprimidos (Draco) y con pocas texturas |
| Uso de IA (Tripo, asistentes de código) | Declararlo en "Uso de Herramientas de IA" y poder explicar cada módulo |
| Derechos de la serie | Proyecto académico, recursos originales, atribución de la serie en créditos |
