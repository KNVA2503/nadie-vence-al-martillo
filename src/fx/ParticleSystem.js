import * as THREE from 'three';
import vertexShader from '../render/shaders/particles.vert.glsl?raw';
import fragmentShader from '../render/shaders/particles.frag.glsl?raw';

/** Atributos por partícula: nombre → cantidad de componentes. */
const ATTRIBUTES = {
  aStart: 3,
  aVelocity: 3,
  aBirth: 1,
  aLife: 1,
  aGravity: 1,
  aSize: 1,
  aColor: 3,
  aKind: 1,
};

/**
 * Sistema de partículas en GPU. Cada partícula guarda en atributos su posición
 * inicial, velocidad, instante de nacimiento, vida, gravedad, tamaño y color;
 * el vertex shader calcula su posición, así que todo se dibuja en una sola
 * llamada. Las partículas viven en un búfer circular (ring buffer): al llenarse,
 * las nuevas sobrescriben a las más viejas.
 */
export class ParticleSystem {
  /** @param {number} [capacity] Máximo de partículas simultáneas. */
  constructor(capacity = 6000) {
    this.capacity = capacity;
    this.next = 0;
    this.time = 0;
    this.dirty = false;
    this.viewport = new THREE.Vector2();

    this.geometry = new THREE.BufferGeometry();
    // Three exige el atributo `position`; aquí solo es un relleno (la posición real sale del shader).
    this.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(capacity * 3), 3));
    this.data = {};
    for (const [name, size] of Object.entries(ATTRIBUTES)) {
      const attr = new THREE.BufferAttribute(new Float32Array(capacity * size), size);
      attr.setUsage(THREE.DynamicDrawUsage);
      this.geometry.setAttribute(name, attr);
      this.data[name] = attr;
    }
    // Al inicio todas las partículas están "muertas" (nacen en el futuro lejano).
    this.data.aBirth.array.fill(1e9);
    this.data.aLife.array.fill(1);

    this.material = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uViewportH: { value: 720 } },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    // El tamaño en píxeles depende del alto real del destino (pantalla o render target)
    this.points.onBeforeRender = (renderer) => {
      const target = renderer.getRenderTarget();
      this.material.uniforms.uViewportH.value = target ? target.height : renderer.getDrawingBufferSize(this.viewport).y;
    };
  }

  /**
   * Emite partículas.
   * @param {object} o
   * @param {{x:number,y:number,z:number}} o.position Origen.
   * @param {number} [o.count] Cantidad.
   * @param {number} [o.speed] Rapidez base (cada partícula varía 50–100 %).
   * @param {number} [o.spread] 0 = todas siguen `direction`; 1 = esfera completa.
   * @param {{x:number,y:number,z:number}} [o.direction] Dirección central (por defecto hacia arriba).
   * @param {number} [o.color] Color hex.
   * @param {number} [o.life] Vida en segundos (varía ±25 %).
   * @param {number} [o.gravity] Aceleración vertical (negativa cae).
   * @param {number} [o.size] Tamaño en metros (en chispas, el grosor del trazo).
   * @param {'soft'|'spark'} [o.shape] 'soft': disco suave (humo, polvo); 'spark': trazo alineado con la velocidad, blanco → color → rojo.
   */
  emit({ position, count = 10, speed = 4, spread = 1, direction = { x: 0, y: 1, z: 0 }, color = 0xffffff, life = 0.8, gravity = -9, size = 0.25, shape = 'soft' }) {
    const kind = shape === 'spark' ? 1 : 0;
    const c = new THREE.Color(color);
    const d = this.data;
    for (let n = 0; n < count; n++) {
      const i = this.next;
      this.next = (this.next + 1) % this.capacity;

      // Dirección: mezcla de la dirección central con un vector aleatorio de la esfera
      const u = Math.random() * 2 - 1;
      const phi = Math.random() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      const dx = direction.x * (1 - spread) + r * Math.cos(phi) * spread;
      const dy = direction.y * (1 - spread) + u * spread;
      const dz = direction.z * (1 - spread) + r * Math.sin(phi) * spread;
      const len = Math.hypot(dx, dy, dz) || 1;
      const v = (speed * (0.5 + Math.random() * 0.5)) / len;

      d.aStart.setXYZ(i, position.x, position.y, position.z);
      d.aVelocity.setXYZ(i, dx * v, dy * v, dz * v);
      d.aBirth.setX(i, this.time);
      d.aLife.setX(i, life * (0.75 + Math.random() * 0.5));
      d.aGravity.setX(i, gravity);
      d.aSize.setX(i, size * (0.6 + Math.random() * 0.8));
      d.aColor.setXYZ(i, c.r, c.g, c.b);
      d.aKind.setX(i, kind);
    }
    this.dirty = true;
  }

  /** Avanza el reloj del sistema y sube a la GPU los atributos modificados. */
  update(dt) {
    this.time += dt;
    this.material.uniforms.uTime.value = this.time;
    if (!this.dirty) return;
    for (const attr of Object.values(this.data)) attr.needsUpdate = true;
    this.dirty = false;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
