# 16. Anexos

## Anexo A. Manual de usuario

### A.1 Requisitos

- Un equipo de escritorio con un navegador moderno que soporte WebGL 2.0 [2].
- Teclado y ratón. Un mando compatible con la Gamepad API es opcional.
- Altavoces o audífonos para la música y los efectos, que se sintetizan en el navegador.
- Para ejecutar el proyecto desde el código fuente: Node.js 20 o superior, de acuerdo con el archivo README del proyecto. El desarrollo se hizo con Node.js v26.3.0.

### A.2 Instalación y ejecución

1. Instalar Node.js y, si el proyecto se descarga con Git, Git y Git LFS.
2. Abrir una terminal en la carpeta del proyecto e instalar las dependencias con `npm install`.
3. Iniciar el servidor de desarrollo con `npm run dev`. El servidor escucha en `http://localhost:5173`.
4. Abrir esa dirección en el navegador y pulsar **Jugar**.

También se puede generar la versión de producción con `npm run build`, que escribe el resultado en la carpeta `dist/`, y probarla con `npm run preview`.

### A.3 Controles

La siguiente tabla resume los controles.

Tabla: Controles del juego.

| Acción | Teclado y ratón | Mando |
|---|---|---|
| Moverse | W A S D | Stick izquierdo |
| Cámara (Actos 2 y 3) | Ratón. El primer clic captura el ratón y no golpea | Stick derecho |
| Cámara sin captura del ratón | Arrastrar con el botón derecho, o Q y R, o las flechas | — |
| Saltar | Espacio | A |
| Rodar (invulnerable un instante) | Shift | B |
| Golpear | Clic izquierdo (Acto 1 también J) | X |
| Patada (Acto 1) | K | B |
| Agarrar o soltar un mueble | E | Y |
| Lanzar el mueble que se carga | Clic izquierdo | X |
| Hablar o interactuar (Acto 2) | E | Y |
| Pausa | Esc | Start |
| Silenciar o activar el sonido | M | — |
| Calidad gráfica alta o baja | F9 | — |

### A.4 Cómo se juega

**Acto 1.** Se avanza por tres secciones de desplazamiento lateral. La pantalla se bloquea en cada arena hasta vencer a todos los enemigos. A los matones se les golpea y patea; el monstruo rosa solo cae con una patada baja en el instante en que se agacha; El Martillo no recibe daño de los golpes, solo de los muebles lanzados.

**Acto 2.** Se explora el parque. La flecha del panel de objetivo indica el siguiente destino y su distancia, y el minimapa circular muestra los alrededores. Se debe pedir ayuda a tres personajes, ir con Jimmy a la tienda de electrónica, conseguir las cuatro partes de la tele, armarla en la sala y quitar la pausa.

**Acto 3.** Se pelea contra El Martillo. Los puños no le hacen nada: hay que agarrar muebles con E y lanzarlos con el clic, apuntando con la cámara, mientras se esquivan los ataques. El martillazo se anuncia con un círculo rojo en el piso; la onda se evita saltando o rodando. Un corazón de ayuda aparece cuando quedan pocos.

### A.5 Calidad gráfica

El juego arranca en calidad alta. Si el equipo no mantiene una tasa fluida, pulsar F9 cambia a calidad baja, que desactiva la oclusión ambiental y reduce la resolución y las sombras. También se puede forzar con `?quality=low` al final de la dirección. La elección se recuerda entre sesiones.

## Anexo B. Manual técnico

### B.1 Estructura del repositorio

