import * as THREE from 'three';

const POOL = 6;
/** Segundos que dura una marca antes de desvanecerse del todo. */
const LIFE = 8;
const SIZE = 6.5;

/** Mancha de quemadura: hollín con grietas de energía y esquirlas, dibujada en un canvas. */
function scorchTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const c = size / 2;

  const soot = ctx.createRadialGradient(c, c, 0, c, c, c);
  soot.addColorStop(0, 'rgba(8,8,14,0.92)');
  soot.addColorStop(0.55, 'rgba(10,10,16,0.7)');
  soot.addColorStop(1, 'rgba(10,10,16,0)');
  ctx.fillStyle = soot;
  ctx.fillRect(0, 0, size, size);

  // Grietas que salen del centro, en tramos quebrados, con un filo de energía
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    let angle = (i / 9) * Math.PI * 2 + Math.random() * 0.4;
    let x = c;
    let y = c;
    const path = [[x, y]];
    for (let step = 0; step < 5; step++) {
      angle += (Math.random() - 0.5) * 0.8;
      const length = 12 + Math.random() * 14;
      x += Math.cos(angle) * length;
      y += Math.sin(angle) * length;
      path.push([x, y]);
    }
    for (const [color, width] of [['rgba(0,0,0,0.9)', 5], ['rgba(120,225,255,0.85)', 1.6]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      path.forEach(([px, py], j) => (j ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.stroke();
    }
  }

  // Esquirlas oscuras alrededor
  ctx.fillStyle = 'rgba(12,10,12,0.95)';
  for (let i = 0; i < 26; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 30 + Math.random() * 90;
    const px = c + Math.cos(angle) * radius;
    const py = c + Math.sin(angle) * radius;
    const s = 2 + Math.random() * 4;
    ctx.beginPath();
    ctx.moveTo(px, py - s);
    ctx.lineTo(px + s, py + s * 0.6);
    ctx.lineTo(px - s * 0.8, py + s * 0.8);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Marcas de martillazo en el piso: unos pocos quads con textura de quemadura
 * que se reciclan (el más viejo se reutiliza) y se desvanecen con el tiempo.
 */
export class ImpactDecals {
  /** @param {THREE.Scene} scene */
  constructor(scene) {
    this.texture = scorchTexture();
    this.geometry = new THREE.PlaneGeometry(1, 1);
    this.decals = Array.from({ length: POOL }, () => {
      const material = new THREE.MeshBasicMaterial({
        map: this.texture,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const mesh = new THREE.Mesh(this.geometry, material);
      mesh.visible = false;
      scene.add(mesh);
      return { mesh, age: Infinity };
    });
  }

  /** Deja una marca en el punto de impacto (a nivel del suelo). */
  spawn(center) {
    const decal = this.decals.reduce((oldest, d) => (d.age > oldest.age ? d : oldest));
    decal.age = 0;
    decal.mesh.visible = true;
    decal.mesh.position.set(center.x, 0.05, center.z);
    // Plano sobre el piso y girado al azar para que no se repita el dibujo
    decal.mesh.rotation.set(-Math.PI / 2, 0, Math.random() * Math.PI * 2);
    decal.mesh.scale.setScalar(SIZE * (0.9 + Math.random() * 0.3));
    decal.mesh.material.opacity = 1;
  }

  update(dt) {
    for (const decal of this.decals) {
      if (!decal.mesh.visible) continue;
      decal.age += dt;
      const fade = THREE.MathUtils.smoothstep(decal.age, LIFE * 0.4, LIFE);
      decal.mesh.material.opacity = 1 - fade;
      if (decal.age >= LIFE) decal.mesh.visible = false;
    }
  }

  /** Quita todas las marcas. */
  clear() {
    for (const decal of this.decals) {
      decal.mesh.visible = false;
      decal.age = Infinity;
    }
  }

  dispose() {
    this.texture.dispose();
    this.geometry.dispose();
    for (const { mesh } of this.decals) mesh.material.dispose();
  }
}
