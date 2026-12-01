import { Svg, C } from './svgkit.mjs';

// ---------- Arquitectura de módulos (dependencias leídas de los import de src/) ----------
export function arquitectura() {
  const s = new Svg(1800, 1130);
  s.text(900, 48, 'Arquitectura de módulos de src/ y sus dependencias', { size: 30, weight: 700, anchor: 'middle' });
  s.text(900, 80, 'Una flecha A → B indica que algún archivo de A importa algo de B (derivado de los import del código)', { size: 17, anchor: 'middle', fill: C.mute });

  s.box(780, 110, 240, 64, 'main.js', { sub: 'punto de entrada', color: C.gray });
  s.rect(90, 250, 1620, 190, { fill: C.violet[0], stroke: C.violet[1], sw: 2.4, rx: 14 });
  s.text(116, 284, 'scenes/  (55 archivos, 5 688 líneas)', { size: 24, weight: 700 });
  s.text(116, 310, 'Cada escena implementa enter() / update(dt) / exit()', { size: 16, fill: C.mute });
  const sc = [['MenuScene', 'menu/'], ['Act1Arcade', 'act1/'], ['Act2Park', 'act2/'], ['Act3Living', 'act3/'], ['EndingScene', 'ending/']];
  sc.forEach(([n, d], i) => s.box(116 + i * 316, 335, 290, 80, n, { sub: 'subcarpeta ' + d, color: ['#ffffff', C.violet[1]], size: 20, subSize: 15 }));

  const row2 = 560, h2 = 120;
  s.box(90, row2, 330, h2, 'core/', { sub: ['Game (bucle), Input, Audio, Music,', 'Progress, Objective, TimeOfDay', '9 archivos, 1 007 líneas'], color: C.teal, subSize: 15 });
  s.box(520, row2, 300, h2, 'ui/', { sub: ['HUD, Dialogue, PauseMenu,', 'ObjectiveHUD, Transition', '5 archivos, 346 líneas'], color: C.amber, subSize: 15 });
  s.box(920, row2, 340, h2, 'boss/', { sub: ['MartilloBoss, BossBrain (FSM),', 'EnergyBall, Shockwave, decals', '6 archivos, 857 líneas'], color: C.rose, subSize: 15 });
  s.box(1360, row2, 350, h2, 'fx/', { sub: ['ParticleSystem (GPU), CameraShake,', 'CameraPath, ThrowArc, Easing', '5 archivos, 238 líneas'], color: C.green, subSize: 15 });

  s.box(380, 800, 500, 120, 'entities/', { sub: ['Player, Companion, NPC, FollowCamera, CarryController,', 'ThrowableProp, PropField, modelos de personajes y muebles', '21 archivos, 2 179 líneas'], color: C.blue, subSize: 15 });

  const row4 = 990, h4 = 110;
  s.box(90, row4, 380, h4, 'physics/', { sub: ['Collision (AABB, esfera, cápsula, rayo),', 'Body, Trajectory · 3 archivos, 282 líneas'], color: C.gray, subSize: 15 });
  s.box(700, row4, 420, h4, 'render/', { sub: ['Renderer (EffectComposer), pases propios,', 'shaders GLSL, Minimap · 14 archivos, 846 líneas'], color: C.blue, subSize: 15 });
  s.box(1350, row4, 360, h4, 'data/', { sub: ['diálogos, parámetros del jefe,', 'pistas musicales, muebles · 4 archivos'], color: C.amber, subSize: 15 });

  const g = { color: '#7b8791', sw: 2, marker: 'g', back: true };
  const d = { back: true };
  s.arrow([[900, 174], [900, 250]], d);
  s.arrow([[780, 142], [40, 142], [40, 620], [90, 620]], d);
  s.arrow([[255, 440], [255, 560]], d);
  s.arrow([[670, 440], [670, 560]], d);
  s.arrow([[1090, 440], [1090, 560]], d);
  s.arrow([[1535, 440], [1535, 560]], d);
  s.arrow([[850, 440], [850, 800]], g);
  s.arrow([[60, 440], [60, 1040], [90, 1040]], g);
  s.arrow([[1740, 440], [1740, 1040], [1710, 1040]], g);
  s.arrow([[890, 440], [890, 990]], g);
  s.arrow([[420, 620], [520, 620]], d);
  s.arrow([[330, 680], [330, 960], [740, 960], [740, 990]], g);
  s.arrow([[400, 680], [400, 720], [1400, 720], [1400, 990]], g);
  s.arrow([[960, 680], [960, 740], [760, 740], [760, 800]], d);
  s.arrow([[1000, 680], [1000, 770], [360, 770], [360, 990]], g);
  s.arrow([[1060, 680], [1060, 990]], g);
  s.arrow([[1230, 680], [1230, 860], [1550, 860], [1550, 990]], g);
  s.arrow([[1450, 680], [1450, 750], [1100, 750], [1100, 990]], g);
  s.arrow([[440, 920], [440, 990]], d);
  s.arrow([[800, 920], [800, 990]], d);
  s.arrow([[860, 920], [860, 950], [1380, 950], [1380, 990]], d);

  s.rect(1170, 100, 540, 130, { fill: '#fff', stroke: '#c5ccd3', sw: 1.5, rx: 8 });
  s.text(1190, 128, 'Lectura del diagrama', { size: 17, weight: 700 });
  s.arrow([[1190, 152], [1260, 152]]);
  s.text(1272, 158, 'dependencia entre capas contiguas', { size: 15, fill: C.mute });
  s.arrow([[1190, 182], [1260, 182]], { color: '#7b8791', marker: 'g', sw: 2 });
  s.text(1272, 188, 'dependencia que salta capas', { size: 15, fill: C.mute });
  s.text(1190, 214, 'ui/, render/, physics/ y data/ no importan otros módulos del proyecto.', { size: 14, fill: C.mute });
  return s.render();
}

