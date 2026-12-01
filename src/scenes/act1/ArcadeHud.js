import * as THREE from 'three';
import { ARCADE_H, ARCADE_W } from '../../render/RetroPipeline.js';
import { drawCentered, drawText, textWidth } from './pixelFont.js';

const WHITE = '#fcfcfc';
const GOLD = '#f8b800';
const RED = '#f83800';
const GREEN = '#00a800';

/**
 * HUD retro dibujado en un canvas de 320x180 que se pega como textura
 * (NearestFilter) sobre un quad a pantalla completa. Se renderiza dentro del
 * mismo objetivo que el juego, así también pasa por el pase de paleta.
 */
export class ArcadeHud {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = ARCADE_W;
    this.canvas.height = ARCADE_H;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.magFilter = THREE.NearestFilter;
    this.texture.minFilter = THREE.NearestFilter;
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.generateMipmaps = false;

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const material = new THREE.MeshBasicMaterial({ map: this.texture, transparent: true, depthTest: false, depthWrite: false });
    this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));
  }

  /**
   * Redibuja el HUD.
   * @param {object} v Estado a mostrar (ver ArcadeGame.hudView).
   */
  draw(v) {
    const { ctx } = this;
    ctx.clearRect(0, 0, ARCADE_W, ARCADE_H);
    this.drawPlayer(v);
    drawText(ctx, 'SCORE', 262, 5, WHITE);
    drawText(ctx, String(v.score).padStart(6, '0'), 262, 12, GOLD);
    if (v.boss) this.drawBoss(v.boss);
    if (v.title) {
      drawCentered(ctx, v.title.line1, 62, GOLD, 4);
      drawCentered(ctx, v.title.line2, 88, WHITE, 2);
    }
    if (v.message) drawCentered(ctx, v.message.text, 40, v.message.color, 2);
    if (v.go) this.drawGo();
    if (v.continueSeconds !== null) {
      drawCentered(ctx, 'CONTINUE?', 50, GOLD, 4);
      drawCentered(ctx, String(v.continueSeconds), 80, WHITE, 8);
      drawCentered(ctx, 'ENTER PARA SEGUIR', 130, WHITE, 1);
    }
    if (v.gameOver) drawCentered(ctx, 'GAME OVER', 78, RED, 4);
    this.texture.needsUpdate = true;
  }

  /** Nombre, barra de salud y vidas del jugador (arriba a la izquierda). */
  drawPlayer({ health, lives }) {
    const { ctx } = this;
    drawText(ctx, 'MORDECAI', 6, 5, WHITE);
    this.bar(5, 12, 62, health, health > 0.3 ? GREEN : RED);
    drawText(ctx, `VIDAS X${lives}`, 6, 22, GOLD);
  }

  /** Barra del jefe (arriba al centro). */
  drawBoss({ name, fraction }) {
    drawCentered(this.ctx, name, 5, WHITE);
    this.bar(100, 12, 120, fraction, RED);
  }

  /** Marco negro + fondo gris + relleno de color (x, y, ancho total). */
  bar(x, y, width, fraction, color) {
    const { ctx } = this;
    ctx.fillStyle = '#000000';
    ctx.fillRect(x, y, width, 7);
    ctx.fillStyle = '#3c3c3c';
    ctx.fillRect(x + 1, y + 1, width - 2, 5);
    ctx.fillStyle = color;
    ctx.fillRect(x + 1, y + 1, Math.round((width - 2) * Math.max(0, fraction)), 5);
  }

  /** "GO >" parpadeante a la derecha cuando se puede avanzar. */
  drawGo() {
    const text = 'GO >';
    drawText(this.ctx, text, ARCADE_W - textWidth(text, 4) - 10, 70, GOLD, 4);
  }

  dispose() {
    this.texture.dispose();
  }
}
