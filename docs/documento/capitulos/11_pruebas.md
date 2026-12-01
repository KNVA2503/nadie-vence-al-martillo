# 11. Pruebas y validación

La validación se hizo en tres niveles: pruebas unitarias automatizadas de la lógica pura, casos de prueba funcionales que recorren el juego y mediciones de rendimiento. Se complementa con un registro de los errores encontrados y de cómo se corrigieron.

## 11.1 Pruebas unitarias

Las pruebas se ejecutan con Vitest 5.1.2 mediante `npm test`. La salida de la última ejecución registrada fue:

```
 Test Files  12 passed (12)
      Tests  130 passed (130)
   Duration  693ms
```

Los 130 casos se reparten en 12 archivos y 33 bloques `describe`. Prueban la lógica que no depende de la GPU, que es justamente la que se separó de la parte visual por diseño. La siguiente tabla muestra qué cubre cada archivo.

Tabla: Pruebas unitarias por archivo.

| Archivo | Pruebas | Qué verifica |
|---|---:|---|
| `act1.test.js` | 27 | Máquina de estados de los enemigos, mini jefe y su punto débil, reglas de El Martillo de 8 bits, carriles y cámara, compañero CPU, paleta y *dithering* |
| `progress.test.js` | 22 | Pasos de la misión del Acto 2, partes, armado, elección del objetivo de la flecha, diálogos según el progreso |
| `pushAndFollow.test.js` | 14 | Empuje de la caja, compañero que sigue al jugador, colisiones del lago |
| `timeOfDay.test.js` | 11 | Hora del día ligada al progreso, interpolación continua, secuencia de armado, máquina de escribir |
| `balance.test.js` | 10 | Equilibrio de la pelea, corazón de ayuda, guía de tiro, oclusión de cámara |
| `bossBrain.test.js` | 10 | Estados y transiciones del jefe, fases por vida, tres bolas en la fase 3, muerte |
| `collision.test.js` | 9 | AABB, esfera, cápsula, rayo y punto más cercano |
| `body.test.js` | 6 | Gravedad, integración balística contra la fórmula, paredes, cajas, fricción, velocidad balística |
| `health.test.js` | 6 | Daño, cuadros de invulnerabilidad, reglas de los muebles |
| `visualPolish.test.js` | 6 | Mezcla del etalonaje y encuadre de la cámara con el jefe |
| `inputFallback.test.js` | 5 | Cámara de respaldo sin bloqueo del puntero |
| `music.test.js` | 4 | Afinación, notas y compases de las pistas |
| **Total** | **130** | |

Varias pruebas fijan invariantes que protegen el diseño. Una verifica que la integración balística de `Body` coincide con la fórmula analítica. Otra que la guía de puntería coincide con la trayectoria que simula `Body`, de modo que lo que el jugador ve es lo que ocurre. Otra que el martillazo golpea justo al terminar su telegrafía, de al menos 1.0 s, que es lo que hace esquivable el ataque. Otra, la de equilibrio, que un jugador inmóvil sobrevive al menos 30 s en la fase 1 aunque todo ataque lo alcance. Las pruebas de paleta comparan el algoritmo de cuantización en JavaScript con las propiedades del shader.

Las pruebas no cubren la parte visual ni la sensación de control. El aspecto de los shaders, la fluidez y la claridad de la interfaz se evaluaron jugando.

## 11.2 Casos de prueba funcionales

La siguiente tabla recoge casos funcionales representativos. Cuando la lógica del caso está cubierta por una prueba automatizada, el resultado obtenido remite a ella. Los casos que dependen de la ejecución manual en el navegador los debe registrar el alumno con su equipo.

Tabla: Casos de prueba funcionales.

