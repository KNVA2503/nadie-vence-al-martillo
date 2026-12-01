# 6. Estado del arte

Este capítulo compara el proyecto con trabajos existentes en dos frentes: los juegos que sirven de referencia temática y de género, y las herramientas con las que podría haberse construido. Los juegos se citan como obras referidas y no como fuentes académicas.

## 6.1 Juegos de referencia

*Regular Show: Mordecai and Rigby in 8-Bit Land* es el juego oficial de la serie, lanzado en 2013. Adapta el universo de *Un Show Más* a una estética de 8 bits con escenarios de acción en dos dimensiones. Fue desarrollado por WayForward Technologies y publicado por D3 Publisher para Nintendo 3DS. Su relevancia para este proyecto es doble. Por un lado, demuestra que la serie admite una traducción al lenguaje visual de los videojuegos retro, que es justo lo que ocurre dentro de la tele en el Acto 1. Por otro, al ser un producto en dos dimensiones, no necesita resolver el problema que sí enfrenta este proyecto: pasar de un estilo retro a un entorno 3D con iluminación dinámica.

*Double Dragon* (1987) es un juego de arcade de la compañía Technōs Japan y la referencia clásica del género *beat 'em up*: el jugador avanza por escenarios de desplazamiento lateral, se mueve en carriles de profundidad, golpea a oleadas de enemigos y se enfrenta a un jefe al final. El episodio de la serie parodia ese género, y el Acto 1 toma de él su estructura: pantalla que se bloquea hasta limpiar la arena, enemigos que entran por los bordes y un jefe con una regla especial. La diferencia técnica es que *Double Dragon* usa sprites bidimensionales, mientras que este proyecto compone la escena con geometría 3D, la renderiza con una cámara ortográfica inclinada y después la reduce a baja resolución para conseguir el mismo aspecto.

## 6.2 Herramientas de desarrollo

Se compararon tres motores completos y la biblioteca elegida. La siguiente tabla resume las características que influyeron en la decisión; no pretende ser una evaluación exhaustiva de productos que evolucionan con frecuencia.

Tabla: Comparación de herramientas para desarrollar el juego.

| Herramienta | Características | Ventajas | Limitaciones para este proyecto | Comparación con Three.js |
|---|---|---|---|---|
| Unreal Engine 5 | Motor con editor visual, lenguajes C++ y Blueprints, iluminación global y geometría virtualizada | Calidad visual de nivel profesional; herramientas completas de animación y de materiales | Instalación y proyecto de gran tamaño; mucha de la técnica queda detrás de configuraciones del editor; no corre en un navegador sin conversión | Ofrece más prestaciones, pero oculta justo lo que el curso pide explicar |
| Unity | Motor con editor, lenguaje C#, tuberías de render configurables | Amplia documentación, exportación a muchas plataformas, tienda de recursos | Curva de aprendizaje del editor y del sistema de recursos; shaders propios exigen aprender su lenguaje y sus tuberías | Más productivo para equipos grandes; menos transparente para estudiar la técnica |
| Godot | Motor de código abierto con editor ligero, lenguaje GDScript y soporte de C# | Licencia permisiva, tamaño reducido, exportación web | Exportar a la web agrega restricciones; el editor sigue siendo la pieza central | Más cercano en filosofía, pero con un editor que concentra el flujo de trabajo |
| Three.js | Biblioteca de JavaScript sobre WebGL; sin editor; MIT | Corre en el navegador sin instalar; control directo del bucle, de los pases y del GLSL; el código es el único artefacto | No trae física, audio de juego, ni editor de escenas; la arquitectura queda a cargo del autor | Herramienta elegida |

## 6.3 Análisis

La comparación muestra que ningún motor resuelve mejor el problema planteado, porque el criterio principal no es la calidad visual máxima sino la transparencia de la técnica. Un motor completo es una elección razonable si el objetivo fuese entregar un juego pulido con un equipo; aquí el objetivo es que el autor pueda explicar la implementación de la iluminación, las sombras, las partículas, las colisiones y el post-procesamiento.

También se consideró lo que Three.js no ofrece. Carece de motor de física, de sistema de audio de juego, de interfaz y de arquitectura de escenas. Esas carencias son parte del valor didáctico: el proyecto escribe su propio sistema de colisiones y física, su propio sintetizador de audio sobre la API Web Audio [16], su propia interfaz en HTML y CSS, y su propio ciclo de escenas. El costo es tiempo de desarrollo, que se compensó con el uso de asistentes de programación, descrito en la sección "Uso de Herramientas de IA".

## 6.4 Justificación del cambio de Unreal Engine a Three.js

La propuesta original del proyecto contemplaba Unreal Engine. El cambio a Three.js se decidió en la etapa de diseño, antes de escribir código, y se apoya en cuatro razones.

La primera es el control sobre los *shaders*. El curso pide shaders propios, y en Unreal los efectos que se solicitan se logran en gran medida con el editor de materiales o con *post-process volumes*, que son configuraciones y no código que el autor haya escrito. En Three.js cada pase es un archivo GLSL legible.

La segunda es el tiempo. Un semestre con un único integrante no permite aprender un motor de gran tamaño y, además, construir tres actos jugables. Un bucle de juego en JavaScript y una biblioteca de renderizado ocupan una fracción de la curva de aprendizaje.

La tercera es la portabilidad. El proyecto final debe poder abrirse en el equipo del evaluador sin instalar nada más que un navegador y, si se desea modificarlo, Node.js.

La cuarta es la verificabilidad. Al mantener la lógica de juego en módulos de JavaScript sin dependencia de la GPU, es posible probarla de forma automatizada con Vitest, algo que resulta más laborioso en un motor cuyas clases están ligadas a su editor.

El cambio tiene un costo reconocido: la calidad visual es menor que la de un motor con iluminación global, y los modelos se construyen con primitivas en vez de importarse. Esa renuncia es coherente con el enfoque del curso y se retoma en la discusión de resultados.
