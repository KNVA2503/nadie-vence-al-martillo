/**
 * Fuente de píxeles 3x5 para el HUD del arcade. Cada glifo son 15 bits
 * (3 columnas x 5 filas, fila por fila). Solo mayúsculas: el texto se
 * normaliza antes de dibujar (sin acentos).
 */

export const GLYPH_W = 3;
export const GLYPH_H = 5;
/** Avance horizontal entre letras (glifo + 1 px). */
export const ADVANCE = GLYPH_W + 1;

const GLYPHS = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110',
  E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101',
  I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
  M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100',
  Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
  Y: '101101010010010', Z: '111001010100111',
  0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
  4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010',
  8: '111101111101111', 9: '111101111001110',
  '!': '010010010000010', '?': '110001010000010', '¡': '010000010010010', ':': '000010000010000',
  '.': '000000000000010', '-': '000000111000000', '>': '100010001010100', '/': '001001010100100',
  ',': '000000000010100', ' ': '000000000000000',
};

/** Mayúsculas sin acentos (Ñ → N). */
export function normalize(text) {
  return text.toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/** Ancho en píxeles del texto a escala 1. */
export function textWidth(text, scale = 1) {
  return Math.max(0, normalize(text).length * ADVANCE - 1) * scale;
}

/**
 * Dibuja texto de píxeles en un contexto 2D.
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} text
 * @param {number} x Esquina superior izquierda (px del objetivo 320x180).
 * @param {number} y
 * @param {string} color
 * @param {number} [scale] Entero: 1 = 3x5 px por letra.
 */
export function drawText(ctx, text, x, y, color, scale = 1) {
  const paint = (ox, oy, fill) => {
    ctx.fillStyle = fill;
    let cx = x + ox;
    for (const ch of normalize(text)) {
      const bits = GLYPHS[ch];
      if (bits) {
        for (let i = 0; i < bits.length; i++) {
          if (bits[i] === '1') ctx.fillRect(cx + (i % GLYPH_W) * scale, y + oy + Math.floor(i / GLYPH_W) * scale, scale, scale);
        }
      }
      cx += ADVANCE * scale;
    }
  };
  paint(scale, scale, '#000000'); // sombra
  paint(0, 0, color);
}

/** Texto centrado horizontalmente en el objetivo de 320 px. */
export function drawCentered(ctx, text, y, color, scale = 1, width = 320) {
  drawText(ctx, text, Math.round((width - textWidth(text, scale)) / 2), y, color, scale);
}
