# 13. Conclusiones

## 13.1 Logros

El proyecto produjo un videojuego 3D completo, jugable de principio a fin en tres actos, con un menú y una escena final, ejecutado en el navegador sin instalación y construido sobre Three.js, Vite y Vitest. Sus 145 archivos de código suman 12 849 líneas, de las cuales 663 son GLSL escrito para el proyecto en 21 archivos. Cubre los doce elementos de graficación solicitados: modelado, transformaciones, iluminación, texturizado, cámaras y proyecciones, animación, interacción, renderizado en tiempo real, sombras, partículas, colisiones y navegación.

Cada acto se distingue por una técnica central: la cámara ortográfica con render a baja resolución, paleta fija y tubo CRT; la luz que cambia de tarde a noche con sombras, agua y etalonaje; y las luces dinámicas con un holograma, partículas en GPU y física balística. Las 130 pruebas automatizadas fijan el comportamiento de la lógica que sostiene las reglas del juego.

## 13.2 Aprendizajes

El primer aprendizaje es que el pipeline gráfico es una cadena donde el orden importa. El FXAA debe correr después de la conversión a sRGB y no sobre píxeles que deben seguir duros; el etalonaje debe ser posterior al mapeo de tonos; el bloom necesita valores por encima de 1 que los materiales emisivos y la mezcla aditiva producen. Estas dependencias solo se vuelven evidentes al armar la cadena con código propio.

El segundo es el valor de separar la lógica de la presentación. Las máquinas de estados, las reglas de daño y el progreso de la misión, al no depender de Three.js, pudieron probarse en milisegundos y ajustarse con seguridad cuando el juego resultó demasiado difícil.

El tercero es que un efecto debe justificarse por el contexto del juego. El glitch, los apagones y el temblor de cámara funcionan porque se activan en momentos narrativos concretos. El mismo criterio llevó a desactivar la oclusión ambiental en calidad baja y el FXAA en el pixel art.

El cuarto se refiere al método. Dirigir a un asistente de programación exige especificar con precisión, probar lo que se obtiene y rechazar lo que no se entiende. La responsabilidad de entender cada módulo no se delega, y este documento se escribió con ese criterio.

## 13.3 Mejoras posibles

Las mejoras más valiosas serían reemplazar las primitivas por modelos con animación por esqueleto, medir y optimizar el rendimiento en equipos modestos, añadir guardado de progreso, mejorar la navegación con una representación de obstáculos más rica y ampliar la accesibilidad. Se detallan en el capítulo siguiente.
