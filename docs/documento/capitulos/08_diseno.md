# 8. Diseño de la solución

## 8.1 Arquitectura general

El código se organiza en módulos con una sola responsabilidad. La siguiente figura muestra los módulos principales y sus dependencias: el bucle de juego en `core/` dirige a la escena activa, y las escenas componen entidades, jefe, efectos, interfaz y el renderizador.

![Diagrama de módulos de la arquitectura: el núcleo (Game, Input, Audio, Music), el renderizador con sus pases y shaders, la física y colisiones, las entidades, el jefe, los efectos, la interfaz HTML y las cinco escenas.](../figuras/dia_arquitectura.png)

La relación entre módulos obedece a tres reglas. Primera, las escenas dependen de todo lo demás y nada depende de las escenas; el punto de entrada, `main.js`, solo registra las cinco escenas (menú, Acto 1, Acto 2, Acto 3 y final) y arranca el juego en el menú. Segunda, la lógica pura (colisiones, `Body`, `BossBrain`, `EnemyFsm`, `Progress`, `Health`, reglas de daño) no importa Three.js. Tercera, los datos de equilibrio (`bossParams.js`, `params.js`, `props.js`) viven en archivos separados para que ajustar la dificultad no obligue a tocar la lógica.

Cada escena implementa tres operaciones: `enter(game)`, que construye sus objetos; `update(dt)`, que avanza la simulación, y `exit()`, que libera recursos y quita sus pases del renderizador. Además expone una `threeScene` y una `camera` que el bucle entrega al renderizador. El cambio de escena, `switchScene(nombre, estilo)`, ejecuta una transición de fundido, sale de la escena actual, crea una instancia nueva de la siguiente y la hace entrar. Crear una instancia nueva en cada cambio evita arrastrar estado: reintentar un acto es simplemente volver a entrar a él.

La siguiente figura muestra el flujo de escenas y las fases internas de cada acto.

![Diagrama del flujo de escenas: menú, Acto 1 (sillón, travelling, corte, juego, congelado, glitch, apagón, retroceso, grito), Acto 2 (juego, armado, listo, quitar pausa), Acto 3 (intro, pelea, victoria), final y regreso al menú.](../figuras/dia_flujo_escenas.png)

Del menú se pasa al Acto 1 con el botón "Jugar"; el menú de selección permite entrar directamente a cualquier acto. El Acto 1 termina cuando, tras el giro de la trama, ocurre el grito de los personajes y se cambia al Acto 2 con una transición de tipo televisión. El Acto 2 pasa al Acto 3 cuando se quita la pausa y termina un glitch de 1.5 segundos. El Acto 3 pasa a la escena final al explotar el jefe, y de ahí se regresa al menú.

## 8.2 Casos de uso

El único actor es el jugador; el sistema responde con las reglas de cada acto. La siguiente figura presenta el diagrama de casos de uso y la tabla posterior detalla los seis más relevantes.

![Diagrama de casos de uso del jugador: jugar un acto, combatir, agarrar y lanzar muebles, dialogar con personajes, recolectar partes de la tele y configurar la calidad gráfica.](../figuras/dia_casos_uso.png)

Tabla: Casos de uso principales.

| ID | Caso de uso | Precondición | Flujo principal | Resultado |
|---|---|---|---|---|
| CU-01 | Jugar un acto | El juego está en el menú | El jugador pulsa "Jugar" o elige un acto; se ejecuta la transición y la escena entra | La escena del acto se muestra y su música comienza |
| CU-02 | Combatir | Acto 1 o Acto 3 en curso | En el Acto 1: golpe, patada, salto. En el Acto 3: esquivar y rodar | Se resuelven golpes y daño; la vida cambia según las reglas del acto |
| CU-03 | Agarrar y lanzar muebles | Hay un mueble a menos de 2.4 m | E agarra; clic lanza hacia donde apunta la cámara; E suelta | El mueble describe una parábola y daña al jefe si lo golpea |
| CU-04 | Dialogar | Acto 2, jugador junto a un personaje | E abre el cuadro de diálogo; E o clic avanzan la línea | Se muestra el texto con efecto de máquina de escribir y avanza la misión |
| CU-05 | Recolectar una parte | Acto 2, paso 3 de la misión | El jugador camina hasta la parte brillante | La parte se suma al conteo; la hora del día avanza hacia la noche |
| CU-06 | Configurar la calidad | Cualquier escena | F9 alterna entre calidad alta y baja | Cambian el pixel ratio, las sombras y la oclusión ambiental |

## 8.3 Diseño de interfaces

La interfaz se compone de dos capas independientes. La primera es una capa HTML y CSS superpuesta al canvas, que contiene el HUD, los diálogos, los menús y los textos flotantes; se eligió HTML porque el texto nítido, el diseño adaptable y los botones se resuelven mejor con el navegador que dibujándolos en 3D. La segunda es una capa dibujada por código dentro de la imagen, que se usa solo donde la interfaz forma parte del estilo visual: el HUD del Acto 1, que se pinta en un lienzo de 320×180 para que pase por la misma paleta y el mismo CRT que el resto del juego.

**Menú de título.** Una tele de tubo vieja en un cuarto oscuro muestra estática y la cara de El Martillo a tirones; la cámara deriva lentamente y el menú ofrece "Jugar" y "Elegir acto". La línea de controles resume el teclado.

**HUD del Acto 3.** Muestra los corazones del jugador (cinco), una barra de vida del jefe con su nombre, mensajes breves ("Los amigos llegan a ayudar"), un indicador de mira cuando se carga un mueble, la pista contextual de la acción disponible (por ejemplo "E: agarrar") y los números flotantes del daño. Los corazones de ayuda aparecen en el suelo si el jugador tiene pocos.

