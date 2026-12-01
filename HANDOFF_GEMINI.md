# Estado final y lo que queda (para Gemini o para ti)

Todo lo técnico quedó hecho con Claude Code. Lo único pendiente son datos que solo tú puedes
dar y la entrega en sí.

## Ya está hecho

| Entregable | Archivo |
|---|---|
| Juego completo (3 actos, menú, final, música) | `src/` — `npm install` y `npm run dev` → http://localhost:5173 |
| Pruebas | `npm test` → 130 pruebas en 12 archivos, todas pasan |
| Documento técnico (95 págs., 77 de contenido) | `docs/documento/Documento_Tecnico_Nadie_Vence_al_Martillo.docx` y `.pdf` |
| Regenerar el documento | `python docs/documento/build_docx.py` y luego `powershell -File docs/documento/_word_update.ps1` (actualiza índices y exporta PDF) |
| Texto fuente del documento | `docs/documento/capitulos/*.md` |
| Figuras y su lista | `docs/documento/figuras/` y `figuras/LISTA.md` |
| Presentación (14 diapositivas con notas) | `docs/presentacion/Presentacion_Nadie_Vence_al_Martillo.pptx` |
| Guion del video (~4:40) | `docs/presentacion/Guion_Video.md` |
| README con evidencias | `README.md` |

## Pendiente (solo tú puedes hacerlo)

1. **Rellenar los `[COMPLETAR]`** (resaltados en amarillo en el Word): programa educativo,
   profesor(a), fechas, cronograma real, navegador/editor usado, resultados de los casos de
   prueba manuales, FPS por acto en calidad alta y baja (F9 cambia la calidad), fecha de consulta
   de referencias, enlace al video. Edita los `.md` en `docs/documento/capitulos/` y regenera, o
   edita directo el Word.
2. **Jugar el juego completo una vez** con teclado y ratón en Chrome para llenar la columna
   "Obtenido" de los casos de prueba y medir FPS.
3. **Firmar las declaraciones** y cotejarlas con el texto oficial de la rúbrica. Ojo: la rúbrica
   pide que la IA sea "apoyo y no sustituto"; en este proyecto la IA generó el código y la
   declaración lo dice con honestidad. Coméntalo con tu profesor(a).
4. **Repositorio en GitHub**, con commits hechos por ti (la rúbrica revisa el historial):
   ```
   git init
   git lfs install
   git add .gitignore .gitattributes README.md package.json package-lock.json vite.config.js index.html
   git commit -m "Configuración inicial del proyecto"
   ```
   Luego commits pequeños por tema (core, render, actos, pruebas, documentación).
5. **Grabar el video** siguiendo el guion (OBS, 1080p, "Elegir acto" para saltar entre actos,
   M silencia la música).
6. **Avisar al profesor(a)** del cambio de Unreal (propuesta) a Three.js y confirmar que puedes
   trabajar solo.
7. **Prepararte para la defensa oral:** debes poder explicar cualquier módulo.

## En qué te puede ayudar Gemini (sin acceso a tu computadora)

- Pegarle un archivo de `src/` y pedirle que te lo explique línea por línea, o que te haga
  preguntas tipo examen sobre él (shaders en `src/render/shaders/`, `BossBrain.js`,
  `Collision.js`, `ParticleSystem.js` son los más probables en la defensa).
- Revisar la redacción de algún capítulo que le pegues, pidiéndole que **mantenga el estilo y
  no invente datos**.
- Si usas Gemini para algo que termine en el documento, agrégalo en
  `capitulos/14b_uso_ia.md` y en la declaración de uso de IA.
