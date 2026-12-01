import { Svg, C, FONT } from './svgkit.mjs';

// ---------- Pipeline de render ----------
export function pipelineRender() {
  const s = new Svg(1800, 1180);
  s.text(900, 46, 'Pipeline de render: pases del Renderer y cadena retro del Acto 1', { size: 30, weight: 700, anchor: 'middle' });
  s.text(900, 78, 'Orden real de los pases en src/render/Renderer.js (EffectComposer) y src/render/RetroPipeline.js', { size: 17, anchor: 'middle', fill: C.mute });

  // ---- Bloque A: Renderer ----
  s.rect(30, 110, 1740, 520, { fill: '#fafbfc', stroke: '#c5ccd3', sw: 1.5, rx: 16 });
  s.text(54, 142, 'A. Renderer.render(scene, camera): se repite cada cuadro con cualquier escena', { size: 21, weight: 700 });
  const w = 300, h = 130, gap = 62;
  const x0 = 70;
  const X = (i) => x0 + i * (w + gap);
  const y1 = 190, y2 = 400;
  s.box(X(0), y1, w, h, '1. RenderPass', { sub: ['Escena 3D → objetivo HalfFloat', 'con textura de profundidad', 'toon + contornos + sombras PCF'], color: C.blue, subSize: 14 });
  s.box(X(1), y1, w, h, '2. AmbientOcclusionPass', { sub: ['AO propio a media resolución', 'solo calidad alta, cámara en', 'perspectiva y look.ao = true'], color: C.violet, subSize: 14, size: 20 });
  s.box(X(2), y1, w, h, '3. UnrealBloomPass', { sub: ['intensidad 0.5, radio 0.45,', 'umbral 0.95', '(0.15 en el Acto 1)'], color: C.amber, subSize: 14 });
  s.box(X(3), y1, w, h, '4. Pases propios', { sub: ['Acto 1: CRTPass + GlitchPass', 'Acto 2: BlackWhitePass + GlitchPass', 'Acto 3: GlitchPass'], color: C.rose, subSize: 14 });
  s.text(X(3) + w / 2, y1 + h + 22, 'se insertan justo antes del OutputPass (espacio lineal HDR)', { size: 13.5, anchor: 'middle', fill: C.mute });
  for (let i = 0; i < 3; i++) s.arrow([[X(i) + w, y1 + h / 2], [X(i + 1), y1 + h / 2]]);
  // Escena -> RenderPass
  s.text(X(0), y1 - 14, 'Escena activa (threeScene) + su cámara', { size: 15, fill: C.mute });

  s.box(X(0), y2, w, h, '5. OutputPass', { sub: ['mapeo de tonos ACES Filmic', '(sin curva en el Acto 1)', 'y conversión a sRGB'], color: C.teal, subSize: 14 });
  s.box(X(1), y2, w, h, '6. GradePass', { sub: ['etalonaje lift / gamma / gain,', 'saturación y viñeta según', 'scene.userData.look.grade'], color: C.green, subSize: 14 });
  s.box(X(2), y2, w, h, '7. FXAA', { sub: ['antialiasing de pantalla', 'solo con cámara en perspectiva', '(apagado en vistas ortográficas)'], color: C.blue, subSize: 14 });
  s.box(X(3), y2, w, h, 'Canvas WebGL', { sub: ['imagen final en pantalla', 'pixelRatio 1.5 (alta) o 1 (baja)'], color: C.gray, subSize: 14 });
  for (let i = 0; i < 3; i++) s.arrow([[X(i) + w, y2 + h / 2], [X(i + 1), y2 + h / 2]]);
  s.text(X(3) + w + 20, y2 + 20, '', {});
  s.box(X(4) - 10, y2 + 4, 250, h - 8, 'renderOverlay', { sub: ['Minimapa (Acto 2):', 'cámara cenital + scissor', 'sobre la imagen final'], color: C.amber, subSize: 14, dash: '7 5' });
  s.arrow([[X(3) + w, y2 + h / 2 + 30], [X(4) - 10, y2 + h / 2 + 30]], { dash: '6 4' });
  // flecha de pases propios a OutputPass (codo)
  s.arrow([[X(3) + w / 2, y1 + h + 30], [X(3) + w / 2, y1 + h + 48]], { head: false });
  s.arrow([[X(3) + w / 2, y1 + h + 48], [X(0) + w / 2, y1 + h + 48], [X(0) + w / 2, y2]]);
  s.text(900, y1 + h + 72, 'los pases habilitados se encadenan; los apagados se omiten (enabled = false)', { size: 14, anchor: 'middle', fill: C.mute });
  s.text(54, 596, 'Calidad alta: AO + sombras completas + pixelRatio ≤ 1.5. Calidad baja (F9, ?quality=low): sin AO, sombras a la mitad por lado y pixelRatio 1.', { size: 15, fill: C.mute });

  // ---- Bloque B: Retro ----
  s.rect(30, 660, 1740, 500, { fill: '#faf8ff', stroke: '#c9bfe8', sw: 1.5, rx: 16 });
  s.text(54, 692, 'B. RetroPipeline (Acto 1): el arcade se dibuja a 320 × 180 antes de entrar al pipeline general', { size: 21, weight: 700 });
  const yb = 730, hb = 110;
  s.box(60, yb, 270, hb, 'Escena del arcade', { sub: ['cámara ortográfica a 30°', '+ escena del HUD (píxeles)'], color: C.violet, subSize: 14 });
  s.box(400, yb, 280, hb, 'sceneTarget', { sub: ['320 × 180, HalfFloat,', 'NearestFilter, con profundidad'], color: C.blue, subSize: 14 });
  s.box(750, yb, 290, hb, 'PaletteDitherPass', { sub: ['25 colores tipo NES,', 'dithering Bayer 4×4', '(DITHER_SPREAD = 0.14)'], color: C.rose, subSize: 14 });
  s.box(1110, yb, 280, hb, 'paletteTarget', { sub: ['320 × 180 cuantizado', '= «texture» del arcade'], color: C.blue, subSize: 14 });
  s.arrow([[330, yb + hb / 2], [400, yb + hb / 2]]);
  s.arrow([[680, yb + hb / 2], [750, yb + hb / 2]]);
  s.arrow([[1040, yb + hb / 2], [1110, yb + hb / 2]]);
  s.text(1425, yb + 36, 'La misma textura sirve a dos vistas:', { size: 16, weight: 700 });
  // dos ramas
  s.arrow([[1250, yb + hb], [1250, yb + 170], [420, yb + 170]]);
  s.arrow([[1250, yb + 170], [1250, yb + 290], [1100, yb + 290]]);
  s.box(60, yb + 150, 360, 130, 'Vista «room» (sala)', { sub: ['la textura es el material de la pantalla', 'de la tele; cámara en perspectiva →', 'pipeline A (con AO, FXAA, etalonaje)', 'senseScreen: average.frag promedia', 'la pantalla y da luz a la sala'], color: C.gray, subSize: 13.5, size: 20 });
  s.box(560, yb + 220, 540, 140, 'Vista «screen» (pantalla completa)', { sub: ['ScreenView: quad ortográfico 16:9 con la textura (sin filtrar)', 'pipeline A con tone mapping apagado: RenderPass → Bloom 0.15', '→ CRTPass (curvatura, barrido de 180 líneas,', 'aberración cromática, viñeta) → GlitchPass → OutputPass', 'FXAA apagado para conservar los píxeles'], color: C.rose, subSize: 13.5, size: 20 });
  s.arrow([[420, yb + 215], [60 + 360, yb + 215]], { head: false });
  s.text(1130, yb + 340, 'Giro del Acto 1: GlitchPass sube de 0.3 a 1.0 sobre la imagen congelada', { size: 14.5, fill: C.mute });
  return s.render();
}