```
src/
├── main.js        punto de entrada: registra las escenas
├── core/          Game, Input, Audio, Music, Progress, TimeOfDay
├── data/          parámetros del jefe, diálogos, melodías, muebles
├── physics/       Collision, Body, Trajectory
├── entities/      Player, Companion, NPC, muebles, cámara, modelos
├── boss/          BossBrain (FSM), MartilloBoss, ataques y efectos
├── fx/            ParticleSystem, CameraShake, CameraPath, Easing
├── render/        Renderer, pases de post-proceso, materiales
│   └── shaders/   21 archivos GLSL
├── scenes/        Menú, Act1Arcade, Act2Park, Act3Living, Ending
│   └── act1/ act2/ act3/ ending/ menu/
└── ui/            HUD, Dialogue, PauseMenu, Transition, estilos
tests/             12 archivos de prueba (Vitest)
docs/              diseño y documento técnico
public/            carpetas de recursos (vacías: todo se genera por código)
```

### B.2 Comandos

Los comandos disponibles se resumen en la siguiente tabla.

Tabla: Comandos del proyecto.

| Comando | Efecto |
|---|---|
| `npm install` | Instala las dependencias (Three.js, Vite, Vitest) |
| `npm run dev` | Servidor de desarrollo en el puerto 5173, con recarga en caliente |
| `npm run build` | Genera la versión de producción en `dist/` |
| `npm run preview` | Sirve localmente la versión de producción |
| `npm test` | Ejecuta las 130 pruebas con Vitest |

En modo de desarrollo, el objeto del juego se expone como `window.__game` para depurar desde la consola del navegador; en producción no existe.

### B.3 Tareas habituales

- **Ajustar la dificultad.** Los parámetros están en `src/data/bossParams.js` (Acto 3) y en `src/scenes/act1/params.js` (Acto 1). Después de cambiarlos, se ejecuta `npm test`, porque las pruebas de equilibrio fijan varios de ellos.
- **Agregar una escena.** Crear una clase con `enter(game)`, `update(dt)` y `exit()`, que exponga `threeScene` y `camera`, y registrarla en `src/main.js`.
- **Agregar un shader.** Escribir el archivo `.glsl` en `src/render/shaders/`, importarlo con `?raw` y usarlo en un `ShaderMaterial` o, para un pase de pantalla completa, en una subclase de `ShaderPass` con `renderer.addPass()`.
- **Agregar un mueble lanzable.** Añadir su tipo con masa, radio y altura en `src/data/props.js` y su modelo en `PropModels.js`.
- **Cambiar el ambiente de color de una escena.** Publicar un `look.grade` en `threeScene.userData.look` con uno de los ajustes de `ColorGrade.js`.

## Anexo C. Créditos y atribución

*Nadie Vence al Martillo* es un proyecto de fans, académico y sin fines de lucro, realizado como proyecto final de la asignatura Graficación por Computadora de la Escuela Superior de Cómputo del Instituto Politécnico Nacional, en el semestre agosto–diciembre 2026.

**Obra original.** El juego está basado en el episodio "Ira Contra el Televisor" de la serie *Un Show Más* (*Regular Show*), creada por J. G. Quintel y producida por Cartoon Network. Los personajes, la historia y el universo pertenecen a sus propietarios. Este proyecto no pretende reemplazar a la obra ni obtener beneficio de ella.

**Recursos propios.** Los modelos de los personajes, los muebles y los escenarios se construyeron con primitivas geométricas en código. Las texturas se dibujan por código. Los efectos de sonido y las melodías (menú, arcade, parque y jefe) son síntesis original con Web Audio. No se usan modelos, imágenes, sonidos ni música extraídos de la serie.

**Software utilizado.** Three.js (0.187.0), Vite (8.4.0) y Vitest (5.1.2), con sus licencias de código abierto. La programación y la redacción base se realizaron con la asistencia de Claude Code, de Anthropic, como se declara en la sección "Uso de Herramientas de IA".

**Obras referidas en el estado del arte.** *Regular Show: Mordecai and Rigby in 8-Bit Land* y *Double Dragon* se mencionan solo como referencias de comparación; pertenecen a sus respectivos titulares.

**Autor del proyecto.** Ramón Alexis Díaz Villegas, grupo 6CV3.
