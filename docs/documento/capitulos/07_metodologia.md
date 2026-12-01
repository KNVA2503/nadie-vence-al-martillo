# 7. Metodología de desarrollo

## 7.1 Planeación

La planeación comenzó con un documento de diseño base que fijó el concepto, la estructura en tres actos, la lista de técnicas que debía mostrar cada acto, la arquitectura de módulos, el plan de trabajo por semanas y una tabla de riesgos. El documento asignó a cada acto una función didáctica: el Acto 1 muestra la cámara ortográfica y el post-procesamiento retro, el Acto 2 la iluminación, las sombras y los colisionadores, y el Acto 3 las luces dinámicas, el shader holográfico, las partículas y la física.

También se estableció desde el inicio una regla de arquitectura: la lógica pura (colisiones, máquinas de estados, vida, progreso de la misión) no depende de Three.js. Esa regla se tomó porque permite probar con Vitest sin GPU y porque separa lo que se calcula de lo que se dibuja, lo que facilita defender cada parte por separado.

## 7.2 Organización del trabajo

El proyecto tuvo un único integrante humano, Ramón Alexis Díaz Villegas, y se desarrolló con asistentes de inteligencia artificial integrados en la herramienta Claude Code [17]. Para repartir el trabajo se asignó un modelo por tipo de tarea, según su costo y su capacidad:

- **Claude Opus** para la planeación y el diseño: estructura de módulos, decisiones de arquitectura, revisión de enfoques alternativos.
- **Claude Sonnet** para la implementación del código, las pruebas y la redacción de este documento.
- **Claude Haiku** para tareas de lectura e inventario: contar archivos y líneas, extraer títulos de pruebas y localizar dónde se implementa cada elemento.

El alumno definió el tema y los requisitos, eligió las tecnologías, indicó la prioridad de cada etapa, revisó el código y el texto producidos, jugó cada versión y decidió los ajustes. La sección "Uso de Herramientas de IA" detalla este reparto. El control de versiones se planeó con Git y Git LFS, y el servidor de desarrollo y el empaquetado se hicieron con Vite [18].

## 7.3 Metodología iterativa e incremental por actos

El desarrollo siguió un esquema iterativo e incremental cuyas iteraciones corresponden a los actos, y no al orden en que el jugador los ve. El Acto 3 se desarrolló primero porque concentra la mecánica principal del juego (agarrar y lanzar muebles contra un jefe) y la mayor parte de las técnicas: partículas, física, shader holográfico, luces dinámicas. Con ese acto jugable, el proyecto ya era presentable aun cuando faltaran los otros dos. Después se construyó el Acto 2, que añade el mundo abierto, el ciclo de luz y la misión, y por último el Acto 1, que se apoya en el pipeline de render de los anteriores y agrega la cadena retro.

En cada iteración se repitió el mismo ciclo corto:

1. Redactar el requisito y su criterio de aceptación.
2. Implementar primero con primitivas jugables, sin esperar a un arte final.
3. Escribir o ajustar las pruebas automatizadas de la lógica pura.
4. Jugar la versión y anotar lo que se siente mal.
5. Corregir y ajustar parámetros, que se mantienen en archivos de datos separados (`bossParams.js`, `params.js`) para poder retocarlos sin tocar la lógica.

El ciclo produjo correcciones reales, descritas en el capítulo 11. La más importante fue el reequilibrio de la dificultad del jefe después de la primera prueba de juego.

## 7.4 Pruebas continuas

Las pruebas automatizadas se ejecutaron de manera continua con el comando `npm test`. Cada vez que se agregó una regla (daño de muebles, aparición de corazones, progreso de la misión), se acompañó de pruebas que la fijan. Esto permitió modificar parámetros de equilibrio con la seguridad de que las invariantes se conservaban, por ejemplo que un jugador inmóvil sobreviva al menos 30 segundos en la fase 1 de la pelea. Lo que no se puede probar sin GPU (aspecto de los shaders, sensación de control) se verificó jugando.

## 7.5 Cronograma ejecutado

El plan inicial asignaba una semana a cada bloque: proyecto base y Acto 3 jugable; Acto 3 completo con menú y HUD; Acto 2; Acto 1; arte, sonido y pulido; y pruebas y documentación. La siguiente tabla registra las fases tal como se ejecutaron. Las fechas reales, y la confirmación del orden exacto de las fases 4 a 6, solo las conoce el alumno y se completan en la entrega.

Tabla: Cronograma ejecutado del proyecto.

| Fase | Contenido | Fechas reales |
|---|---|---|
| 1 | Diseño base, proyecto Vite con Three.js, repositorio, Acto 3 jugable con primitivas | 1 de diciembre de 2026 |
| 2 | Acto 3 completo: fases del jefe, amigos, final, menú, HUD y pausa | 1 de diciembre de 2026 |
| 3 | Acto 2: parque, personajes con diálogos, recolección de partes, tele en blanco y negro | 1 de diciembre de 2026 |
| 4 | Acto 1: arcade ortográfico, paleta, CRT y transición | 1 de diciembre de 2026 |
| 5 | Pulido visual: oclusión ambiental, etalonaje, FXAA, calidad baja, música y sonido | 1 de diciembre de 2026 |
| 6 | Ajuste de dificultad, pruebas, documento técnico, video y presentación | 1 de diciembre de 2026 |

El plan original de seis semanas se comprimió en una sola jornada de trabajo intensivo, porque la implementación se generó con asistencia de IA (Claude Code) a partir del diseño definido por el alumno. El plan se conserva como referencia de la secuencia seguida.

## 7.6 Cambio de herramienta y de alcance de recursos

Hubo dos cambios respecto a la propuesta original que se documentan aquí para que el lector no los descubra al comparar documentos. El primero es el cambio de Unreal Engine a Three.js, justificado en la sección 6.4. El segundo es el abandono de los modelos externos. El diseño base preveía reemplazar las primitivas con modelos `.glb` hechos en Blender o generados con Tripo AI, con animaciones de Mixamo. Esa etapa no se realizó: las primitivas resultaron suficientes para el estilo de caricatura con contornos, no se necesitó importar modelos, y el tiempo se destinó a técnicas de render y a la jugabilidad. Por eso los directorios de recursos del proyecto (`public/models`, `public/textures` y `public/audio`) están vacíos: todo se genera por código. Esta decisión se discute como limitación y como trabajo futuro en los capítulos 12 y 14.