// ---------- Flujo de escenas ----------
export function flujoEscenas() {
  const s = new Svg(1800, 1000);
  s.text(900, 46, 'Flujo de escenas del juego (Game.switchScene)', { size: 30, weight: 700, anchor: 'middle' });
  s.text(900, 78, 'Cada rectángulo es una escena registrada en main.js; dentro se listan los modos internos de su máquina de estados', { size: 17, anchor: 'middle', fill: C.mute });

  const y = 180, h = 150, w = 250;
  const xs = [55, 415, 775, 1135, 1495];
  const nodes = [
    ['Menú', 'MenuScene', ['Jugar', 'Elegir acto'], C.gray],
    ['Acto 1', 'Act1Arcade', ['couch → dolly → cut → play', 'freeze → glitch → blackout', 'pullback → shout'], C.violet],
    ['Acto 2', 'Act2Park', ['play → assembly', 'ready → unpausing'], C.green],
    ['Acto 3', 'Act3Living', ['intro → fight', 'victory | lost'], C.rose],
    ['Final', 'EndingScene', ['diálogo de Benson', 'créditos → botón «Fin»'], C.amber],
  ];
  nodes.forEach(([t, cls, subs, col], i) => {
    s.rect(xs[i], y, w, h + 60, { fill: col[0], stroke: col[1], sw: 2.6, rx: 16 });
    s.text(xs[i] + w / 2, y + 40, t, { size: 28, weight: 700, anchor: 'middle' });
    s.text(xs[i] + w / 2, y + 68, cls, { size: 16, anchor: 'middle', fill: C.mute, italic: true });
    s.text(xs[i] + w / 2, y + 104, subs, { size: 15, anchor: 'middle', lh: 1.35 });
  });
  const mid = y + 105;
  const hop = (i, l1, l2) => {
    const x0 = xs[i] + w, x1 = xs[i + 1], m = (x0 + x1) / 2;
    s.arrow([[x0, mid - 20], [x1, mid - 20]]);
    s.text(m, mid - 48, l1, { size: 14.5, anchor: 'middle' });
    if (l2) s.text(m, mid - 4, l2, { size: 13, anchor: 'middle', fill: C.mute });
  };
  hop(0, 'Jugar', null);
  hop(1, 'fundido «tv»', 'tras shout');
  hop(2, 'fundido', 'tras unpausing');
  hop(3, 'fundido', 'tras victory');

  const yb = y + h + 60;
  s.arrow([[xs[4] + w / 2, yb], [xs[4] + w / 2, yb + 90], [xs[0] + w / 2, yb + 90], [xs[0] + w / 2, yb]], { color: '#3f8a2e' });
  s.label(900, yb + 82, 'botón «Fin» (EndingScene.showFin)', { size: 16 });

  const yt = y - 60;
  s.arrow([[xs[0] + 70, y], [xs[0] + 70, yt], [xs[1] + 135, yt], [xs[1] + 135, y]], { color: '#2d5fa8' });
  s.arrow([[xs[1] + 135, yt], [xs[2] + 135, yt], [xs[2] + 135, y]], { color: '#2d5fa8' });
  s.arrow([[xs[2] + 135, yt], [xs[3] + 135, yt], [xs[3] + 135, y]], { color: '#2d5fa8' });
  s.label(900, yt - 8, '«Elegir acto»: entrada directa a Acto 1, 2 o 3', { size: 16, fill: '#2d5fa8' });

  // Derrota del Acto 3
  const yd = yb + 150;
  s.rect(xs[3] - 20, yd, 310, 84, { fill: '#fff', stroke: '#b3314f', sw: 2, rx: 12 });
  s.text(xs[3] + 135, yd + 34, '¡Derrotado! (modo lost)', { size: 19, weight: 700, anchor: 'middle' });
  s.text(xs[3] + 135, yd + 62, 'Reintentar · Menú principal', { size: 15, anchor: 'middle', fill: C.mute });
  s.arrow([[xs[3] + 135, y + h + 60], [xs[3] + 135, yd]], { color: '#b3314f', marker: 'r' });
  s.label(xs[3] + 150, yb + 80, 'vida = 0', { size: 14, anchor: 'start', fill: '#b3314f' });
  s.arrow([[xs[3] + 290, yd + 42], [xs[3] + 308, yd + 42], [xs[3] + 308, y + h + 40], [xs[3] + w, y + h + 40]], { color: '#b3314f', marker: 'r' });
  s.label(xs[3] + 320, yd - 14, ['Reintentar:', 'switchScene(act3)'], { size: 14, anchor: 'start', fill: '#b3314f' });
  s.arrow([[xs[3] - 20, yd + 42], [xs[0] + 135, yd + 42], [xs[0] + 135, yb]], { color: '#b3314f', marker: 'r' });
  s.label(700, yd + 34, '«Menú principal»', { size: 14, fill: '#b3314f' });

  // Game over del arcade
  const yg = yb + 270;
  s.rect(xs[1] - 40, yg, 400, 84, { fill: '#fff', stroke: '#6a4fb3', sw: 2, rx: 12 });
  s.text(xs[1] + 160, yg + 34, 'CONTINUE? → GAME OVER (Acto 1)', { size: 18, weight: 700, anchor: 'middle' });
  s.text(xs[1] + 160, yg + 62, 'sin vidas ni continuación → onGameOver', { size: 15, anchor: 'middle', fill: C.mute });
  s.arrow([[xs[1] + 160, y + h + 60], [xs[1] + 160, yg]], { color: '#6a4fb3' });
  s.label(xs[1] + 175, yb + 140, 'vidas = 0', { size: 14, anchor: 'start', fill: '#6a4fb3' });
  s.arrow([[xs[1] - 40, yg + 42], [xs[0] + 60, yg + 42], [xs[0] + 60, yb]], { color: '#6a4fb3' });
  s.label(200, yg + 34, 'regresa al Menú', { size: 14, fill: '#6a4fb3' });

  s.rect(1065, 800, 645, 130, { fill: '#fff', stroke: '#c5ccd3', sw: 1.5, rx: 8, dash: '6 5' });
  s.text(1085, 832, 'Pausa (Esc) dentro de los actos', { size: 18, weight: 700 });
  s.text(1085, 860, ['Continuar regresa a la escena; «Menú principal» llama a', "switchScene('menu'). En el Acto 1 solo se pausa durante el", 'modo play; en el Acto 3 no se pausa tras ser derrotado.'], { size: 15, fill: C.mute, lh: 1.3 });
  return s.render();
}

