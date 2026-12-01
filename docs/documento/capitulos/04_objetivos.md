# 4. Objetivos

## 4.1 Objetivo general

Desarrollar un videojuego 3D en tiempo real para navegador, basado en el episodio "Ira Contra el Televisor", que integre con código propio las técnicas de graficación por computadora del curso y que sea jugable de principio a fin en tres actos.

## 4.2 Objetivos específicos

Cada objetivo se redactó de forma que pueda verificarse con el código, con una prueba automatizada o con una medición. En el capítulo 12 se contrasta cada uno con su resultado.

1. **Cámaras y proyecciones.** Implementar una cámara ortográfica inclinada para el Acto 1, cámaras en perspectiva con seguimiento y evasión de paredes para los Actos 2 y 3, y una cámara ortográfica cenital para el minimapa.
2. **Shaders propios.** Escribir al menos seis shaders en GLSL para efectos que los materiales estándar no ofrecen. La meta se superó: el proyecto contiene 21 archivos de shaders.
3. **Partículas en GPU.** Construir un sistema de partículas cuya trayectoria se calcule en el vertex shader y que dibuje todas las partículas con una sola llamada de dibujo.
4. **Colisiones propias.** Programar la detección de colisiones entre cajas alineadas a los ejes, esferas, cápsulas y rayos, y una física balística sin motor externo, con pruebas automatizadas.
5. **Tres identidades visuales.** Lograr un estilo distinto por acto mediante la elección de proyección, iluminación y cadena de post-procesamiento, con transiciones entre actos.
6. **Rendimiento.** Mantener una tasa objetivo de al menos 60 cuadros por segundo en un equipo de escritorio, con un modo de calidad baja para equipos con GPU integrada.
7. **Pruebas.** Cubrir con pruebas automatizadas la lógica pura del juego: máquinas de estados, reglas de daño, progreso de la misión, colisiones, física y entrada de respaldo.
