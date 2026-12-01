# 1. Resumen

Este documento describe *Nadie Vence al Martillo*, un videojuego 3D para navegador de escritorio basado en el episodio "Ira Contra el Televisor" de la serie *Un Show Más*. El problema es doble: construir un juego completo de quince a veinte minutos y mostrar con código propio y explicable las técnicas centrales de la graficación por computadora, sin depender de un motor comercial.

El juego se divide en tres actos con identidades visuales distintas: un *beat 'em up* retro con cámara ortográfica, render a 320×180 píxeles, paleta fija de 25 colores y simulación de tubo CRT; la exploración de un parque con ciclo de luz de tarde a noche, sombras, agua animada y un pase de blanco y negro; y la pelea final contra un jefe holográfico en una sala a oscuras, con partículas en GPU, física balística de muebles y luces dinámicas.

La implementación usa Three.js 0.187.0 sobre WebGL 2, Vite 8.4.0 y Vitest 5.1.2. Consta de 145 archivos en `src/` con 12 849 líneas, 21 shaders GLSL, colisiones y física propias, una máquina de estados para el jefe y otra para los enemigos, y música y efectos sintetizados con Web Audio. Doce archivos de prueba con 130 pruebas automatizadas validan la lógica pura. Los tres actos son jugables de principio a fin y cubren los doce elementos de graficación solicitados. El código y la redacción base se generaron con Claude Code bajo dirección del alumno.

**Palabras clave:** graficación en tiempo real, Three.js, shaders GLSL, videojuego, renderizado no fotorrealista.