// ---------- FSM del jefe ----------
export function fsmJefe() {
  const s = new Svg(1800, 1020);
  s.text(900, 46, 'Máquina de estados de El Martillo (src/boss/BossBrain.js)', { size: 30, weight: 700, anchor: 'middle' });
  s.text(900, 78, 'Lógica pura sin Three.js; el cuerpo 3D lee state, phase y stateTime y reacciona a los eventos de drainEvents()', { size: 17, anchor: 'middle', fill: C.mute });

  s.rect(420, 130, 1210, 640, { fill: '#fafbfc', stroke: '#9aa5ae', sw: 2, rx: 18, dash: '9 6' });
  s.text(440, 160, 'Estados activos (un mueble los aturde)', { size: 18, weight: 700, fill: C.mute });

  s.box(50, 405, 230, 90, 'idle', { sub: 'jefe dormido (intro)', color: C.gray });
  s.box(470, 405, 230, 90, 'chase', { sub: 'persigue al jugador', color: C.blue });
  s.box(930, 170, 270, 100, 'slam', { sub: 'martillazo · preparación 1.1 s · total 1.9 s', color: C.rose, subSize: 14 });
  s.box(930, 400, 270, 100, 'energyBall', { sub: 'bola de energía · 0.9 s · total 1.6 s', color: C.rose, subSize: 14 });
  s.box(930, 630, 270, 100, 'sweep', { sub: 'barrido · preparación 0.7 s · total 1.2 s', color: C.rose, subSize: 14 });
  s.box(1380, 405, 230, 90, 'recover', { sub: 'indefenso 2.2 s ÷ velocidad', color: C.amber });
  s.box(560, 850, 260, 96, 'stunned', { sub: 'aturdido 1.8 s', color: C.violet });
  s.box(1330, 850, 260, 96, 'dead', { sub: 'el holograma estalla', color: C.gray, sw: 4 });

  s.arrow([[280, 450], [470, 450]]); s.label(375, 432, 'wake()', { size: 15 });
  s.arrow([[700, 440], [800, 440], [800, 220], [930, 220]]);
  s.arrow([[700, 450], [930, 450]]);
  s.arrow([[700, 460], [800, 460], [800, 680], [930, 680]]);
  s.label(815, 330, ['enfriamiento ≤ 0', 'pickAttack(distancia)'], { size: 14, anchor: 'start' });
  s.arrow([[1200, 220], [1290, 220], [1290, 430], [1380, 430]]);
  s.arrow([[1200, 450], [1380, 450]]);
  s.arrow([[1200, 680], [1290, 680], [1290, 470], [1380, 470]]);
  s.label(1300, 330, ['tiempo ≥ total', '(el evento sale al', 'acabar la preparación)'], { size: 14, anchor: 'start' });
  s.arrow([[1495, 495], [1495, 580], [585, 580], [585, 495]]);
  s.label(1040, 572, 'tiempo ≥ 2.2 s ÷ velocidadDeFase  (enfriamiento = 3.6 s ÷ velocidadDeFase)', { size: 15 });
  s.arrow([[690, 770], [690, 850]], { color: '#6a4fb3' });
  s.label(706, 812, 'takeDamage(mueble), sin inmunidad', { size: 15, anchor: 'start', fill: '#6a4fb3' });
  s.arrow([[560, 898], [470, 898], [470, 540], [510, 540], [510, 495]], { color: '#6a4fb3' });
  s.label(482, 650, ['tiempo ≥ 1.8 s', '(+3 s de inmunidad)'], { size: 14, anchor: 'start', fill: '#6a4fb3' });
  s.arrow([[1460, 770], [1460, 850]], { color: '#b3314f', marker: 'r' });
  s.label(1476, 812, 'vida = 0', { size: 15, anchor: 'start', fill: '#b3314f' });

  s.rect(50, 540, 360, 160, { fill: '#fff', stroke: '#c5ccd3', sw: 1.5, rx: 8 });
  s.text(66, 568, 'Fases (vida máxima 300)', { size: 16, weight: 700 });
  s.text(66, 596, ['Fase 1: vida > 66 %, velocidad ×1', 'Fase 2: ≤ 66 %, ×1.25, llegan los amigos', 'Fase 3: ≤ 33 %, ×1.55, bolas triples', 'y la casa parpadea (evento «phase»)'], { size: 14.5, lh: 1.5, fill: C.ink });
  s.rect(50, 720, 360, 200, { fill: '#fff', stroke: '#c5ccd3', sw: 1.5, rx: 8 });
  s.text(66, 748, 'pickAttack según distancia', { size: 16, weight: 700 });
  s.text(66, 776, ['< 5 m: 55 % barrido, 45 % martillazo', '5 a 12 m: 45 % martillazo, 55 % bola', '> 12 m: 80 % bola, 20 % martillazo'], { size: 14.5, fill: C.ink, lh: 1.5 });
  s.text(66, 866, ['La preparación se telegrafía con un', 'círculo rojo en el piso.'], { size: 13.5, fill: C.mute });
  return s.render();
}