| ID | Descripción | Pasos | Resultado esperado | Obtenido |
|---|---|---|---|---|
| CP-01 | Arranque del juego | Abrir la dirección del servidor y esperar la carga | Se muestra el menú con la tele y los botones | Cumple (verificado en navegador durante el desarrollo) |
| CP-02 | Combate básico del Acto 1 | Elegir "Jugar" y golpear a un matón | El matón recibe golpe, queda aturdido y el tercer golpe del combo lo tumba | Cumple (`act1.test.js`, FSM de enemigos); aspecto: verificado en navegador |
| CP-03 | Mini jefe del callejón | Golpear al mini jefe con puño, luego con patada baja cuando se agacha | Los golpes normales no le hacen daño y la patada durante la preparación lo derriba | Cumple (`act1.test.js`, mini jefe) |
| CP-04 | El Martillo de 8 bits | Golpearlo con puños y con muebles | Los puños muestran "¡No le hace nada!"; los muebles lo dañan sin bajar de un golpe restante y el giro ocurre una sola vez | Cumple (`act1.test.js`) |
| CP-05 | Misión del Acto 2 | Hablar con tres amigos, ir con Jimmy y recoger las cuatro partes | Se avanza de paso en el orden previsto; una parte no cuenta dos veces | Cumple (`progress.test.js`); recorrido en pantalla: verificado en navegador |
| CP-06 | Ciclo de luz | Recoger partes en el parque | Cada parte acerca la noche; el sol baja y el cielo se oscurece | Cumple (`timeOfDay.test.js`); aspecto: verificado con capturas de tarde, atardecer y noche |
| CP-07 | Armado de la tele | Interactuar con la tele con las cuatro partes | Las partes vuelan, la pantalla enciende y entra el blanco y negro | Cumple (secuencia en `timeOfDay.test.js`); animación: verificada en navegador |
| CP-08 | Fases del jefe | Dañar al jefe con muebles hasta 66 % y 33 % de vida | Cambia a fase 2 y 3; en la tercera lanza tres bolas de energía | Cumple (`bossBrain.test.js`) |
| CP-09 | Agarrar y lanzar | Agarrar un mueble, apuntar y lanzar | El arco previsto coincide con la trayectoria real; solo el mueble lanzado daña | Cumple (`balance.test.js`, `health.test.js`) |
| CP-10 | Ratón sin captura | Negar el bloqueo del puntero y jugar | El clic ataca y la cámara se gira con arrastre o con Q/R | Cumple (`inputFallback.test.js`); en navegador: verificado (el panel de navegador niega el bloqueo del puntero) |
| CP-11 | Calidad baja | Pulsar F9 en cualquier escena | Se desactiva la oclusión ambiental y se reducen las sombras y la resolución | Cumple (verificado en navegador durante el desarrollo) |
| CP-12 | Derrota y reintento | Perder todos los corazones | Aparece "¡Derrotado!" con "Reintentar" y "Menú principal" | Cumple (verificado en navegador durante el desarrollo) |
| CP-13 | Victoria y final | Derrotar al jefe | Explosión, regreso de la luz, escena final con créditos y botón "Fin" | Cumple (verificado en navegador durante el desarrollo) |

## 11.3 Pruebas de rendimiento

El objetivo del proyecto es mantener al menos 60 cuadros por segundo en un equipo de escritorio. Para equipos con GPU integrada existe el modo de calidad baja, que se activa con la tecla F9, con el parámetro `?quality=low` en la dirección o con el valor guardado en el almacenamiento local. En ese modo se desactivan la oclusión ambiental, el pixel ratio se fija en 1 y los mapas de sombra se reducen a la mitad por lado. En calidad alta, el pixel ratio llega hasta 1.5.

El rendimiento se midió en el equipo de desarrollo: procesador Intel Core i7-12650H, 16 GB de memoria, gráficos integrados Intel UHD Graphics (el equipo también tiene una NVIDIA GeForce RTX 4060 Laptop, que el navegador no utilizó en la medición) y navegador basado en Chromium. Como el panel de navegador limita la frecuencia de `requestAnimationFrame` cuando no está en primer plano, se midió el tiempo de GPU de cada cuadro: se llamó a `renderer.render` sincronizando con la GPU y se promedió el tiempo por cuadro, con una vista de 910 × 622 píxeles y *pixel ratio* 1.25. La tasa equivalente es 1000 / tiempo y representa el máximo que permite el renderizado; el navegador la limita a la frecuencia del monitor.

Tabla: Tiempo de renderizado por cuadro medido en GPU integrada (Intel UHD Graphics).

| Escena | Calidad alta | Alta sin oclusión ambiental | Calidad baja |
|---|---|---|---|
| Acto 2 (parque) | 7.3 ms (≈ 137 FPS) | 5.9 ms (≈ 169 FPS) | 4 ms (≈ 250 FPS) |
| Acto 3 (pelea) | 6.6 ms (≈ 152 FPS) | 5.2 ms (≈ 192 FPS) | 3 ms (≈ 333 FPS) |

