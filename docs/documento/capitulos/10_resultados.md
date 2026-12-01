# 10. Resultados

Este capítulo presenta capturas de pantalla del juego en funcionamiento, ordenadas según el recorrido del jugador, y relaciona cada una con la técnica de graficación que muestra. Las capturas provienen del juego en ejecución; los estudios comparativos de la oclusión ambiental y de la cadena retro se mostraron en las secciones 9.5.8 y 9.5.10, y el elenco en la sección 8.5.

## 10.1 Menú y Acto 1

La pantalla de título es la primera escena. Una tele de tubo vieja sobre un mueble, en un cuarto oscuro, muestra estática con una luz azul que parpadea; partículas de polvo flotan en el aire y el menú ofrece "Jugar" y "Elegir acto", con la línea de controles debajo. Muestra el uso de iluminación puntual con color, niebla exponencial y el sistema de partículas con una cámara que deriva lentamente. La siguiente figura la presenta.

![Pantalla de título: tele de tubo con estática en un cuarto oscuro, título con estilo de arcade, botones "Jugar" y "Elegir acto" y línea de controles.](../figuras/cap_menu.png)

El Acto 1 abre en la sala, de noche, con el reloj "Tiempo jugado" en 19:59:48 y los dos amigos de espaldas en el sillón. La imagen que se ve en la pantalla de la tele es el objetivo de render de 320×180 del propio juego de arcade, que corre mientras tanto. La luz sobre la alfombra proviene de la tele, y su color se calcula con el promedio de la imagen que muestra (`TvGlow.js`).

![Introducción del Acto 1: Mordecai y Rigby en el sillón, de noche, frente a la tele que muestra el juego en un render target, con el reloj "Tiempo jugado: 19:59:48".](../figuras/cap_intro_sillon.png)

Tras un travelling hacia la pantalla y un corte con glitch, el juego pasa a pantalla completa. Las tres secciones del arcade se muestran a continuación. La primera, la calle, presenta el estilo de 8 bits completo: título de ronda con la fuente de píxeles propia, HUD retro con barra de vida, vidas y puntuación, edificios con ventanas que se desplazan a distinta velocidad según su capa de parallax, y los matones que entran por los bordes.

![Sección 1 del arcade, "La calle": cámara ortográfica inclinada, paleta fija, HUD de píxeles, el avatar de Mordecai, el compañero CPU y los matones.](../figuras/cap_arcade_calle.png)

La segunda sección, el callejón, introduce al mini jefe, el monstruo rosa, que presenta una barra de vida propia y que solo cae con una patada baja cuando se agacha.

![Sección 2 del arcade, "El callejón": el mini jefe rosa frente al avatar, con su barra de vida en el HUD retro.](../figuras/cap_arcade_callejon.png)

La tercera, la azotea, tiene a El Martillo de 8 bits. En la captura se aprecian los muebles lanzables (sillas, mesa y botes) repartidos en el piso. La barra de vida roja del jefe ocupa el centro del HUD; el diseño impide que baje del último golpe restante hasta que ocurre el giro de la trama.

![Sección 3 del arcade, "La azotea": El Martillo de 8 bits con su barra de vida, sillas, mesa y botes lanzables sobre el piso de la azotea.](../figuras/cap_arcade_azotea.png)

Cuando a El Martillo le queda un solo golpe, la imagen se congela, aparece el glitch, la pantalla se apaga y la cámara se aleja a la sala. La siguiente captura muestra la tele ya apagada y el grito de los personajes, justo antes de la transición al Acto 2.

![Giro de la trama: la tele de la sala apagada, con la leyenda "¡NOOO! ¡LA TELE!" sobre una sala azul oscura.](../figuras/cap_tele_rota.png)

## 10.2 Acto 2: el parque

El Acto 2 muestra el cambio de iluminación durante la misión. La captura de la tarde corresponde al inicio: cielo claro, sombras largas del sol, pasto que se mece, farolas, el compañero detrás del jugador y, en la esquina, el panel del objetivo ("Pide ayuda 0/3") con la flecha y la distancia, junto al minimapa circular.

![Parque de tarde: cielo claro, sombras proyectadas, pasto instanciado, panel de objetivo con flecha y distancia, y minimapa circular.](../figuras/cap_parque_tarde.png)

Al conseguir partes la hora se acerca a la noche. En la captura del atardecer, con dos de cuatro partes, la luz del sol es naranja y rasante, el cielo y la niebla cambian a tonos cálidos y el etalonaje satura los colores.

![Parque al atardecer con dos de cuatro partes: sol bajo y anaranjado, sombras largas, niebla cálida y etalonaje de atardecer.](../figuras/cap_parque_atardecer.png)

Al terminar de recoger las partes es de noche: el cielo es oscuro con estrellas, el etalonaje se enfría, los faroles se encienden con su halo y aparecen las luciérnagas.

