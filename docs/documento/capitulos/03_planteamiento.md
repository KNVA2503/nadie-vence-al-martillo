# 3. Planteamiento del problema

## 3.1 Situación actual

El desarrollo de videojuegos 3D se hace hoy, en su mayor parte, dentro de motores completos como Unreal Engine, Unity o Godot. Estos motores resuelven la carga de modelos, la física, el audio, la interfaz, el empaquetado y la depuración, y esa es precisamente su ventaja para un estudio profesional. Para un curso de graficación tienen un inconveniente: ocultan la técnica. Una sombra se activa con una casilla, un efecto de post-proceso se agrega desde un menú y la colisión de un personaje con una pared la resuelve un componente que el estudiante nunca lee.

A esto se suma la curva de aprendizaje. Un motor de gran tamaño exige aprender su editor, su sistema de recursos, su lenguaje de *scripts* y sus convenciones antes de poder experimentar con una sola técnica de renderizado. En un semestre con un único integrante, ese costo compite directamente con el tiempo disponible para comprender la graficación misma.

## 3.2 Necesidad

Se necesita un proyecto en el que las técnicas de graficación del curso estén escritas en código fuente accesible, con una estructura que permita leer cada una de forma aislada, y que a la vez sea un producto jugable y no solo un conjunto de demostraciones sueltas. Concretamente, el proyecto debe:

- Mostrar proyección ortográfica y en perspectiva en el mismo juego, y justificar cuándo conviene cada una.
- Incluir shaders de vértices y de fragmentos propios para efectos que un material estándar no ofrece: agua, holograma, cielo, partículas, tubo CRT, paleta limitada y oclusión ambiental.
- Resolver las colisiones y la física con algoritmos que puedan explicarse y verificarse con pruebas automatizadas.
- Mantener una arquitectura donde la lógica del juego (máquinas de estados, reglas de daño, progreso de la misión) esté separada de la parte visual, para poder probarla sin una GPU.

## 3.3 Usuarios objetivo

El producto final se dirige a dos grupos. El primero es el jugador: personas jóvenes y jugadores casuales que conocen la serie y buscan una experiencia de quince a veinte minutos, con una dificultad indulgente en la primera fase de la pelea final. El segundo es el evaluador académico, que necesita poder ubicar en el código cada elemento de la rúbrica, ver su resultado en pantalla y comprobar que funciona. Este segundo grupo explica la decisión de documentar con precisión qué archivo implementa cada técnica y de incluir un menú que permite entrar directamente a cualquiera de los tres actos.

## 3.4 Justificación

Se eligió Three.js sobre un motor completo por tres razones. Primera, es una biblioteca y no un editor: el programador decide la estructura del bucle, del ciclo de escenas y de los pases de render, de modo que cada decisión queda en código y puede defenderse. Segunda, el navegador elimina la instalación; el evaluador abre una dirección local o un servidor estático y juega. Tercera, la biblioteca expone el material y el *shader* hasta el nivel de GLSL, lo que permite escribir efectos propios sin abandonar el entorno [3].

El tema del episodio justifica a su vez la complejidad visual. Un juego con un solo estilo podría haberse resuelto con un conjunto reducido de técnicas. Tres actos, cada uno con una proyección, una iluminación y un post-proceso distintos, obligan a que la arquitectura de render sea configurable por escena y a que las técnicas se activen y desactiven sin interferirse. Ese requisito de diseño es el que da valor al proyecto como ejercicio de graficación.
