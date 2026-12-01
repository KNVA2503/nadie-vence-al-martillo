import * as THREE from 'three';

const W = 160;
const H = 120;
/** Segundos entre apariciones de la cara y lo que dura cada una. */
const FACE_EVERY = 4.2;
const FACE_FOR = 0.55;

/**
 * Pantalla de la tele del menú: estática de ruido que de cuando en cuando se
 * rompe para mostrar, a tirones, la cara furiosa de El Martillo (versión
 * videojuego: piel azul, mullet negro, ojos rojos). Dibuja en un canvas 2D
 * que se usa como textura.
 */
export class TvScreen {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = W;
    this.canvas.height = H;
    this.ctx = this.canvas.getContext('2d');
    this.image = this.ctx.createImageData(W, H);
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.magFilter = THREE.NearestFilter;
    this.time = 0;
    /** Brillo promedio de lo último que se dibujó (0..1), para la luz de la tele. */
    this.brightness = 0.5;
  }

  /** Qué tan visible está la cara en este instante (0 = solo estática, 1 = cara completa). */
  faceAmount() {
    const phase = this.time % FACE_EVERY;
    if (phase > FACE_FOR) return 0;
    // Parpadea: aparece, se corta un instante y vuelve
    const k = phase / FACE_FOR;
    return Math.sin(k * Math.PI) * (Math.sin(this.time * 70) > -0.55 ? 1 : 0.2);
  }

  update(dt) {
    this.time += dt;
    const face = this.faceAmount();
    this.drawStatic(face);
    if (face > 0.05) this.drawFace(face);
    this.texture.needsUpdate = true;
  }

  /** Ruido en tonos de gris azulado, con una banda de barrido que sube lentamente. */
  drawStatic(face) {
    const data = this.image.data;
    const band = ((this.time * 0.35) % 1) * H;
    let sum = 0;
    for (let y = 0; y < H; y++) {
      const row = 0.55 + 0.45 * Math.sin(y * 2.1) * 0.5 + (Math.abs(y - band) < 6 ? 0.45 : 0);
      for (let x = 0; x < W; x++) {
        const v = Math.random() * 215 * row * (1 - face * 0.35);
        const i = (y * W + x) * 4;
        data[i] = v * 0.86;
        data[i + 1] = v * 0.95;
        data[i + 2] = v;
        data[i + 3] = 255;
        sum += v;
      }
    }
    this.ctx.putImageData(this.image, 0, 0);
    this.brightness = sum / (W * H * 255);
  }

  /** Cara de El Martillo con rebanadas desplazadas (glitch horizontal) y tinte rojo. */
  drawFace(amount) {
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha = Math.min(1, amount * 1.2);
    // Pelo (mullet), cuello y camiseta
    ctx.fillStyle = '#0a0a12';
    ctx.fillRect(42, 14, 76, 40);
    ctx.fillRect(34, 40, 22, 62);
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(30, 100, 100, 20);
    // Cara azul
    ctx.fillStyle = '#2f7fe6';
    ctx.fillRect(48, 24, 64, 76);
    ctx.fillStyle = '#1f5fbf';
    ctx.fillRect(48, 88, 64, 12);
    // Cejas enojadas
    ctx.fillStyle = '#0a0a12';
    for (let i = 0; i < 12; i++) {
      ctx.fillRect(54 + i * 2, 44 + i * 0.9, 3, 5);
      ctx.fillRect(104 - i * 2, 44 + i * 0.9, 3, 5);
    }
    // Ojos rojos brillantes
    ctx.fillStyle = '#ff2a2a';
    ctx.fillRect(58, 56, 14, 9);
    ctx.fillRect(88, 56, 14, 9);
    ctx.fillStyle = '#fff4a0';
    ctx.fillRect(63, 59, 4, 4);
    ctx.fillRect(93, 59, 4, 4);
    // Boca gritando con dientes
    ctx.fillStyle = '#12060a';
    ctx.fillRect(62, 78, 36, 14);
    ctx.fillStyle = '#f2f2f2';
    for (let x = 64; x < 96; x += 8) ctx.fillRect(x, 78, 5, 4);
    ctx.restore();

    // Rebanadas desplazadas
    const slices = 3 + Math.floor(amount * 3);
    for (let i = 0; i < slices; i++) {
      const y = Math.floor(Math.random() * (H - 12));
      const h = 3 + Math.floor(Math.random() * 9);
      const shift = Math.floor((Math.random() - 0.5) * 26 * amount);
      ctx.drawImage(this.canvas, 0, y, W, h, shift, y, W, h);
    }
    ctx.fillStyle = `rgba(255, 30, 30, ${0.18 * amount})`;
    ctx.fillRect(0, 0, W, H);
  }

  dispose() {
    this.texture.dispose();
  }
}