El menú y el Acto 1 no se midieron por separado; son las escenas más ligeras (el Acto 1 renderiza a 320 × 180 y solo amplía una textura). Las cifras son preliminares: a 1920 × 1080 con *pixel ratio* 1.5 el número de píxeles crece cerca de cinco veces, por lo que en una GPU integrada la calidad alta podría bajar de 60 FPS; para ese caso existe el modo de calidad baja.

Las decisiones de diseño que influyen en el rendimiento son las siguientes: el AO corre a media resolución y solo en calidad alta; el Acto 1 renderiza a 320×180 y solo amplía una textura; las partículas son una sola llamada de dibujo; la vegetación usa instancias; el minimapa reutiliza las sombras ya calculadas; la luz del sol es la única con sombra en el parque, y las luces de las bolas de energía son un conjunto fijo de tres para no obligar al motor a recompilar los shaders al crearlas.

## 11.4 Errores encontrados y correcciones

El desarrollo iterativo produjo defectos que se detectaron al jugar o al ejecutar las pruebas. La tabla siguiente reúne los más relevantes, con su causa y su corrección.

Tabla: Errores encontrados y correcciones aplicadas.

| # | Problema | Causa | Corrección |
|---|---|---|---|
| 1 | El juego era demasiado difícil en la primera prueba de juego | Los parámetros iniciales no eran indulgentes para un jugador casual: el jefe atacaba pronto y desde cerca, y un golpe podía costar varios corazones | Se reajustaron los parámetros: el jefe aparece a unos 10 m del jugador, el primer ataque tarda 2.5 s, la invulnerabilidad tras un golpe dura 1.5 s y ningún ataque quita más de un corazón. Pruebas de equilibrio fijan estos valores |
| 2 | Los clics se ignoraban cuando el navegador no concedía el bloqueo del puntero | El juego dependía de la captura del ratón para recibir el clic | Se agregó un modo alterno: tras 400 ms sin respuesta o ante un error, el clic ataca y la cámara se gira con arrastre o con teclado. La lógica se aísla en `inputFallback.js` y tiene cinco pruebas |
| 3 | Un mueble cargado o cercano tapaba la cámara | El mueble quedaba entre la cámara y el jugador y le bloqueaba la vista | La cámara se aleja 1.6 m y sube 0.8 m al cargar; los muebles que se interponen entre la cámara y el jugador se atenúan al 35 % de opacidad. La función `occludesView` tiene pruebas |
| 4 | El shader de *glitch* no compilaba | Se usó `active` como nombre de variable en GLSL y es una palabra reservada | Se renombró la variable |
| 5 | El FXAA difuminaba el pixel art del arcade | El pase de suavizado se aplicaba también a las vistas ortográficas, donde los bordes de los píxeles deben ser duros | El FXAA se desactiva cuando la cámara no es de perspectiva |
| 6 | La introducción del Acto 1 estaba demasiado oscura | La escena nocturna no tenía luz suficiente para distinguir a los personajes y el mobiliario | Se reajustó la iluminación de la sala |
| 7 | Advertencia en consola por un tipo de sombra obsoleto | `PCFSoftShadowMap` está obsoleto en la versión de Three.js usada | Se cambió a `PCFShadowMap`, que en esa versión ya filtra con suavidad |
| 8 | Error en las llamadas a `NPC.update` tras cambiar su firma | Al incorporar la posición del jugador como argumento, las escenas que lo invocaban seguían usando la firma anterior | Se actualizó la llamada en la escena del parque |
| 9 | Comportamiento inconsistente en desarrollo después de editar varios módulos | La recarga de módulos en caliente de Vite dejaba módulos obsoletos en memoria | Se recarga la página completa; el problema solo afecta al modo de desarrollo y no a la versión de producción |

Todos se corrigieron antes de la entrega. Los errores 1, 2 y 3 ilustran el valor de separar la lógica de la presentación: el reequilibrio del jefe y el modo alterno de la entrada quedaron cubiertos por pruebas que impiden que vuelvan a romperse al ajustar otros parámetros.
