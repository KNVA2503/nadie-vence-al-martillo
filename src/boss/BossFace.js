import * as THREE from 'three';

const W = 256;
const H = 192;

/**
 * Cara animada de El Martillo: se dibuja en un canvas 2D que se usa como
 * textura de la pantalla de la tele que tiene por cabeza.
 */
export class BossFace {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = W;
    this.canvas.height = H;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
  }

  /**
   * @param {'angry'|'stunned'|'dying'} mode Expresión.
   * @param {number} time Tiempo en segundos (para animar la boca y la estática).
   * @param {number} look Hacia dónde mira (-1 izquierda ... 1 derecha).
   */
  draw(mode, time, look) {
    const ctx = this.ctx;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1a4fa0');
    g.addColorStop(1, '#0a1f48');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    if (mode === 'stunned') this.drawStatic();
    else if (mode === 'dying') this.drawDying(time);
    else this.drawAngry(time, look);

    // Líneas de escaneo de la pantalla
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);
    this.texture.needsUpdate = true;
  }

  drawAngry(time, look) {
    const ctx = this.ctx;
    for (const side of [-1, 1]) {
      const cx = W / 2 + side * 52;
      // Ojo blanco con pupila roja que sigue al jugador
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(cx, 78, 30, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e01818';
      ctx.beginPath();
      ctx.arc(cx + look * 12, 82, 12, 0, Math.PI * 2);
      ctx.fill();
      // Ceja gruesa inclinada hacia el centro
      ctx.strokeStyle = '#05070d';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx + side * 36, 36);
      ctx.lineTo(cx - side * 30, 62);
      ctx.stroke();
    }
    // Boca en zigzag que vibra
    const open = 6 + Math.sin(time * 14) * 4;
    ctx.fillStyle = '#05070d';
    ctx.fillRect(58, 130, 140, 30 + open);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) ctx.lineTo(58 + i * 14, 130 + (i % 2) * 16);
    ctx.stroke();
  }

  drawStatic() {
    const ctx = this.ctx;
    for (let i = 0; i < 260; i++) {
      const v = Math.floor(Math.random() * 255);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(Math.random() * W, Math.random() * H, 24, 6);
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('x  x', W / 2, 100);
  }

  drawDying(time) {
    const ctx = this.ctx;
    ctx.fillStyle = Math.sin(time * 40) > 0 ? '#ffffff' : '#7fe6ff';
    ctx.fillRect(0, 0, W, H);
    this.drawStatic();
  }
}
