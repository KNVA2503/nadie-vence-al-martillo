# 12. Discusión de resultados

## 12.1 Cumplimiento de los objetivos específicos

La siguiente tabla contrasta cada objetivo del capítulo 4 con la evidencia disponible. El cumplimiento del objetivo de rendimiento queda pendiente de las mediciones del alumno.

Tabla: Cumplimiento de los objetivos específicos.

| Objetivo | Resultado | Evidencia |
|---|---|---|
| 1. Cámaras y proyecciones | Cumplido | Cámara ortográfica inclinada 30° en `ArcadeWorld.js`, cámaras en perspectiva con evasión de paredes en `FollowCamera.js` y cámara cenital ortográfica del minimapa en `Minimap.js` |
| 2. Al menos seis shaders propios | Superado | 21 archivos GLSL con 663 líneas: agua, holograma, cielo, partículas, luciérnagas, paleta, CRT, blanco y negro, glitch, oclusión ambiental y su compuesto, etalonaje, minimapa y promedio de color |
| 3. Partículas en GPU | Cumplido | `ParticleSystem.js` con atributos por partícula y posición calculada en el vertex shader; una sola llamada de dibujo con capacidad de 6 000 |
| 4. Colisiones propias | Cumplido | `Collision.js` (AABB, esfera, cápsula, rayo) y `Body.js`, con 15 pruebas entre ambos archivos de prueba (`collision.test.js` y `body.test.js`) |
| 5. Tres identidades visuales | Cumplido | Capítulo 10: cada acto usa proyección, iluminación y cadena de post-procesamiento distintas, con transiciones entre actos |
| 6. Al menos 60 FPS | Cumplido en la resolución medida: entre 6.6 y 7.3 ms por cuadro en calidad alta con GPU integrada (sección 11.3) | Existe un modo de calidad baja; a resolución Full HD puede requerirse la calidad baja |
| 7. Pruebas automatizadas | Cumplido | 130 pruebas en 12 archivos, todas aprobadas |

## 12.2 Fortalezas

La principal fortaleza es la cobertura. El proyecto implementa los doce elementos de graficación solicitados y cada uno es identificable en un módulo concreto. La separación entre lógica y presentación permitió probar las reglas del juego sin GPU y ajustar el equilibrio con confianza. La configuración por escena del renderizador, mediante los pases propios, el etalonaje y la calidad, hizo posible tres estilos distintos sobre la misma base. El proyecto es autocontenido: no depende de archivos de modelos, texturas ni audio, lo que simplifica su distribución y evita problemas de licencias.

## 12.3 Debilidades

La calidad visual está limitada por la decisión de usar primitivas. Los personajes son legibles y coherentes, pero carecen del detalle de un modelo hecho en una herramienta de modelado, y su animación procedural, aunque suave, no iguala a una animación por esqueleto. La navegación del compañero por *steering* puede atorarse en obstáculos cóncavos y por eso necesita el teletransporte de respaldo. El contorno por casco invertido con escalado por caja envolvente solo es correcto en primitivas centradas, lo que condiciona el modelado.

## 12.4 Limitaciones técnicas

- **Modelos de primitivas.** Sin mallas importadas ni esqueletos, los personajes no pueden tener una expresividad comparable a la de la serie.
- **Física limitada.** La física es propia y solo resuelve cápsulas contra cajas y el suelo plano. No hay colisión entre cuerpos dinámicos ni un solver de restricciones; sirve para este juego, no para uno de física general.
- **Rendimiento en GPU integradas.** El render con oclusión ambiental, bloom, sombras y un parque con cientos de instancias exige una GPU discreta para mantener la tasa objetivo en calidad alta. La calidad baja mitiga el problema, pero su efecto debe medirse.
- **Solo escritorio.** La entrada principal es teclado y ratón; el mando es opcional, y no hay controles táctiles.
- **Sin guardado.** El progreso no se guarda: cada sesión empieza en el menú.
- **Alcance de las pruebas.** Las pruebas automatizadas cubren la lógica pura; la parte visual se validó jugando, no con comparaciones de imágenes.