![Parque de noche: cielo oscuro con estrellas, farol encendido, luciérnagas como puntos luminosos, remolque al fondo y objetivo "Arma la tele en la sala".](../figuras/cap_parque_noche.png)

El lago muestra el shader del agua. Se observan las olas, el reflejo del cielo con Fresnel, los brillos del sol, la espuma de borde duro en la orilla y alrededor del muelle, y el efecto de la niebla con la distancia.

![Lago con muelle: agua con olas por vértice, reflejo del cielo, destellos y espuma estilizada en la orilla y alrededor del muelle.](../figuras/cap_lago.png)

El diálogo con un personaje se muestra en la siguiente captura. El cuadro presenta el nombre y el texto con el efecto de máquina de escribir, y la pista "E / clic: continuar". El objetivo se actualiza cuando se completan las pláticas necesarias.

![Diálogo con Skips frente al cobertizo: cuadro con nombre y texto, panel de objetivo y minimapa.](../figuras/cap_dialogo.png)

La guía de navegación se ve en la siguiente imagen, en la que el objetivo es la tienda de electrónica de Jimmy: la flecha del HUD apunta al destino, con su distancia, y el minimapa, orientado según la cámara, muestra la calle y un marcador amarillo sobre el destino.

![Guía de navegación hacia la tienda de electrónica: flecha de objetivo con distancia en metros y minimapa circular orientado con la cámara.](../figuras/cap_minimapa.png)

Al armar la tele, las partes vuelan a su lugar, la pantalla enciende con el juego en pausa y se activa el pase de blanco y negro con líneas de escaneo, nieve y viñeta.

![Tele armada en blanco y negro: la pantalla muestra el juego en pausa, con las partes (bulbo, antena, perilla) en su lugar y la indicación "E: quitar pausa".](../figuras/cap_tele_bn.png)

## 10.3 Acto 3 y final

Al quitar la pausa, un glitch lleva a la sala del Acto 3, ya a oscuras. En la introducción, el jefe aparece con el efecto de glitch aún activo (bandas horizontales y separación de color) y pronuncia su única frase.

![Introducción del Acto 3: El Martillo holográfico con glitch de pantalla y la frase "Nadie vence al Martillo.", con los cinco corazones del jugador.](../figuras/cap_martillo_intro.png)

En la pelea, el jugador carga un mueble: la cámara se aleja y sube un poco, aparece la mira, la indicación "Clic: lanzar, E: soltar" y la barra de vida del jefe. Se aprecian el material holográfico, la luz azul que ilumina la sala, la sombra de la luna y las partículas de los impactos.

![Combate con un mueble en brazos: mira, indicación de acción, barra de vida del jefe, holograma con líneas de escaneo y sala en penumbra azul iluminada por el propio jefe.](../figuras/cap_combate_arco.png)

El martillazo se anuncia con un círculo en el suelo durante su preparación, y al caer produce una onda expansiva, partículas azules y naranjas y un temblor de la cámara.

![Martillazo: onda expansiva en forma de anillo luminoso sobre el piso, partículas en modo suave y marcas de impacto agrietadas.](../figuras/cap_martillazo.png)

Al llegar a la tercera fase, la casa parpadea con apagones breves y el jefe dispara tres bolas de energía a la vez. La captura muestra el mensaje de fase y la barra de vida del jefe en su último tercio.

![Fase 3: la casa "se está volviendo loca", barra de vida del jefe en el último tercio, cables y grietas en el piso e iluminación azul con destellos del jefe.](../figuras/cap_fase3.png)

Al llegar la vida del jefe a cero, el holograma tiembla, estalla en cientos de partículas y regresa la luz cálida de la casa. La cámara orbita el sitio de la explosión.

![Victoria: explosión de partículas luminosas en el lugar donde cayó el jefe y banner "¡Victoria!".](../figuras/cap_victoria.png)

La escena final cierra con Benson, quien aparece en la sala ya iluminada, con humo saliendo de la tele, para pedir una explicación. Después de los créditos, el botón "Fin" regresa al menú.

![Escena final: Benson en la sala ya iluminada frente a la tele humeante, con la línea "Quiero una explicación. Y que alguien limpie esta sala."](../figuras/cap_final_benson.png)

## 10.4 Síntesis

Las capturas permiten comprobar que los tres actos tienen una identidad visual propia, que se logra con las mismas piezas del renderizador configuradas de forma distinta: el Acto 1 con cámara ortográfica, 320×180 y CRT; el Acto 2 con perspectiva, luz solar con sombras, agua y etalonaje dependiente de la hora; el Acto 3 con luces frías y dinámicas, holograma y partículas. Los efectos temporales (glitch, apagones, temblor de cámara, destello del holograma) se activan solo en los momentos narrativos que los justifican.