// ---------- Casos de uso ----------
export function casosUso() {
  const s = new Svg(1800, 1100);
  s.text(900, 46, 'Diagrama de casos de uso del jugador', { size: 30, weight: 700, anchor: 'middle' });
  s.text(900, 78, 'Un único actor (Jugador); los casos se derivan de las acciones de Input y de los actos del juego', { size: 17, anchor: 'middle', fill: C.mute });
  // frontera del sistema
  s.rect(360, 110, 1380, 950, { fill: '#fbfcfd', stroke: '#8a949c', sw: 2.4, rx: 18 });
  s.text(390, 148, 'Sistema: Nadie Vence al Martillo (navegador de escritorio)', { size: 20, weight: 700, fill: C.mute });

  const ell = (cx, cy, rx, ry, lines, col = C.blue) => {
    s.add(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${col[0]}" stroke="${col[1]}" stroke-width="2.2"/>`);
    s.text(cx, cy - (lines.length - 1) * 11 + 6, lines, { size: 18, anchor: 'middle', weight: 600, lh: 1.25 });
  };
  // Actor
  const ax = 150, ay = 560;
  s.add(`<circle cx="${ax}" cy="${ay - 70}" r="26" fill="#fff" stroke="${C.ink}" stroke-width="3"/>`);
  s.add(`<path d="M${ax} ${ay - 44} V${ay + 40} M${ax - 50} ${ay - 14} H${ax + 50} M${ax} ${ay + 40} L${ax - 40} ${ay + 110} M${ax} ${ay + 40} L${ax + 40} ${ay + 110}" stroke="${C.ink}" stroke-width="3" fill="none"/>`);
  s.text(ax, ay + 150, 'Jugador', { size: 22, weight: 700, anchor: 'middle' });

  // Casos de uso (posiciones): columna 1 = asociados al actor; columnas 2 y 3 = extensiones
  const P = {
    jugar: [700, 270, 200, 54, ['Jugar un acto', '(Acto 1, 2 o 3)'], C.violet],
    elegir: [700, 390, 190, 44, ['Elegir acto', 'desde el menú'], C.violet],
    mover: [700, 500, 190, 46, ['Moverse, saltar y', 'rodar'], C.blue],
    guia: [700, 610, 200, 46, ['Seguir la guía del', 'objetivo y minimapa'], C.blue],
    pausar: [700, 720, 170, 42, ['Pausar el juego', '(Esc)'], C.gray],
    calidad: [700, 825, 200, 42, ['Cambiar la calidad', 'gráfica (F9)'], C.gray],
    silenciar: [700, 930, 200, 42, ['Silenciar o activar', 'la música (M)'], C.gray],
    combatir: [1180, 200, 150, 44, ['Combatir'], C.rose],
    dialogar: [1180, 330, 170, 46, ['Dialogar con un', 'personaje'], C.green],
    recolectar: [1180, 470, 180, 46, ['Recolectar una', 'parte de la tele'], C.green],
    armar: [1180, 610, 170, 44, ['Armar la tele'], C.green],
    mueble: [1590, 200, 170, 50, ['Agarrar y lanzar', 'un mueble'], C.rose],
  };
  const edge = (k, tx, ty) => { // punto en el borde de la elipse k hacia (tx,ty)
    const [cx, cy, rx, ry] = P[k]; const dx = tx - cx, dy = ty - cy;
    const f = 1 / Math.sqrt((dx / rx) ** 2 + (dy / ry) ** 2);
    return [cx + dx * f, cy + dy * f];
  };
  // 1) líneas (detrás de las elipses)
  const assoc = ['jugar', 'elegir', 'mover', 'guia', 'pausar', 'calidad', 'silenciar'];
  for (const k of assoc) {
    const [ex, ey] = edge(k, ax + 55, ay - 14);
    s.add(`<line x1="${ax + 55}" y1="${ay - 14}" x2="${ex}" y2="${ey}" stroke="#8a949c" stroke-width="1.6"/>`);
  }
  const rels = [['combatir', 'jugar', '«extend»', 'Actos 1 y 3'], ['dialogar', 'jugar', '«extend»', 'Acto 2'], ['recolectar', 'jugar', '«extend»', 'Acto 2'], ['mueble', 'combatir', '«extend»', ''], ['armar', 'recolectar', '«include»', 'requiere las 4 partes']];
  const relLabels = [];
  for (const [f, to, text, sub] of rels) {
    const [fx, fy] = P[f], [tx, ty] = P[to];
    const [sx, sy] = edge(f, tx, ty), [ex, ey] = edge(to, fx, fy);
    s.arrow([[sx, sy], [ex, ey]], { dash: '7 5', marker: 'o', color: '#4a5560', sw: 1.8 });
    relLabels.push([(sx + ex) / 2, (sy + ey) / 2, text, sub]);
  }
  // 2) elipses
  for (const [k, [cx, cy, rx, ry, lines, col]] of Object.entries(P)) ell(cx, cy, rx, ry, lines, col);
  // 3) etiquetas de relación
  relLabels.forEach(([x, y, text, sub], i) => {
    const l = sub ? [text, sub] : [text];
    s.label(x, y - 2 + (i === 0 ? -8 : 0), l, { size: 13.5, fill: '#4a5560', bg: '#ffffffee' });
  });
  s.text(1400, 760, ['Reglas de acceso:', '• Armar la tele solo con', '  las 4 partes (Progress).', '• Hablar y recolectar: Acto 2.', '• Agarrar y lanzar: Actos 1 y 3', '  (E agarra, clic lanza).', '• Pausa: Esc; no durante cinemáticas.'], { size: 14.5, fill: C.mute, lh: 1.35 });
  // leyenda
  s.arrow([[390, 1010], [450, 1010]], { dash: '7 5', marker: 'o', color: '#4a5560', sw: 1.8 });
  s.text(460, 1016, 'dependencia (extend / include)', { size: 14, fill: C.mute });
  s.add(`<line x1="780" y1="1010" x2="840" y2="1010" stroke="#8a949c" stroke-width="1.8"/>`);
  s.text(850, 1016, 'asociación actor – caso de uso', { size: 14, fill: C.mute });
  return s.render();
}

// ---------- Mapa del parque ----------
export function mapaParque() {
  const W = 1800, H = 1290;
  const s = new Svg(W, H);
  const k = 9, ox = 60, oy = 140;
  const px = (x) => ox + (x + 60) * k;
  const pz = (z) => oy + (z + 60) * k;
  s.text(900, 46, 'Mapa del parque del Acto 2 (vista cenital, 120 × 120 m)', { size: 30, weight: 700, anchor: 'middle' });
  s.text(900, 78, 'Coordenadas de src/scenes/act2/layout.js: x crece al este, z al sur (hacia la calle); la casa está en el origen', { size: 17, anchor: 'middle', fill: C.mute });

  // terreno + cerca
  s.rect(px(-60), pz(-60), 120 * k, 120 * k, { fill: '#e8f3df', stroke: '#8a6a3b', sw: 5, rx: 4 });
  s.text(px(-60) + 8, pz(-60) - 8, 'Límite del parque (cerca): x, z ∈ [−60, 60]', { size: 14, fill: C.mute });
  // camino de tierra: indicativo desde spawn hacia el sur (no se dibuja: no está en layout)
  // calle
  s.rect(px(-60), pz(41), 120 * k, 6 * k, { fill: '#d4d8dc', stroke: '#9aa1a8', sw: 1.5, rx: 0 });
  s.add(`<line x1="${px(-60)}" y1="${pz(44)}" x2="${px(60)}" y2="${pz(44)}" stroke="#f2c230" stroke-width="3" stroke-dasharray="26 18"/>`);
  s.text(px(-58), pz(44) + 5, 'Calle (z 41 a 47)', { size: 15, fill: C.mute });
  // lago
  s.add(`<ellipse cx="${px(-8)}" cy="${pz(-42)}" rx="${14 * k}" ry="${9 * k}" fill="#bfe0f5" stroke="#3b88c3" stroke-width="3"/>`);
  s.text(px(-8), pz(-46), 'Lago', { size: 20, weight: 700, anchor: 'middle', fill: '#2a6aa0' });
  s.text(px(-8), pz(-43), 'a = 14 m, b = 9 m', { size: 13, anchor: 'middle', fill: '#2a6aa0' });
  s.rect(px(-8 - 1.2), pz(-40.8), 2.4 * k, 8.4 * k, { fill: '#b98b52', stroke: '#6e4d22', sw: 1.5, rx: 2 });
  s.text(px(-8) + 22, pz(-29.5), 'Muelle', { size: 14, fill: '#6e4d22' });
  // casa
  s.rect(px(-11), pz(-8), 22 * k, 16 * k, { fill: '#f3dfb6', stroke: '#8a6a3b', sw: 3, rx: 3 });
  s.text(px(0), pz(6.6), 'Casa (sala, 22 × 16 m)', { size: 16, weight: 700, anchor: 'middle' });
  // escalera de cajas
  [[19, 21], [17, 19], [15, 17], [13, 15], [11, 13]].forEach(([a, b], i) => {
    s.rect(px(a), pz(-1.5), (b - a) * k, 3 * k, { fill: '#d9a864', stroke: '#8a5a1e', sw: 1.4, rx: 1 });
  });
  s.text(px(21.8), pz(0) - 4, ['Escalera de cajas al techo', '(5 peldaños de 1.4 m)'], { size: 13.5, anchor: 'start', fill: '#8a5a1e' });
  // fuente
  s.add(`<circle cx="${px(-24)}" cy="${pz(20)}" r="${3.3 * k}" fill="#cfe6f7" stroke="#6a8aa5" stroke-width="3"/>`);
  s.add(`<circle cx="${px(-24)}" cy="${pz(20)}" r="${1 * k}" fill="#9cc2dc"/>`);
  s.text(px(-24), pz(20) - 3.3 * k - 8, 'Fuente', { size: 16, weight: 700, anchor: 'middle' });
  // cobertizo
  s.rect(px(-42 - 4), pz(-18 - 3.5), 8 * k, 7 * k, { fill: '#c9a273', stroke: '#6e4d22', sw: 2.5, rx: 2 });
  s.text(px(-42), pz(-18 - 3.5) - 8, 'Cobertizo de Skips', { size: 15, weight: 700, anchor: 'middle' });
  // remolque
  s.rect(px(38 - 5), pz(-22 - 1.7), 10 * k, 3.4 * k, { fill: '#cfd8de', stroke: '#5b6770', sw: 2.5, rx: 2 });
  s.text(px(38), pz(-22 - 1.7) - 8, 'Remolque de Musculoso y Fantasmín', { size: 15, weight: 700, anchor: 'middle' });
  // roca y caja
  s.rect(px(-30 - 2.5), pz(-34 - 2), 5 * k, 4 * k, { fill: '#b7b7b0', stroke: '#6b6b64', sw: 2.2, rx: 8 });
  s.text(px(-30 - 2.5) - 8, pz(-34) + 5, 'Roca', { size: 14, anchor: 'end', fill: '#4a4a44' });
  s.rect(px(-30 - 0.7), pz(-24 - 0.7), 1.4 * k, 1.4 * k, { fill: '#d9a864', stroke: '#8a5a1e', sw: 2, rx: 1 });
  s.text(px(-30) + 18, pz(-24) + 4, 'Caja empujable', { size: 13.5, fill: '#8a5a1e' });
  s.arrow([[px(-30), pz(-24) - 9], [px(-30), pz(-31.5) + 8]], { dash: '6 4', color: '#8a5a1e', sw: 2 });
  // tienda
  s.rect(px(-7), pz(50), 14 * k, 8 * k, { fill: '#f0e3c4', stroke: '#1f3f78', sw: 3, rx: 3 });
  s.text(px(7) + 14, pz(54) + 5, 'Tienda de electrónica (Jimmy)', { size: 16, weight: 700, anchor: 'start' });

  // NPCs
  const npcs = [['Skips', -35, -18, 'start'], ['Papaleta', -24, 26.5, 'middle'], ['Musculoso', 35, -17, 'end'], ['Fantasmín', 40.5, -16.5, 'start'], ['Benson', 6, 14, 'start'], ['Jimmy', 0, 56, 'middle']];
  npcs.forEach(([n, x, z, an]) => {
    s.add(`<circle cx="${px(x)}" cy="${pz(z)}" r="7" fill="#fff" stroke="#b3314f" stroke-width="3"/>`);
    const dx = an === 'start' ? 12 : an === 'end' ? -12 : 0;
    const dy = an === 'middle' ? (z > 40 ? 26 : 24) : 5;
    if (n === 'Jimmy') return;
    s.text(px(x) + dx, pz(z) + dy, n, { size: 14.5, weight: 700, anchor: an, fill: '#b3314f' });
  });
  // jugador y Rigby
  s.add(`<polygon points="${px(0)},${pz(2) - 11} ${px(0) - 9},${pz(2) + 8} ${px(0) + 9},${pz(2) + 8}" fill="#2d5fa8" stroke="#1d3f70" stroke-width="2"/>`);
  s.text(px(0) + 13, pz(2) + 5, 'Inicio (0, 2)', { size: 14, weight: 700, anchor: 'start', fill: '#2d5fa8' });
  // tele
  s.add(`<rect x="${px(0) - 6}" y="${pz(-6) - 5}" width="12" height="10" fill="#444" stroke="#111" stroke-width="1.5"/>`);
  s.text(px(0) + 12, pz(-6) + 5, 'Tele (0, −6)', { size: 13, anchor: 'start', fill: '#222' });

  // partes
  const parts = [['1', 3, -2, 'Antena de conejo', 'techo de la casa, y = 9.3 m'], ['2', -44.2, -19, 'Bulbo', 'dentro del cobertizo'], ['3', 38.5, -14.8, 'Adaptador de cable', 'aparece tras hablar con Fantasmín'], ['4', -30.2, -32.8, 'Perilla de canales', 'sobre la roca (y = 3.6 m)']];
  parts.forEach(([n, x, z]) => {
    s.add(`<polygon points="${px(x)},${pz(z) - 15} ${px(x) + 14},${pz(z)} ${px(x)},${pz(z) + 15} ${px(x) - 14},${pz(z)}" fill="#ffd45c" stroke="#a37400" stroke-width="2.5"/>`);
    s.text(px(x), pz(z) + 6, n, { size: 16, weight: 800, anchor: 'middle' });
  });

  // escala y rosa de los vientos
  const sx = px(-56), sy = pz(56);
  s.add(`<line x1="${sx}" y1="${sy}" x2="${sx + 20 * k}" y2="${sy}" stroke="${C.ink}" stroke-width="4"/><line x1="${sx}" y1="${sy - 6}" x2="${sx}" y2="${sy + 6}" stroke="${C.ink}" stroke-width="3"/><line x1="${sx + 20 * k}" y1="${sy - 6}" x2="${sx + 20 * k}" y2="${sy + 6}" stroke="${C.ink}" stroke-width="3"/>`);
  s.text(sx + 10 * k, sy - 10, '20 m', { size: 15, weight: 700, anchor: 'middle' });
  s.arrow([[px(52), pz(-52) + 44], [px(52), pz(-52)]], { sw: 3 });
  s.text(px(52), pz(-52) - 8, 'N (−z)', { size: 15, weight: 700, anchor: 'middle' });

  // Panel derecho: leyenda y partes
  const lx = 1160;
  s.rect(lx, 130, 610, 1100, { fill: '#fff', stroke: '#c5ccd3', sw: 1.5, rx: 12 });
  s.text(lx + 24, 168, 'Referencias', { size: 22, weight: 700 });
  s.add(`<circle cx="${lx + 40}" cy="205" r="7" fill="#fff" stroke="#b3314f" stroke-width="3"/>`);
  s.text(lx + 60, 211, 'Personaje no jugable (NPC con diálogo)', { size: 16 });
  s.add(`<polygon points="${lx + 40},189 ${lx + 54},204 ${lx + 40},219 ${lx + 26},204" transform="translate(0,48)" fill="#ffd45c" stroke="#a37400" stroke-width="2.5"/>`);
  s.text(lx + 68, 259, 'Parte de la tele (número de recolección)', { size: 16 });
  s.add(`<polygon points="${lx + 40},282 ${lx + 31},301 ${lx + 49},301" fill="#2d5fa8" stroke="#1d3f70" stroke-width="2"/>`);
  s.text(lx + 68, 298, 'Posición inicial del jugador (Rigby aparece en (−2.5, 3.5))', { size: 16 });
  s.add(`<rect x="${lx + 28}" y="322" width="24" height="16" fill="#d9a864" stroke="#8a5a1e" stroke-width="2"/>`);
  s.text(lx + 68, 336, 'Caja empujable y escalera de cajas', { size: 16 });

  s.text(lx + 24, 392, 'Partes de la tele y dónde están', { size: 22, weight: 700 });
  const rows = [
    ['1', 'Antena de conejo', '(3, −2), techo', 'Subir por la escalera de cajas al este de la casa.'],
    ['2', 'Bulbo (tubo de vacío)', '(−44.2, −19)', 'Cobertizo de Skips; él «guarda de todo».'],
    ['3', 'Adaptador de cable', '(38.5, −14.8)', 'Remolque; Fantasmín lo deja caer al hablar con él.'],
    ['4', 'Perilla de canales', '(−30.2, −32.8)', 'Sobre la roca; hay que empujar la caja para alcanzarla.'],
  ];
  rows.forEach((r, i) => {
    const y = 430 + i * 96;
    s.add(`<polygon points="${lx + 40},${y - 4} ${lx + 54},${y + 11} ${lx + 40},${y + 26} ${lx + 26},${y + 11}" fill="#ffd45c" stroke="#a37400" stroke-width="2.5"/>`);
    s.text(lx + 40, y + 17, r[0], { size: 15, weight: 800, anchor: 'middle' });
    s.text(lx + 68, y + 12, r[1] + '  ' + r[2], { size: 17, weight: 700 });
    s.text(lx + 68, y + 36, r[3], { size: 14.5, fill: C.mute });
  });

  s.text(lx + 24, 850, 'Recorrido de la misión', { size: 22, weight: 700 });
  s.text(lx + 24, 884, ['0  Sala: la tele se descompuso.', '1  Pedir ayuda (3 pláticas): Skips, Papaleta, Musculoso,', '    Fantasmín y Benson.', '2  Ir a la tienda de Jimmy (0, 54) al otro lado de la calle.', '3  Conseguir las 4 partes.', '4  Armar la tele en la sala (cerca de (0, −6)).', '5  Quitar la pausa → Acto 3.'], { size: 15, lh: 1.5, fill: C.ink });
  s.text(lx + 24, 1210, 'Árboles, arbustos y pasto (InstancedMesh) no se dibujan aquí.', { size: 13.5, fill: C.mute });
  return s.render();
}

// ---------- Secciones del arcade ----------
export function seccionesArcade() {
  const s = new Svg(1800, 1000);
  s.text(900, 46, 'Secciones del Acto 1 (beat \'em up): calle, callejón y azotea', { size: 30, weight: 700, anchor: 'middle' });
  s.text(900, 78, 'Datos de src/scenes/act1/sections.js; el mundo avanza en X y el carril (Z) mide 4 m de profundidad', { size: 17, anchor: 'middle', fill: C.mute });

  const ux = 15.3, x0 = 80; // px por unidad de mundo
  const X = (u) => x0 + u * ux;
  const lane0 = 260, lz = 50; // y de z = -2 ; px por metro de z
  const Z = (z) => lane0 + (z + 2) * lz;
  const secs = [
    { id: 'ROUND 1', name: 'La calle', a: 0, b: 40, arena: 24, bg: '#dbe3f0', ink: '#2d5fa8', stroke: '#2d5fa8' },
    { id: 'ROUND 2', name: 'El callejón', a: 40, b: 70, arena: 56, bg: '#f3d9d2', ink: '#b3314f', stroke: '#b3314f' },
    { id: 'ROUND 3', name: 'La azotea', a: 70, b: 104, arena: 88, bg: '#dfe5ea', ink: '#5b6770', stroke: '#5b6770' },
  ];
  secs.forEach((q) => {
    s.rect(X(q.a), 170, (q.b - q.a) * ux, 330, { fill: q.bg, stroke: q.stroke, sw: 2.5, rx: 6 });
    s.text(X(q.a) + 14, 200, q.id + ' · ' + q.name, { size: 20, weight: 700, fill: q.ink });
    // ventana de pantalla bloqueada
    s.rect(X(q.arena - 8), 215, 16 * ux, 4 * lz + 60, { fill: '#ffffff', stroke: q.stroke, sw: 2, rx: 4, dash: '8 6', op: 0.55 });
    s.text(X(q.arena), 232, 'pantalla bloqueada (16 m)', { size: 13.5, anchor: 'middle', fill: q.ink });
    // carril
    s.add(`<line x1="${X(q.a)}" y1="${Z(-2)}" x2="${X(q.b)}" y2="${Z(-2)}" stroke="#8a949c" stroke-width="1" stroke-dasharray="3 5"/>`);
    s.add(`<line x1="${X(q.a)}" y1="${Z(2)}" x2="${X(q.b)}" y2="${Z(2)}" stroke="#8a949c" stroke-width="1" stroke-dasharray="3 5"/>`);
    // disparador de bloqueo
    s.add(`<line x1="${X(q.arena - 4)}" y1="244" x2="${X(q.arena - 4)}" y2="${Z(2) + 30}" stroke="${q.stroke}" stroke-width="3"/>`);
    s.text(X(q.arena - 4), 205, '', {});
    // arena X
    s.add(`<line x1="${X(q.arena)}" y1="${Z(2) + 6}" x2="${X(q.arena)}" y2="${Z(2) + 38}" stroke="${q.stroke}" stroke-width="2"/>`);
    s.text(X(q.arena), Z(2) + 54, 'arenaX = ' + q.arena, { size: 14, anchor: 'middle', fill: q.ink, weight: 700 });
    s.text(X(q.arena - 4), Z(2) + 76, 'bloqueo: x = ' + (q.arena - 4), { size: 13, anchor: 'middle', fill: q.ink });
    // escala x
    s.text(X(q.a), 520, 'x = ' + q.a, { size: 13.5, anchor: 'middle', fill: C.mute });
  });
  s.text(X(104), 520, 'x = 104', { size: 13.5, anchor: 'middle', fill: C.mute });
  s.text(X(70), 520 + 0, '', {});
  // inicio de héroes
  s.add(`<circle cx="${X(3)}" cy="${Z(0)}" r="14" fill="#2d5fa8" stroke="#1d3f70" stroke-width="2.5"/>`);
  s.text(X(3), Z(0) + 5, 'M', { size: 15, weight: 800, anchor: 'middle', fill: '#fff' });
  s.add(`<circle cx="${X(1.5)}" cy="${Z(0.8)}" r="12" fill="#8a5a3c" stroke="#4a2f1c" stroke-width="2.5"/>`);
  s.text(X(1.5), Z(0.8) + 5, 'R', { size: 14, weight: 800, anchor: 'middle', fill: '#fff' });
  s.text(X(3), Z(-2) - 12, 'inicio: Mordecai y Rigby', { size: 13, anchor: 'start', fill: '#2d5fa8' });

  // enemigos: icono + flecha de entrada
  const enemy = (u, z, letter, fill, label, side, delay) => {
    s.add(`<circle cx="${X(u)}" cy="${Z(z)}" r="17" fill="${fill}" stroke="#222" stroke-width="2.5"/>`);
    s.text(X(u), Z(z) + 6, letter, { size: 16, weight: 800, anchor: 'middle', fill: '#fff' });
    const x2 = X(u) + (side === 1 ? -50 : 50);
    s.arrow([[X(u) + (side === 1 ? -18 : 18), Z(z)], [x2, Z(z)]], { sw: 2, color: '#444' });
    s.text(X(u), Z(z) + 36, delay + ' s', { size: 12.5, anchor: 'middle', fill: '#444' });
  };
  const HV = 9.5;
  enemy(24 + HV, -1.2, 'T', '#c0392b', '', 1, '0');
  enemy(24 - HV, 1, 'T', '#c0392b', '', -1, '1.2');
  enemy(24 + HV, 0.2, 'T', '#c0392b', '', 1, '2.6');
  enemy(56 + HV, 0, 'B', '#d8307c', '', 1, '0.5');
  enemy(88 + HV, 0, 'H', '#0c0c50', '', 1, '1.5');
  // muebles de la azotea
  const props = [['chair', -5, -1, 'silla'], ['table', -1.5, 1.4, 'mesa'], ['can', 3, -1.4, 'bote'], ['chair', 5.2, 1, 'silla'], ['can', -6.2, 1.3, 'bote']];
  props.forEach(([t, dx, z, n]) => {
    const cx = X(88 + dx), cy = Z(z);
    s.add(`<rect x="${cx - 11}" y="${cy - 11}" width="22" height="22" fill="#d9a864" stroke="#8a5a1e" stroke-width="2.2" rx="3"/>`);
    s.text(cx, cy + 26, n, { size: 12, anchor: 'middle', fill: '#8a5a1e' });
  });
  // fronteras de sección
  [40, 70].forEach((u) => {
    s.add(`<line x1="${X(u)}" y1="170" x2="${X(u)}" y2="${500}" stroke="#222" stroke-width="3"/>`);
  });
  s.text(X(40), 548, 'cruzar xEnd (40) carga la sección 2', { size: 13, anchor: 'middle', fill: C.mute });
  s.text(X(70), 548, 'cruzar xEnd (70) carga la sección 3', { size: 13, anchor: 'middle', fill: C.mute });

  // Leyenda
  s.add(`<circle cx="100" cy="590" r="12" fill="#c0392b" stroke="#222" stroke-width="2"/>`);
  s.text(120, 596, 'T: Triple Maliante', { size: 15 });
  s.add(`<circle cx="320" cy="590" r="12" fill="#d8307c" stroke="#222" stroke-width="2"/>`);
  s.text(340, 596, 'B: Monstruo Rosa Gigante (mini jefe)', { size: 15 });
  s.add(`<circle cx="650" cy="590" r="12" fill="#0c0c50" stroke="#222" stroke-width="2"/>`);
  s.text(670, 596, 'H: El Martillo (versión videojuego)', { size: 15 });
  s.add(`<rect x="940" y="579" width="22" height="22" fill="#d9a864" stroke="#8a5a1e" stroke-width="2" rx="3"/>`);
  s.text(972, 596, 'mueble agarrable (E)', { size: 15 });
  s.text(1170, 596, 'Las flechas indican por qué borde entra cada enemigo; el número es su retardo de aparición.', { size: 13.5, fill: C.mute });

  // Tarjetas por sección
  const cards = [
    { x: 80, c: '#2d5fa8', t: 'Sección 1 · La calle', l: ['xStart 0, xEnd 40, arenaX 24.', 'Tres Triple Maliantes (derecha, izquierda, derecha)', 'con retardos 0, 1.2 y 2.6 s; carriles z = −1.2, 1 y 0.2.', 'Truco: combate básico (golpe, patada y salto).'] },
    { x: 640, c: '#b3314f', t: 'Sección 2 · El callejón', l: ['xStart 40, xEnd 70, arenaX 56.', 'Un Monstruo Rosa Gigante entra por la derecha (0.5 s).', 'Truco: solo cae con una patada baja mientras se agacha', '(windup); cada fallo cuenta para mostrar la pista.'] },
    { x: 1190, c: '#5b6770', t: 'Sección 3 · La azotea', l: ['xStart 70, xEnd 104, arenaX 88.', 'El Martillo entra por la derecha (1.5 s) y tiene 4 golpes.', 'Truco: los puños no le hacen nada; solo los muebles', '(2 sillas, 1 mesa, 2 botes) y queda a 1 golpe → giro.'] },
  ];
  cards.forEach((cd) => {
    s.rect(cd.x, 650, 530, 220, { fill: '#fff', stroke: cd.c, sw: 2.2, rx: 12 });
    s.text(cd.x + 20, 686, cd.t, { size: 21, weight: 700, fill: cd.c });
    s.text(cd.x + 20, 722, cd.l, { size: 15.5, lh: 1.6, fill: C.ink });
  });
  s.text(900, 930, 'Al bloquearse la pantalla (x = arenaX − 4) aparecen los enemigos de la sección; al derrotarlos se abre el paso («GO») hasta xEnd.', { size: 16, anchor: 'middle', fill: C.mute });
  return s.render();
}
