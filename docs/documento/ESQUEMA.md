# Esquema del documento técnico final

Fuente de verdad para redactar `docs/documento/capitulos/*.md` y generar el `.docx`.
Requisitos de la rúbrica: ≥ 30 páginas de contenido técnico (sin portada, índices,
bibliografía ni anexos), estructura numerada obligatoria, figuras numeradas y descritas,
≥ 10 referencias IEEE (≥ 5 académicas, ≥ 2 libros, ≥ 3 técnicas recientes), sección
"Uso de Herramientas de IA", declaraciones firmadas.

## Reglas de redacción

1. Español académico de México, impersonal ("se implementó", "el sistema calcula"). Un solo
   estilo en todo el documento: mismo tono, misma profundidad, mismas convenciones. La rúbrica
   marca como alerta los "cambios abruptos de estilo".
2. **No inventar datos.** Todo número sale de `_hechos.md`, del código o de mediciones reales.
   Lo que solo el alumno puede saber va como `[COMPLETAR: ...]` resaltado (fechas reales,
   hardware de prueba, FPS medidos en su equipo, nombre del profesor, firmas).
3. Cada técnica se explica en tres capas: **teoría** (con ecuación cuando aplique, citada),
   **implementación** (módulo y fragmento corto de código o GLSL, ≤ 20 líneas) y
   **resultado** (figura). El alumno debe poder defender cada párrafo.
4. Citas en formato IEEE con corchetes numéricos [1] en orden de aparición.
5. Figuras: `Figura N. Descripción.` debajo de cada una; tablas: `Tabla N. Descripción.` arriba.
   Toda figura se menciona en el texto antes de aparecer.
6. Ecuaciones numeradas (1), (2)… en texto plano/LaTeX sencillo que el generador convierta.
7. Honestidad sobre IA: el código fue generado con Claude Code (modelos Claude Opus, Sonnet y
   Haiku) bajo la dirección del alumno, quien definió el concepto, revisó, probó y decidió.
   No afirmar que el alumno escribió cada línea a mano.

## Portada

- Escuela: Escuela Superior de Cómputo (ESCOM), Instituto Politécnico Nacional
- Programa educativo: `[COMPLETAR]`
- Asignatura: Graficación por Computadora
- Título: *Nadie Vence al Martillo: videojuego 3D en tiempo real con Three.js basado en el episodio "Ira Contra el Televisor"*
- Integrante: Ramón Alexis Díaz Villegas — Grupo 6CV3
- Profesor(a): `[COMPLETAR]`
- Semestre: Agosto–Diciembre 2026
- Fecha: `[COMPLETAR]`

Después de la portada: Declaración de autoría y Declaración sobre uso de IA (texto de las
cláusulas de la rúbrica, con espacio de firma), índice general, índice de figuras, índice de
tablas.

## Capítulos y extensión objetivo (≈ 11 000 palabras + figuras)

