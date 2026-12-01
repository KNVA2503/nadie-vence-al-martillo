# Guion del video de demostración (3 a 5 minutos)

**Proyecto:** Nadie Vence al Martillo · **Duración objetivo:** 4:30 · **Resolución:** 1080p a 60 FPS

## Tabla de guion

| Tiempo | Qué se muestra en pantalla | Narración |
|---|---|---|
| 0:00 – 0:20 | Menú principal: tele CRT en cuarto oscuro con "Jugar" y "Elegir acto". Cámara lenta sobre el título. | "Nadie Vence al Martillo es un fan game 3D en Three.js, basado en el episodio Ira Contra el Televisor de Un Show Más. Tiene tres actos y cada uno muestra una técnica de graficación distinta." |
| 0:20 – 0:50 | Clic en "Jugar". Introducción en la sala, la tele se descompone y entra al arcade. | "La historia empieza en el sillón. La tele falla y los héroes quedan dentro de un videojuego de 8 bits." |
| 0:50 – 1:30 | **Acto 1.** Pelea en La calle, golpes y combo, muebles lanzados en la azotea. Mostrar un instante la imagen cruda sin filtros si hay captura (pixel crudo) y luego con paleta y CRT. | "El Acto 1 usa cámara ortográfica inclinada 30 grados. Se dibuja a 320 por 180 píxeles, con paleta fija de 25 colores, dithering Bayer y un tubo CRT hecho en shaders." |
| 1:30 – 1:45 | Aparece El Martillo de 8 bits, glitch, pantalla en negro y la tele rota. | "Un glitch rompe el arcade y la tele se destruye. Ahora hay que repararla." |
| 1:45 – 2:00 | Usar "Elegir acto" para saltar al Acto 2 (en el montaje, corte directo). | (Sin narración, solo música.) |
| 2:00 – 2:50 | **Acto 2.** Parque en la tarde, hablar con un amigo (diálogo), minimapa, recoger una parte. Mostrar el cambio a atardecer y noche con luciérnagas. Acercar la cámara al agua del lago. | "En el Acto 2 la cámara pasa a perspectiva. Cada parte que recojo acerca la noche: cambian sol, sombras, niebla y cielo. El agua del lago usa un shader propio con olas, fresnel y espuma. Los personajes del parque tienen su propia misión." |
| 2:50 – 3:10 | Armado de la tele: las partes vuelan, la pantalla enciende y entra el blanco y negro de la tele vieja. | "Con las cuatro partes la tele se arma. Aparece el pase de blanco y negro, también escrito en GLSL." |
| 3:10 – 3:50 | **Acto 3.** Sala a oscuras, El Martillo holográfico. Agarrar un mueble con E, mostrar el arco de puntería y lanzarlo. Martillazo con onda y partículas. Cambio de fase a 66 % y a 33 %, bolas de energía. | "En el Acto 3 peleo contra un jefe holográfico. Los muebles se lanzan con física balística propia y el arco previsto coincide con el tiro. El jefe usa una máquina de estados con tres fases. Las partículas se calculan en la GPU con una sola llamada de dibujo." |
| 3:50 – 4:05 | Victoria: explosión, regreso de la luz, escena final. | "Al derrotarlo, vuelve la luz y llega la escena final con los créditos." |
| 4:05 – 4:25 | Pulsar **F9** para pasar a calidad baja y volver a alta. Mostrar la oclusión ambiental con AO activado y desactivado (ver las esquinas de la sala). | "Con F9 cambio entre calidad alta y baja. La calidad baja desactiva la oclusión ambiental y reduce sombras y resolución, para equipos con GPU integrada." |
| 4:25 – 4:40 | Pantalla de cierre: título y nombre. | "Son 145 archivos, 21 shaders y 130 pruebas automatizadas. El código y el texto base se generaron con Claude Code bajo mi dirección. Gracias." |

Nota: ajustar los tiempos al grabar. Si el total pasa de 5 minutos, recortar el Acto 2 (2:00 a 2:50) y el cambio de fase del Acto 3.

## Consejos de grabación

- **OBS Studio:** captura de ventana del navegador (o pantalla completa), lienzo y salida a 1920x1080, 60 FPS, codificador x264 o NVENC, tasa 15 000 a 20 000 kbps, formato MKV (convertir a MP4 después).
- **Navegador:** pantalla completa con F11, zoom al 100 %, sin extensiones ni pestañas visibles. Haga clic en el juego para capturar el ratón.
- **Audio:** pulse **M** para silenciar la música del juego mientras narra, o bájela a un tercio y grabe la voz en otra pista de OBS. Narre en un lugar silencioso.
- **Elegir acto:** grabe cada acto por separado usando "Elegir acto" en el menú para saltar directo, y una el material en el montaje. Así no repite la partida completa.
- **Calidad:** grabe con calidad alta (por defecto). Muestre F9 solo en la parte del cambio de calidad.
- **Ensayo:** haga una toma de práctica por acto. Para el Acto 3, practique el agarre y lanzamiento de muebles antes de grabar.
- **Montaje:** agregue rótulos cortos al aparecer cada técnica (CRT, shader de agua, partículas en GPU, FSM) y revise que la voz no se pise con la música.
