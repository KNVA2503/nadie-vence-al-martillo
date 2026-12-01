import * as THREE from 'three';

/**
 * Imagen que muestra la tele al encender: el juego quedó en pausa justo en la
 * pelea contra el jefe final. Se dibuja en un canvas con colores (el pase de
 * blanco y negro se encarga de quitárselos).
 */
export function pausedGameTexture() {
  const w = 512;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#2a1a5a');
  sky.addColorStop(1, '#d86a3a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#3a8a3a';
  ctx.fillRect(0, 280, w, 104);
  ctx.fillStyle = '#2a6a2a';
  for (let x = 0; x < w; x += 32) ctx.fillRect(x, 280, 16, 16);

  // El Martillo en 8 bits: piel azul, pelo negro, ojos rojos, playera café
  const px = (x, y, wd, ht, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, wd, ht);
  };
  px(300, 96, 112, 36, '#14141a');
  px(310, 124, 92, 80, '#3a7aff');
  px(326, 148, 20, 14, '#ff2a2a');
  px(366, 148, 20, 14, '#ff2a2a');
  px(336, 182, 40, 8, '#14141a');
  px(290, 204, 132, 76, '#7a4a28');
  px(290, 280, 132, 40, '#3a8a3a');

  // Los muebles que lo lastiman: una silla pixelada
  px(110, 230, 70, 12, '#c8a050');
  px(110, 242, 12, 38, '#c8a050');
  px(168, 242, 12, 38, '#c8a050');
  px(110, 170, 12, 60, '#c8a050');

  // Barra de vida casi vacía (a un golpe de ganar)
  px(24, 24, 200, 18, '#000000');
  px(28, 28, 12, 10, '#ff3a3a');
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSA', w / 2, 74);
  ctx.font = 'bold 20px monospace';
  ctx.fillText('NADIE VENCE AL MARTILLO', w / 2, 360);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