| # | Capítulo | Palabras | Contenido clave |
|---|---|---|---|
| 1 | Resumen | ≤ 250 | Problema, objetivo, tecnologías, resultados. 3–5 palabras clave: *graficación en tiempo real, Three.js, shaders GLSL, videojuego, renderizado no fotorrealista* |
| 2 | Introducción | 700 | 2.1 Antecedentes (videojuegos como aplicación de la graficación; WebGL), 2.2 Problemática, 2.3 Motivación (episodio, reto técnico de tres estilos visuales en un juego), 2.4 Alcance (qué sí y qué no: 3 actos, navegador de escritorio, sin multijugador, modelos de primitivas) |
| 3 | Planteamiento del problema | 500 | Situación actual (motores pesados, curva de aprendizaje), necesidad (demostrar los conceptos del curso en código explicable), usuarios objetivo, justificación |
| 4 | Objetivos | 300 | 4.1 General; 4.2 Específicos (6–7, medibles: cámaras ortográfica/perspectiva, ≥ 6 shaders propios, sistema de partículas en GPU, colisiones propias, ≥ 60 FPS objetivo, pruebas automatizadas) |
| 5 | Marco teórico | 2 500 | 5.1 Pipeline gráfico y WebGL 2; 5.2 Transformaciones geométricas y coordenadas homogéneas (matrices modelo-vista-proyección, jerarquías); 5.3 Cámaras y proyecciones (perspectiva vs ortográfica, ecuaciones de las matrices); 5.4 Modelos de iluminación (Lambert, Phong/Blinn-Phong [Phong 1975]) y sombreado toon [Lake 2000]; 5.5 Sombras por *shadow mapping* [Williams 1978] y PCF; 5.6 Texturizado y *render targets*; 5.7 Shaders programables (vertex/fragment); 5.8 Post-procesamiento: bloom, oclusión ambiental en espacio de pantalla [Mittring 2007], FXAA [Lottes 2009], corrección de color, *dithering* ordenado [Bayer 1973], CRT; 5.9 Sistemas de partículas [Reeves 1983]; 5.10 Detección de colisiones (AABB, esferas, cápsulas, rayos) [Ericson 2005]; 5.11 Animación procedural e interpolación (easing); 5.12 Arquitectura de videojuegos: bucle de juego, máquinas de estados [Nystrom 2014] |
| 6 | Estado del arte | 900 | ≥ 3 soluciones comparadas en tabla (características, ventajas, limitaciones, comparación): *Regular Show: Mordecai and Rigby in 8-Bit Land* (2013, juego oficial de la serie); *Double Dragon* (1987, referencia del género beat 'em up que parodia el episodio); motores Unreal Engine 5, Unity y Godot frente a Three.js. Cerrar con la justificación del cambio de Unreal (propuesta original) a Three.js |
| 7 | Metodología de desarrollo | 800 | Planeación, organización (un integrante + asistentes de IA, división por modelo: Opus diseña, Sonnet implementa, Haiku lee/inventaria), metodología iterativa incremental por actos (Acto 3 primero = núcleo), pruebas automatizadas continuas; cronograma ejecutado en tabla con fechas `[COMPLETAR]`; cambio de herramienta documentado |
| 8 | Diseño de la solución | 1 800 | 8.1 Arquitectura general (diagrama de módulos, flujo de escenas); 8.2 Casos de uso (diagrama + tabla de 5–6 casos: jugar acto, combatir, agarrar/lanzar, dialogar, recolectar parte, configurar calidad); 8.3 Diseño de interfaces (menú, HUD de cada acto, diálogos, minimapa); 8.4 Diseño de escenarios (sala, parque con mapa, arcade por secciones); 8.5 Diseño de recursos gráficos (personajes por primitivas, paletas, materiales) |
| 9 | Implementación | 2 600 | 9.1 Herramientas; 9.2 Tecnologías (tabla con versiones); 9.3 Recursos gráficos; 9.4 Módulos implementados (tabla por carpeta con líneas de código); 9.5 Técnicas de graficación aplicadas — una subsección por técnica con fragmento de código: toon + contornos por casco invertido, sombras, cielo por gradiente y ciclo día-noche, agua (olas en vertex + fresnel), viento en instancias, holograma (fresnel + líneas + parpadeo), partículas en GPU (modo suave y chispas), render target 320×180 + paleta con Bayer 4×4 + CRT, pase blanco y negro, glitch, AO propio a media resolución, etalonaje, FXAA, minimapa con *scissor*, InstancedMesh, colisiones y física balística, cámara con evasión de paredes y encuadre del jefe, animación procedural, FSM del jefe, música procedural con Web Audio |
| 10 | Resultados | 800 + figuras | Capturas numeradas de cada acto y técnica (ver lista de figuras), descritas |
| 11 | Pruebas y validación | 900 | Pruebas unitarias (Vitest: número de archivos y pruebas de `_hechos.md`, tabla por módulo), casos de prueba funcionales (tabla: id, descripción, pasos, esperado, obtenido), pruebas de rendimiento (tabla FPS por acto y calidad: `[COMPLETAR]` con mediciones del alumno; se puede citar la medición de tiempo de render en GPU integrada como dato preliminar), errores encontrados y correcciones (reales: juego demasiado difícil → reajuste; clic ignorado sin *pointer lock* → modo alterno; mueble tapaba la cámara → transparencia; palabra reservada `active` en GLSL; FXAA difuminaba el pixel art → desactivado en vistas ortográficas; intro demasiado oscura → iluminación) |
| 12 | Discusión de resultados | 500 | Cumplimiento de cada objetivo específico (tabla), fortalezas, debilidades, limitaciones técnicas (modelos de primitivas, sin física general, rendimiento en GPU integradas, solo escritorio) |
| 13 | Conclusiones | 400 | Logros, aprendizajes, mejoras |
| 14 | Trabajo futuro | 250 | Modelos glTF con Blender/Tripo y Mixamo, versión móvil, guardado de progreso, más actos, accesibilidad |
| — | Uso de Herramientas de IA | 500 | Tabla: herramienta, propósito, qué produjo, qué hizo el alumno (concepto, dirección, revisión, pruebas manuales, decisiones). Claude Code (Opus/Sonnet/Haiku). Declarar que todo el código y la redacción base se generaron con IA bajo dirección del alumno y fueron revisados |
| 15 | Referencias | — | Lista IEEE abajo |
| 16 | Anexos | — | A. Manual de usuario (controles, requisitos, instalación); B. Manual técnico (estructura del repo, comandos); C. Créditos y atribución (fan game académico de *Un Show Más*, creada por J. G. Quintel, Cartoon Network) |

## Figuras (capturas en `docs/documento/figuras/`)

Diagramas: arquitectura de módulos; flujo de escenas; FSM del jefe; FSM de enemigos del arcade;
pipeline de render (pases); casos de uso; mapa del parque (vista cenital); estructura de
secciones del arcade; cronograma.
Capturas: menú; intro del sillón; arcade calle / callejón / azotea; giro de la tele rota;
parque tarde / atardecer / noche; lago (agua); NPC en diálogo; minimapa y flecha; tele armada
en blanco y negro; Acto 3 intro del Martillo; combate con arco de lanzamiento; martillazo con
onda y marcas; fase 3 con apagones; victoria; final con Benson; comparación AO encendido/apagado;
comparación pixel art con y sin paleta/CRT; personajes (Mordecai, Rigby, NPC).

## Referencias (IEEE)

Libros
1. T. Akenine-Möller, E. Haines, N. Hoffman, A. Pesce, M. Iwanicki y S. Hillaire, *Real-Time Rendering*, 4.ª ed. Boca Raton, FL, EE. UU.: CRC Press, 2018.
2. S. Marschner y P. Shirley, *Fundamentals of Computer Graphics*, 4.ª ed. Boca Raton, FL, EE. UU.: CRC Press, 2016.
3. J. F. Hughes, A. van Dam, M. McGuire, D. F. Sklar, J. D. Foley, S. K. Feiner y K. Akeley, *Computer Graphics: Principles and Practice*, 3.ª ed. Upper Saddle River, NJ, EE. UU.: Addison-Wesley, 2013.
4. C. Ericson, *Real-Time Collision Detection*. San Francisco, CA, EE. UU.: Morgan Kaufmann, 2005.
5. R. Nystrom, *Game Programming Patterns*. Genever Benning, 2014.

Académicas
6. B. T. Phong, "Illumination for computer generated pictures," *Commun. ACM*, vol. 18, no. 6, pp. 311–317, 1975.
7. L. Williams, "Casting curved shadows on curved surfaces," *ACM SIGGRAPH Comput. Graph.*, vol. 12, no. 3, pp. 270–274, 1978.
8. W. T. Reeves, "Particle systems—A technique for modeling a class of fuzzy objects," *ACM Trans. Graph.*, vol. 2, no. 2, pp. 91–108, 1983.
9. A. Lake, C. Marshall, M. Harris y M. Blackstein, "Stylized rendering techniques for scalable real-time 3D animation," en *Proc. 1st Int. Symp. Non-Photorealistic Animation and Rendering (NPAR)*, 2000, pp. 13–20.
10. B. E. Bayer, "An optimum method for two-level rendition of continuous-tone pictures," en *Proc. IEEE Int. Conf. Communications*, 1973, pp. 26-11–26-15.
11. M. Mittring, "Finding next gen: CryEngine 2," en *ACM SIGGRAPH 2007 Courses*, 2007, pp. 97–121.
12. J. F. Blinn, "Models of light reflection for computer synthesized pictures," *ACM SIGGRAPH Comput. Graph.*, vol. 11, no. 2, pp. 192–198, 1977.

Técnicas recientes (fecha de consulta `[COMPLETAR]`, 2026)
13. three.js authors, "three.js documentation," 2026. [En línea]. Disponible: https://threejs.org/docs/
14. Khronos Group, "WebGL 2.0 Specification," [En línea]. Disponible: https://registry.khronos.org/webgl/specs/latest/2.0/
15. MDN Web Docs, "Web Audio API," Mozilla, 2026. [En línea]. Disponible: https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API
16. Vite, "Vite documentation," 2026. [En línea]. Disponible: https://vite.dev/guide/
17. T. Lottes, "FXAA," NVIDIA Corporation, White Paper, 2009.
18. Anthropic, "Claude Code documentation," 2026. [En línea]. Disponible: https://docs.anthropic.com/en/docs/claude-code

Cita la serie y los juegos del estado del arte como obras referidas en el texto (créditos),
no como referencias académicas.
