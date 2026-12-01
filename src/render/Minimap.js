import * as THREE from 'three';
import vertexShader from './shaders/minimap.vert.glsl?raw';
import fragmentShader from './shaders/minimap.frag.glsl?raw';

/** Capa donde viven los marcadores: solo la cámara del minimapa la ve. */
export const MINIMAP_LAYER = 1;

const MAP_HEIGHT = 150;
const MARGIN = 16;

/**
 * Minimapa circular: una segunda cámara ortográfica cenital dibuja la escena
 * en un render target y ese resultado se pinta, dentro de un círculo, en una
 * esquina del canvas con viewport + scissor, después de la imagen final.
 */
export class Minimap {
  /**
   * @param {object} [o]
   * @param {number} [o.size] Diámetro en píxeles CSS.
   * @param {number} [o.radius] Metros del mundo que cubre el radio del mapa.
   */
  constructor({ size = 190, radius = 34 } = {}) {
    this.size = size;
    this.radius = radius;
    this.camera = new THREE.OrthographicCamera(-radius, radius, radius, -radius, 1, MAP_HEIGHT * 2);
    this.camera.layers.enable(MINIMAP_LAYER);
    this.target = new THREE.WebGLRenderTarget(256, 256, { type: THREE.HalfFloatType });

    this.quadScene = new THREE.Scene();
    this.quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        uniforms: { tMap: { value: this.target.texture } },
        vertexShader,
        fragmentShader,
        // El post-proceso ya escribió profundidad en la pantalla: el mapa se dibuja encima sin probarla
        depthTest: false,
        depthWrite: false,
      })
    );
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);
    this.savedViewport = new THREE.Vector4();
  }

  /**
   * Dibuja el mapa centrado en `center`, con "arriba" = hacia donde mira la cámara del juego.
   * @param {THREE.WebGLRenderer} webgl
   * @param {THREE.Scene} scene
   * @param {{x:number,z:number}} center
   * @param {number} yaw Giro horizontal de la cámara principal.
   */
  render(webgl, scene, center, yaw) {
    this.camera.position.set(center.x, MAP_HEIGHT, center.z);
    this.camera.up.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    this.camera.lookAt(center.x, 0, center.z);

    // La vista cenital reutiliza las sombras ya calculadas y no usa niebla
    const { fog } = scene;
    scene.fog = null;
    webgl.shadowMap.autoUpdate = false;
    webgl.setRenderTarget(this.target);
    webgl.clear();
    webgl.render(scene, this.camera);
    webgl.setRenderTarget(null);
    webgl.shadowMap.autoUpdate = true;
    scene.fog = fog;

    this.drawCircle(webgl);
  }

  /** Pinta el render target en la esquina superior derecha, solo dentro del scissor. */
  drawCircle(webgl) {
    const x = webgl.domElement.clientWidth - MARGIN - this.size;
    const y = webgl.domElement.clientHeight - MARGIN - this.size;
    webgl.getViewport(this.savedViewport);
    const { autoClear } = webgl;
    webgl.autoClear = false;
    webgl.setViewport(x, y, this.size, this.size);
    webgl.setScissor(x, y, this.size, this.size);
    webgl.setScissorTest(true);
    webgl.render(this.quadScene, this.quadCamera);
    webgl.setScissorTest(false);
    webgl.setViewport(this.savedViewport);
    webgl.autoClear = autoClear;
  }

  dispose() {
    this.target.dispose();
    this.quad.geometry.dispose();
    this.quad.material.dispose();
  }
}
