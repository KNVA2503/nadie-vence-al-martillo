# 14. Trabajo futuro

Las siguientes líneas de trabajo extenderían el proyecto sin cambiar su arquitectura, ya que cada una se apoya en un punto de extensión que existe.

**Modelos glTF y animación por esqueleto.** Reemplazar las primitivas de los personajes por modelos en formato glTF hechos en Blender, o generados con una herramienta de modelado asistido, con animaciones tomadas de una biblioteca como Mixamo y reproducidas con `AnimationMixer`. El diseño original ya contemplaba esta etapa. Los constructores de modelos (`CharacterModels.js`, `NpcModels.js`) están aislados, por lo que podrían sustituirse sin tocar la lógica.

**Navegación con malla.** Incorporar una malla de navegación y búsqueda de rutas con A\* para el compañero, de forma que no dependa del teletransporte cuando un obstáculo cóncavo lo atrape.

**Versión para móviles.** Añadir controles táctiles, adaptar la calidad gráfica automáticamente según el dispositivo y probar el rendimiento en GPU móviles.

**Guardado de progreso.** Persistir el avance de la misión del Acto 2 y los actos completados en el almacenamiento local del navegador.

**Más actos y contenido.** Ampliar la historia con niveles adicionales del arcade, nuevos enemigos y más variantes de la pelea final.

**Accesibilidad.** Permitir reasignar los controles, ofrecer subtítulos y escalas de texto, añadir un modo de reducción de efectos de destello y de temblor, y considerar paletas para personas con daltonismo.

**Medición de rendimiento integrada.** Incorporar un contador de cuadros por segundo y de tiempo de render por pase visible bajo una tecla, para registrar de forma sistemática las mediciones que hoy se hacen a mano.

**Pruebas visuales automatizadas.** Comparar capturas de cada acto contra imágenes de referencia para detectar cambios no deseados en los shaders.
