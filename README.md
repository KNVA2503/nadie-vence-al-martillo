# Nadie Vence al Martillo

## Nombre del proyecto

**Nadie Vence al Martillo**: videojuego 3D fan-made para navegador, basado en el episodio *Ira Contra el Televisor* (Un Show Más, T2E8).

## Descripción general

Mordecai y Rigby llevan 20 horas jugando y llegan al jefe final, pero la tele se descompone. Tienen que conseguir otra, repararla con partes viejas y vencer a El Martillo cuando sale de la pantalla. El juego tiene tres actos y cada uno muestra una técnica distinta de graficación por computadora (cámara ortográfica y post-proceso retro, iluminación y sombras, luces dinámicas, partículas y física). El diseño completo está en [`docs/DISENO.md`](docs/DISENO.md).

Estado actual: el **Acto 3** (pelea contra El Martillo en la sala a oscuras) es jugable de principio a fin, con menú de título, pausa, pantalla de derrota y escena final. Los actos 1 y 2 siguen pendientes.

Proyecto final de Graficación por Computadora, Ago–Dic 2026.

## Tecnologías utilizadas

- JavaScript (módulos ES) y [Three.js](https://threejs.org) (WebGL 2)
- [Vite](https://vitejs.dev) como servidor de desarrollo y empaquetador
- GLSL escrito a mano (holograma, partículas, glitch), importado como texto con `?raw`
- [Vitest](https://vitest.dev) para las pruebas unitarias
- Web Audio API (efectos sintetizados) y Gamepad API
- Git y Git LFS para el control de versiones

## Integrantes

- Ramón Alexis Díaz Villegas

## Instalación

1. Instalar [Node.js](https://nodejs.org) 20 o superior, Git y [Git LFS](https://git-lfs.com).
2. Clonar el repositorio y ejecutar `git lfs pull`.
3. Instalar las dependencias:

   ```bash
   npm install
   ```

## Ejecución

```bash
npm run dev     # servidor de desarrollo en http://localhost:5173
npm run build   # versión de producción en dist/
npm test        # pruebas unitarias (Vitest)
```

Abrir `http://localhost:5173` en un navegador de escritorio con WebGL 2 y pulsar **Jugar**.

## Controles

| Acción | Teclado y ratón | Control |
|---|---|---|
| Moverse | W A S D | Stick izquierdo |
| Cámara | Ratón (el primer clic lo captura y no golpea). Sin captura: arrastrar con botón derecho, o Q/R y flechas | Stick derecho |
| Saltar | Espacio | A |
| Rodar (invulnerable un instante) | Shift | B |
| Golpear (al jefe no le hace nada) | Clic izquierdo | X |
| Agarrar un mueble / soltarlo | E | Y |
| Lanzar el mueble que cargas | Clic izquierdo | X |
| Pausa | Esc | Start |

## Evidencias visuales

| | |
|---|---|
| ![Menú principal](docs/documento/figuras/cap_menu.png) | ![Acto 1: arcade con paleta de 8 bits y CRT](docs/documento/figuras/cap_arcade_calle.png) |
| ![Acto 2: el parque al atardecer](docs/documento/figuras/cap_parque_atardecer.png) | ![Acto 2: tele armada en blanco y negro](docs/documento/figuras/cap_tele_bn.png) |
| ![Acto 3: El Martillo sale de la tele](docs/documento/figuras/cap_martillo_intro.png) | ![Acto 3: martillazo con onda expansiva](docs/documento/figuras/cap_martillazo.png) |

Video de demostración: **[COMPLETAR: enlace al video]**

## Uso de herramientas de IA

El código, las pruebas y el texto base de la documentación se generaron con **Claude Code** (Anthropic) bajo la dirección del alumno: Claude Opus para planeación y diseño, Claude Sonnet para implementación y redacción, y Claude Haiku para lectura e inventario de archivos. El alumno concibió el tema, eligió las tecnologías, dirigió cada etapa, revisó los resultados y probó el juego. El detalle está en la sección "Uso de Herramientas de IA" del documento técnico (`docs/documento/`).

Se usó **Claude Code** (Anthropic) como asistente de programación para generar la estructura inicial del proyecto y del Acto 3. Todo el código debe ser revisado y comprendido por el integrante antes de entregarse.

## Créditos y atribución

Proyecto de fans, académico y sin fines de lucro, basado en la serie *Un Show Más* (*Regular Show*) de J.G. Quintel y Cartoon Network. Los personajes, modelos y sonidos del juego son creaciones originales hechas con primitivas y síntesis de audio; no se usan recursos extraídos de la serie. Todos los derechos de la serie pertenecen a sus propietarios.