// ---------- FSM de enemigos ----------
export function fsmEnemigos() {
  const s = new Svg(1800, 1000);
  s.text(900, 46, 'Máquina de estados de los enemigos del arcade (src/scenes/act1/enemyFsm.js)', { size: 30, weight: 700, anchor: 'middle' });
  s.text(900, 78, 'Misma FSM para los Triple Maliantes, el Monstruo Rosa y El Martillo; solo cambian los parámetros de ENEMIES', { size: 17, anchor: 'middle', fill: C.mute });

  s.rect(40, 120, 1720, 330, { fill: '#fafbfc', stroke: '#9aa5ae', sw: 2, rx: 18, dash: '9 6' });
  s.text(60, 152, 'Estados vulnerables (reciben golpes): approach, windup, attack, recover y hitstun', { size: 18, weight: 700, fill: C.mute });
  const y1 = 215, w = 250, h = 100;
  const X = [90, 500, 910, 1320];
  s.box(X[0], y1, w, h, 'approach', { sub: 'camina hacia el héroe', color: C.blue });
  s.box(X[1], y1, w, h, 'windup', { sub: 'telegrafía el golpe', color: C.amber });
  s.box(X[2], y1, w, h, 'attack', { sub: 'lastima en [hitStart, hitEnd]', color: C.rose, subSize: 14 });
  s.box(X[3], y1, w, h, 'recover', { sub: 'queda expuesto', color: C.teal });
  s.arrow([[X[0] + w, y1 + 50], [X[1], y1 + 50]]); s.label((X[0] + w + X[1]) / 2, y1 + 30, ['en rango y', 'enfriamiento ≤ 0'], { size: 14 });
  s.arrow([[X[1] + w, y1 + 50], [X[2], y1 + 50]]); s.label((X[1] + w + X[2]) / 2, y1 + 38, 'timer ≤ 0', { size: 14 });
  s.arrow([[X[2] + w, y1 + 50], [X[3], y1 + 50]]); s.label((X[2] + w + X[3]) / 2, y1 + 38, 'timer ≤ 0', { size: 14 });
  s.arrow([[X[3] + w / 2, y1 + h], [X[3] + w / 2, y1 + 140], [X[0] + w / 2, y1 + 140], [X[0] + w / 2, y1 + h]]);
  s.label(900, y1 + 134, 'resume(): timer ≤ 0 → vuelve a acercarse tras una pausa aleatoria (0.7 a 1.3 × cooldown)', { size: 15 });

  const y2 = 600;
  s.box(300, y2, 250, 100, 'hitstun', { sub: 'aturdido breve', color: C.violet });
  s.box(700, y2, 250, 100, 'knockback', { sub: 'sale volando', color: C.rose });
  s.box(1100, y2, 250, 100, 'knockdown', { sub: 'yace en el piso', color: C.rose });
  s.box(1500, y2, 220, 100, 'dead', { sub: 'parpadea y se quita', color: C.gray, sw: 4, subSize: 14 });
  s.arrow([[425, 450], [425, 600]], { color: '#6a4fb3' });
  s.label(436, 490, ['golpe no letal', '(combo < límite)'], { size: 14, anchor: 'start', fill: '#6a4fb3' });
  s.arrow([[825, 450], [825, 600]], { color: '#b3314f', marker: 'r' });
  s.label(836, 490, ['golpe con vida 0, patada o mueble (knockdown)', 'o combo ≥ comboLimit'], { size: 14, anchor: 'start', fill: '#b3314f' });
  s.arrow([[300, 650], [130, 650], [130, 315]], { color: '#6a4fb3' });
  s.label(140, 690, 'timer ≤ 0 → approach', { size: 14, anchor: 'start', fill: '#6a4fb3' });
  s.arrow([[950, 650], [1100, 650]]); s.label(1025, 636, 'timer ≤ 0', { size: 14 });
  s.arrow([[1225, 600], [1225, 560], [310, 560], [310, 315]], { color: '#1f8a7d' });
  s.label(1000, 554, 'timer ≤ 0 y vida > 0 → resume()', { size: 15, fill: '#1f8a7d' });
  s.arrow([[1350, 650], [1500, 650]], { color: '#b3314f', marker: 'r' }); s.label(1425, 632, ['timer ≤ 0', 'y vida = 0'], { size: 14, fill: '#b3314f' });
  s.arrow([[1610, 700], [1610, 790]], { color: '#8a949c', marker: 'g' });
  s.box(1500, 790, 220, 60, 'removed = true', { color: C.gray, size: 17, titleWeight: 600 });
  s.label(1626, 752, 'timer ≤ 0', { size: 14, anchor: 'start' });

  s.rect(60, 790, 1330, 170, { fill: '#fff', stroke: '#c5ccd3', sw: 1.5, rx: 8 });
  s.text(80, 820, 'Parámetros por enemigo (params.js, en segundos)', { size: 16, weight: 700 });
  const cols = [80, 360, 460, 580, 700, 830, 990];
  const head = ['Enemigo', 'Vida', 'windup', 'attack', 'recover', 'knockdown', 'límite de combo'];
  head.forEach((t, i) => s.text(cols[i], 850, t, { size: 15, weight: 700, fill: C.mute }));
  const rows = [['Triple Maliante (thug)', '3', '0.5', '0.3', '0.6', '0.8', '3'], ['Monstruo Rosa (miniBoss)', '3', '1.4', '0.45', '0.9', '1.4', '99'], ['El Martillo (martillo)', '999*', '1.0', '0.4', '1.1', '2.2', '999']];
  rows.forEach((r, j) => r.forEach((t, i) => s.text(cols[i], 880 + j * 24, t, { size: 15 })));
  s.text(80, 950, '* La salud real de El Martillo vive en MartilloHealth (4 golpes de mueble); la FSM nunca lo mata.', { size: 13.5, fill: C.mute });
  return s.render();
}