**HUD del Acto 2.** Muestra el objetivo en texto con el avance de la misión, una flecha que apunta al siguiente objetivo con la distancia y un minimapa circular en la esquina superior derecha. El cuadro de diálogo aparece en la parte inferior con el nombre del personaje.

**HUD del Acto 1.** Es un lienzo de píxeles con la puntuación, la vida, las vidas restantes, el título de cada ronda y la indicación de avance. Usa una fuente propia de píxeles de 3×5.

**Pausa, derrota y transiciones.** Un panel modal con título y botones sirve para la pausa, para la pantalla de derrota (con "Reintentar") y para el menú. Las transiciones entre escenas son un fundido de 0.3 s para salir y 0.28 s para entrar.

**Minimapa y flecha.** El minimapa está orientado con "arriba" igual a la dirección en que mira la cámara, de modo que la flecha de objetivo y el mapa sean coherentes con lo que el jugador ve.

## 8.4 Diseño de escenarios

**La sala.** Es el escenario del Acto 3; versiones de ella aparecen en la introducción del Acto 1 y en el armado de la tele del Acto 2. Mide 20 por 14 metros y 7 de alto. Contiene el mueble de la tele, un sillón largo, una librería, una alfombra y cuadros. Las paredes y los muebles fijos generan cajas de colisión. Los muebles lanzables (sillas, taburetes, lámparas, mesas y sillones) se reparten junto a las paredes y se reponen si se rompen. La disposición deja un espacio central libre para esquivar.

**El parque.** El mapa del Acto 2 mide 120 por 120 metros, con límites de cerca y árboles. La siguiente figura muestra su vista cenital con los puntos de interés: la casa al centro, el cobertizo de Skips al oeste, el remolque de Musculoso y Fantasmín al este, el lago con su muelle al norte, la fuente al suroeste y, al otro lado de la calle, la tienda de electrónica de Jimmy.

![Mapa del parque en vista cenital con la casa, el cobertizo, el remolque, el lago con muelle, la fuente, la roca y la caja empujable, la calle y la tienda de electrónica, y la posición de los personajes y de las cuatro partes de la tele.](../figuras/dia_mapa_parque.png)

La misión sigue seis pasos: la tele se descompone, se pide ayuda a tres personajes distintos, se va con Jimmy, se consiguen cuatro partes (antena, bulbo, adaptador y perilla), se arma la tele y se quita la pausa. Cada parte exige un comportamiento distinto: subir al techo de la casa por una escalera de cajas, entrar al cobertizo, esperar a que Fantasmín suelte el adaptador y empujar una caja junto al lago para alcanzar la perilla. El diseño usa ese recorrido para que el jugador atraviese todo el mapa.

**El arcade.** Es un nivel de desplazamiento lateral dividido en tres secciones con una arena cada una. La figura siguiente muestra su estructura.

![Estructura de las tres secciones del arcade: la calle, el callejón y la azotea, con su rango en el eje X, la posición de la arena donde se bloquea la pantalla, los enemigos de cada sección y los muebles de la azotea.](../figuras/dia_secciones_arcade.png)

La cámara sigue al jugador hasta cuatro metros antes de la arena; allí la pantalla se bloquea y entran los enemigos. Solo al vencerlos la cámara se libera y el jugador puede avanzar a la siguiente sección. La calle tiene tres matones, el callejón un mini jefe que solo cae con una patada baja en el momento en que se agacha, y la azotea a El Martillo de 8 bits, al que ningún golpe daña salvo un mueble lanzado. Las dos primeras secciones enseñan al jugador las acciones que la tercera exige combinar.

## 8.5 Diseño de recursos gráficos

**Personajes por primitivas.** Los personajes se construyen con esferas escaladas, cápsulas, cilindros, conos y cajas, y con pivotes en los hombros y las caderas para poder animarlos. El jugador es un pájaro azul alto, de cresta y antifaz blanco, inspirado en el personaje de la serie; el compañero es un mapache bajo; los personajes no jugables se arman con las mismas piezas variando proporciones y colores. El Martillo del Acto 3 es un gigante holográfico con una tele por cabeza, cables por huesos y una consola de videojuegos por estómago. La figura siguiente reúne a los personajes principales.

![El elenco construido con primitivas en el parque: Mordecai (pájaro azul), Rigby (mapache), Skips, Papaleta, Musculoso, Fantasmín, Benson y Jimmy, con contornos negros y color plano.](../figuras/cap_personajes.png)

**Paletas.** Cada acto tiene una paleta propia. El Acto 1 usa la paleta fija de 25 colores del estilo de las consolas de 8 bits. El Acto 2 usa un ciclo de colores de tarde a noche definido por fotogramas clave. El Acto 3 se limita a azules fríos con naranja de emergencia, y vuelve a tonos cálidos al ganar. Esta restricción cromática da identidad a cada acto con muy pocos recursos.

**Materiales.** Casi todos los objetos usan un material *toon* con un mapa de gradiente de tres tonos y contorno por casco invertido. Las excepciones son deliberadas: el holograma, el agua, el cielo y las partículas tienen shaders propios, y el decorado del arcade usa materiales planos sin iluminación porque el estilo retro no admite sombreado suave. Las texturas se generan por código en lienzos 2D (tablones, caja, letreros, cara del jefe, pantalla en pausa), de modo que el proyecto no depende de archivos de imagen.
