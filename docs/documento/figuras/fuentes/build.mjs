// Genera los SVG y los convierte a PNG (>= 1600 px de ancho) con Edge headless + playwright-core.
// Uso: PW_DIR=<carpeta con node_modules/playwright-core> node build.mjs d1.mjs d2.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const pw = process.env.PW_DIR;
const { chromium } = await import(pathToFileURL(path.join(pw, 'node_modules/playwright-core/index.mjs')).href);
const files = process.argv.slice(2).length ? process.argv.slice(2) : ['d1.mjs', 'd2.mjs'];
const mods = [];
for (const f of files) if (fs.existsSync(path.join(here, f))) mods.push(await import(pathToFileURL(path.join(here, f)).href));

const jobs = {
  dia_arquitectura: 'arquitectura', dia_flujo_escenas: 'flujoEscenas', dia_fsm_jefe: 'fsmJefe', dia_fsm_enemigos: 'fsmEnemigos',
  dia_pipeline_render: 'pipelineRender', dia_casos_uso: 'casosUso', dia_mapa_parque: 'mapaParque', dia_secciones_arcade: 'seccionesArcade',
};
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true });
for (const [name, fn] of Object.entries(jobs)) {
  if (only && !only.includes(name)) continue;
  const m = mods.find((x) => x[fn]);
  if (!m) continue;
  const svg = m[fn]();
  fs.writeFileSync(path.join(here, name + '.svg'), svg);
  const [w, h] = svg.match(/width="(\d+)" height="(\d+)"/).slice(1).map(Number);
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: w >= 1600 ? 1 : 2 });
  await page.setContent(`<html><body style="margin:0;background:#fff">${svg}</body></html>`);
  await page.screenshot({ path: path.join(here, '..', name + '.png'), clip: { x: 0, y: 0, width: w, height: h } });
  await page.close();
  console.log('ok', name, w, h);
}
await browser.close();
