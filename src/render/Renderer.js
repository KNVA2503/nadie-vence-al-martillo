import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { AmbientOcclusionPass } from './AmbientOcclusionPass.js';
import { GradePass } from './ColorGrade.js';

const QUALITY_KEY = 'nvm.quality';
/** En calidad baja los mapas de sombra miden la mitad por lado. */
const LOW_SHADOW_SCALE = 0.5;

/**
 * Ajustes visuales que cada escena publica en `threeScene.userData.look`:
 *   - ao: oclusión ambiental (solo en calidad alta).
 *   - grade: etalonaje (ver ColorGrade.js) o null.
 * Sin `look` la escena se dibuja sin AO ni etalonaje.
 */
const NO_LOOK = { ao: false, grade: null };
/** Tamaño original (calidad alta) del mapa de cada luz con sombra. */
const baseShadowSize = new WeakMap();

function initialQuality() {
  try {
    const wanted = new URLSearchParams(window.location.search).get('quality') ?? window.localStorage.getItem(QUALITY_KEY);
    if (wanted === 'low' || wanted === 'high') return wanted;
  } catch {
    // Sin acceso a localStorage (modo privado): se queda en alta
  }
  return 'high';
}

/**
 * Renderizador con post-proceso:
 *   RenderPass → AO → Bloom → [pases propios] → OutputPass → Etalonaje → FXAA.
 *
 * Antialiasing: FXAA al final en vez de MSAA. El MSAA 4x sobre un buffer
 * half-float cuesta ancho de banda en cada cuadro y obligaría a resolver la
 * profundidad que usa el AO; FXAA es un solo pase barato, y como los
 * contornos negros del cel shading son bordes de alto contraste, es justo
 * donde mejor funciona. Corre sobre la imagen ya en sRGB (después del etalonaje).
 *
 * Calidad: 'high' (AO, sombras completas, pixel ratio hasta 1.5) o 'low'
 * (sin AO, sombras a la mitad, pixel ratio 1). Se alterna con F9, con
 * `?quality=low` en la URL o con `setQuality`.
 */
export class Renderer {
  /** @param {HTMLCanvasElement} canvas */
  constructor(canvas) {
    this.webgl = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance' });
    this.webgl.shadowMap.enabled = true;
    // En Three.js reciente PCFShadowMap ya filtra suave; PCFSoftShadowMap está obsoleto
    this.webgl.shadowMap.type = THREE.PCFShadowMap;
    this.webgl.toneMapping = THREE.ACESFilmicToneMapping;
    this.quality = initialQuality();
    this.webgl.setPixelRatio(this.pixelRatio());
    this.size = new THREE.Vector2(window.innerWidth, window.innerHeight);
    /** Escenas cuyos mapas de sombra ya se ajustaron a la calidad actual. */
    this.shadowQuality = new WeakMap();

    // La textura de profundidad la lee el AO (sin MSAA se puede muestrear directo)
    const target = new THREE.WebGLRenderTarget(this.size.x, this.size.y, {
      type: THREE.HalfFloatType,
      depthTexture: new THREE.DepthTexture(this.size.x, this.size.y),
    });
    this.composer = new EffectComposer(this.webgl, target);
    this.renderPass = new RenderPass(null, null);
    this.ao = new AmbientOcclusionPass();
    this.bloom = new UnrealBloomPass(this.size, 0.5, 0.45, 0.95);
    this.outputPass = new OutputPass();
    this.grade = new GradePass();
    this.fxaa = new ShaderPass(FXAAShader);
    for (const pass of [this.renderPass, this.ao, this.bloom, this.outputPass, this.grade, this.fxaa]) this.composer.addPass(pass);
    this.resize(this.size.x, this.size.y);

    window.addEventListener('keydown', (e) => {
      if (e.code === 'F9') this.setQuality(this.quality === 'high' ? 'low' : 'high');
    });
  }

  pixelRatio() {
    return this.quality === 'high' ? Math.min(window.devicePixelRatio, 1.5) : 1;
  }

  /** Cambia entre 'high' y 'low' (se recuerda entre sesiones). */
  setQuality(quality) {
    if (quality === this.quality) return;
    this.quality = quality;
    try {
      window.localStorage.setItem(QUALITY_KEY, quality);
    } catch {
      // Sin almacenamiento: el cambio vale solo para esta sesión
    }
    this.webgl.setPixelRatio(this.pixelRatio());
    this.resize(this.size.x, this.size.y);
  }

  /** Inserta un pase propio antes del OutputPass (en espacio lineal HDR). */
  addPass(pass) {
    this.composer.insertPass(pass, this.composer.passes.indexOf(this.outputPass));
  }

  removePass(pass) {
    this.composer.removePass(pass);
  }

  resize(width, height) {
    this.size.set(width, height);
    this.webgl.setSize(width, height, false);
    this.composer.setPixelRatio(this.webgl.getPixelRatio());
    this.composer.setSize(width, height);
    const pr = this.webgl.getPixelRatio();
    this.fxaa.material.uniforms.resolution.value.set(1 / (width * pr), 1 / (height * pr));
  }

  /** Ajusta el tamaño de los mapas de sombra de la escena a la calidad actual (una vez por cambio). */
  applyShadowQuality(scene) {
    if (this.shadowQuality.get(scene) === this.quality) return;
    this.shadowQuality.set(scene, this.quality);
    scene.traverse((object) => {
      const shadow = object.isLight ? object.shadow : null;
      if (!shadow) return;
      if (!baseShadowSize.has(shadow)) baseShadowSize.set(shadow, shadow.mapSize.clone());
      shadow.mapSize.copy(baseShadowSize.get(shadow)).multiplyScalar(this.quality === 'low' ? LOW_SHADOW_SCALE : 1);
      shadow.map?.dispose();
      shadow.map = null;
    });
  }

  render(scene, camera, dt) {
    const look = scene.userData.look ?? NO_LOOK;
    this.applyShadowQuality(scene);
    this.renderPass.scene = scene;
    this.renderPass.camera = camera;
    this.ao.camera = camera;
    this.ao.enabled = look.ao && this.quality === 'high' && camera.isPerspectiveCamera;
    // Las vistas ortográficas (pantalla del arcade) son pixel art: el FXAA suavizaría los bordes de los píxeles
    this.fxaa.enabled = camera.isPerspectiveCamera;
    this.grade.apply(look.grade);
    this.composer.render(dt);
  }
}
