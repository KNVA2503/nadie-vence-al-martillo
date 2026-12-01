# 2. Introducción

## 2.1 Antecedentes

Los videojuegos son una de las aplicaciones más exigentes de la graficación por computadora. Un juego debe producir imágenes nuevas decenas de veces por segundo, responder a la entrada del jugador en el mismo intervalo y mantener estable el costo de cada cuadro. Por esa razón concentra técnicas de modelado, transformaciones, iluminación, texturizado, animación, detección de colisiones y post-procesamiento que en otros contextos se estudian por separado [1].

Hasta hace pocos años, una aplicación con gráficos 3D interactivos exigía instalar un programa nativo. WebGL cambió esa situación: es una interfaz de programación que expone la GPU al navegador mediante JavaScript, basada en OpenGL ES, y desde su versión 2.0 admite shaders con una sintaxis más completa, texturas de profundidad y objetivos de render múltiples [2]. Sobre WebGL se construyen bibliotecas como Three.js, que ofrece cámaras, materiales, luces, cargadores y un sistema de post-procesamiento, pero deja al programador la responsabilidad de la arquitectura del juego y de los shaders propios [3]. Esa frontera, entre lo que da la biblioteca y lo que debe escribirse, es la que permite explicar cada técnica en lugar de delegarla a un motor.

## 2.2 Problemática

La asignatura de Graficación por Computadora pide demostrar, con un proyecto funcional, un conjunto amplio de conceptos: modelado, transformaciones geométricas, iluminación, texturizado, cámaras y proyecciones, animación, interacción, renderizado en tiempo real, sombras, partículas, colisiones y navegación. Un motor comercial resuelve la mayoría de ellos con herramientas visuales y configuraciones, de modo que el estudiante puede terminar un juego sin haber escrito ni comprendido la técnica que lo hace posible. El problema es construir un videojuego completo en el que cada uno de esos conceptos exista como código legible, probado y defendible por su autor.

## 2.3 Motivación

El episodio "Ira Contra el Televisor" de *Un Show Más* ofrece un argumento que se presta a un proyecto de graficación. Dos amigos llegan al jefe final de un videojuego tras veinte horas de partida, descubren que el jefe solo recibe daño cuando le arrojan muebles y, justo entonces, el televisor se descompone. Para terminar la partida deben conseguir otro televisor, repararlo con partes viejas y, al quitar la pausa, enfrentar al jefe, que sale de la pantalla convertido en un gigante eléctrico.

Esa historia contiene de manera natural tres estilos visuales distintos: el videojuego retro de 8 bits dentro de la tele, un parque de tarde que se oscurece conforme avanza la misión y una sala a oscuras iluminada por un monstruo de energía. Resolver los tres estilos en un mismo juego es el reto técnico central. Además, ninguno de los tres busca el fotorrealismo: el arcade imita las limitaciones de una consola de 8 bits, el parque adopta el color plano y los contornos negros de la caricatura y la sala combina esa misma estética con efectos de energía. Esa orientación hacia el renderizado no fotorrealista justifica que buena parte del trabajo esté en materiales, contornos y post-procesamiento y no en la simulación física de la luz. Cada acto obliga a elegir una proyección, un modelo de iluminación y una cadena de post-procesamiento diferentes, y el cambio de uno a otro debe ser fluido para el jugador.

## 2.4 Alcance

El proyecto incluye:

- Tres actos jugables de principio a fin, más un menú de título y una escena final con créditos.
- Ejecución en navegadores de escritorio con WebGL 2, con teclado y ratón, y con control mediante la Gamepad API.
- Personajes, muebles, edificios y escenarios construidos con primitivas geométricas (cajas, esferas, cilindros, conos, cápsulas y extrusiones), con contornos de caricatura.
- Veintiún archivos de shaders GLSL escritos para el proyecto, un sistema de partículas en GPU, colisiones y física balística propias, y música y efectos sintetizados en tiempo real.
- Pruebas automatizadas de la lógica que no depende de la GPU.

El proyecto no incluye multijugador, versión para móviles ni para consolas, guardado de progreso, modelos 3D importados de herramientas de modelado, animación por esqueleto ni un motor de física de propósito general. Estas exclusiones son decisiones de alcance y se discuten en los capítulos 12 y 14. Además, la navegación del compañero se resuelve con evasión de obstáculos por *steering* y no con una malla de navegación, como se explica en la sección 9.5.
