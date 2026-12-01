/**
 * Paleta fija de 25 colores estilo NES y cuantización con dithering ordenado
 * Bayer 4x4. Es el espejo en JS de shaders/palette.frag.glsl: sirve de
 * documentación y para probar el algoritmo sin GPU.
 */

export const PALETTE = [
  0x000000, 0x3c3c3c, 0x7c7c7c, 0xbcbcbc, 0xfcfcfc, // grises
  0x0c0c50, 0x0000bc, 0x0078f8, 0x3cbcfc, 0xa4e4fc, // azules
  0x6844fc, 0xd8307c, 0xf8a4c0, // violeta y rosas
  0xa80020, 0xf83800, 0xf8b898, 0xfc9838, 0xf8b800, // rojos, piel, naranja, oro
  0x503000, 0xa05828, // cafés
  0x005800, 0x00a800, 0x58d854, // verdes
  0x008888, 0x004058, // verdes azulados
];

/** Matriz de umbrales Bayer 4x4 (fila por fila). */
export const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Cuánto se desplaza el color por el umbral antes de buscar el más cercano. */
export const DITHER_SPREAD = 0.14;

const toRgb = (hex) => [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
export const PALETTE_RGB = PALETTE.map(toRgb);

/** Índice del color de la paleta más cercano (distancia RGB al cuadrado) a `rgb` (sRGB 0..1). */
export function nearestColor(rgb, palette = PALETTE_RGB) {
  let best = 0;
  let bestDist = Infinity;
  palette.forEach((p, i) => {
    const d = (rgb[0] - p[0]) ** 2 + (rgb[1] - p[1]) ** 2 + (rgb[2] - p[2]) ** 2;
    if (d < bestDist) {
      best = i;
      bestDist = d;
    }
  });
  return best;
}

/** Umbral de Bayer en [-0.5, 0.5) para el píxel (x, y). */
export function bayerThreshold(x, y) {
  return (BAYER4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
}

/** Cuantiza un píxel sRGB (0..1) en (x, y) a la paleta con dithering ordenado. Devuelve el índice. */
export function quantize(rgb, x, y, spread = DITHER_SPREAD, palette = PALETTE_RGB) {
  const t = bayerThreshold(x, y) * spread;
  return nearestColor([rgb[0] + t, rgb[1] + t, rgb[2] + t], palette);
}
