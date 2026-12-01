# Uso de Herramientas de IA

Esta sección declara qué herramientas de inteligencia artificial se usaron, para qué, qué produjeron y cuál fue la participación del alumno. Se redactó con el criterio de que el lector pueda distinguir con claridad el trabajo de las herramientas del trabajo humano.

## Herramientas utilizadas

Se usó **Claude Code**, la herramienta de programación asistida de Anthropic [17], con tres modelos de la familia Claude, cada uno para un tipo de tarea. La siguiente tabla resume el reparto.

Tabla: Herramientas de IA, propósito y participación del alumno.

| Herramienta | Propósito | Qué produjo | Qué hizo el alumno |
|---|---|---|---|
| Claude Code con Claude Opus | Planeación y diseño | Propuestas de estructura de módulos, división en actos, decisiones de arquitectura y revisión de alternativas | Definió el tema, el concepto y los requisitos; eligió las tecnologías; aceptó, modificó o rechazó cada propuesta |
| Claude Code con Claude Sonnet | Implementación y redacción | El código fuente de `src/`, los shaders GLSL, las pruebas automatizadas y el texto base de este documento | Dirigió cada etapa con instrucciones concretas, revisó el código y el texto, ejecutó las pruebas, jugó cada versión, pidió correcciones y decidió el equilibrio de la dificultad |
| Claude Code con Claude Haiku | Lectura e inventario | Conteos de archivos y líneas, listas de pruebas, localización de dónde se implementa cada elemento de la rúbrica | Usó esos resultados para contrastar las cifras citadas en el documento con el código y con la salida de las pruebas |

## Alcance del uso

Todo el código del juego y la redacción base de este documento se generaron con asistencia de la IA bajo la dirección del alumno, y fueron revisados por él. No se afirma que el alumno haya escrito a mano cada línea de código ni cada párrafo. La contribución del alumno es de concepción, dirección, revisión, prueba y decisión:

- **Concepto y diseño.** El alumno propuso el tema, el argumento de tres actos y la idea de que cada acto muestre una técnica distinta, y elaboró la lista de requisitos.
- **Elección de tecnologías.** Decidió usar Three.js con Vite y Vitest, y abandonar el motor de la propuesta original.
- **Dirección.** Indicó el orden de desarrollo (primero el Acto 3, que concentra la mecánica principal) y las prioridades de cada etapa.
- **Revisión.** Revisó el código y el texto producidos, con el propósito de poder explicar y defender cada parte.
- **Pruebas manuales.** Jugó el juego, detectó los problemas descritos en el capítulo 11 (dificultad excesiva, clics ignorados, mueble que tapa la cámara, intro oscura) y decidió cómo corregirlos.
- **Decisiones.** Decidió los parámetros de equilibrio, el estilo visual de cada acto y qué recursos incluir y cuáles no.

## Herramienta planeada y no utilizada

La propuesta original contemplaba generar modelos 3D con Tripo AI. Esa herramienta no se utilizó. Los modelos del proyecto se construyeron con primitivas geométricas en código, y no se importó ningún modelo generado por IA.

## Verificación

Para reducir el riesgo de errores de las herramientas, las cifras del documento (versiones, número de archivos y líneas, número de pruebas, parámetros) se tomaron del código fuente y de la salida de `npm test`, y no de la memoria del modelo. Los datos que dependen del equipo del alumno o de pruebas manuales, como los cuadros por segundo, las fechas y el resultado de los casos manuales, se marcaron para que él los complete con valores reales. Las referencias provienen de la lista definida para el documento, se citan en formato IEEE y deben contrastarse contra las fuentes originales antes de la entrega.

Además, se utilizó Gemini (Google) como apoyo adicional para la revisión y el completado del documento. El alumno confirma que su participación fue la descrita en esta sección.
