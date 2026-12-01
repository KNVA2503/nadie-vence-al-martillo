import * as THREE from 'three';
import { FullScreenQuad, Pass } from 'three/addons/postprocessing/Pass.js';
import vertexShader from './shaders/glitch.vert.glsl?raw';
import aoShader from './shaders/ao.frag.glsl?raw';
import compositeShader from './shaders/ao-composite.frag.glsl?raw';

const KERNEL_SIZE = 12;

/** Muestras en el hemisferio +Z, más densas cerca del origen (determinista, sin Math.random). */
function kernelSource() {
  const samples = [];
  for (let i = 0; i < KERNEL_SIZE; i++) {
    // Secuencia de baja discrepancia (Halton base 2 y 3) para repartir las direcciones
    const u = halton(i + 1, 2);
    const v = halton(i + 1, 3);
    const phi = u * Math.PI * 2;
    const cosTheta = Math.sqrt(1 - v);
    const sinTheta = Math.sqrt(v);
    const scale = THREE.MathUtils.lerp(0.2, 1, ((i + 1) / KERNEL_SIZE) ** 2);
    samples.push(`vec3(${(Math.cos(phi) * sinTheta * scale).toFixed(4)}, ${(Math.sin(phi) * sinTheta * scale).toFixed(4)}, ${(cosTheta * scale).toFixed(4)})`);
  }
  return `#define KERNEL_SIZE ${KERNEL_SIZE}\nconst vec3 KERNEL[KERNEL_SIZE] = vec3[KERNEL_SIZE](${samples.join(', ')});\n`;
}

function halton(index, base) {
  let f = 1;
  let r = 0;
  for (let i = index; i > 0; i = Math.floor(i / base)) {
    f /= base;
    r += f * (i % base);
  }
  return r;
}

/**
 * Oclusión ambiental a media resolución sobre el buffer de profundidad del
 * composer (el RenderTarget debe traer `depthTexture`). Oscurece rincones y
 * la base de objetos para dar contacto entre piezas sin segunda pasada de
 * la escena. Se coloca justo después del RenderPass.
 */
export class AmbientOcclusionPass extends Pass {
  constructor() {
    super();
    /** Cámara con la que se dibujó la escena (la fija Renderer cada cuadro). */
    this.camera = null;
    this.aoTarget = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
    this.quad = new FullScreenQuad(null);
    this.aoMaterial = new THREE.ShaderMaterial({
      uniforms: {
        tDepth: { value: null },
        uProj: { value: new THREE.Matrix4() },
        uInvProj: { value: new THREE.Matrix4() },
        uTexel: { value: new THREE.Vector2() },
        uRadius: { value: 1.3 },
        uBias: { value: 0.04 },
      },
      vertexShader,
      fragmentShader: kernelSource() + aoShader,
      depthTest: false,
      depthWrite: false,
    });
    this.compositeMaterial = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
        tAO: { value: this.aoTarget.texture },
        tDepth: { value: null },
        uAoTexel: { value: new THREE.Vector2() },
        uIntensity: { value: 1 },
        uNear: { value: 0.1 },
        uFar: { value: 100 },
      },
      vertexShader,
      fragmentShader: compositeShader,
      depthTest: false,
      depthWrite: false,
    });
  }

  setSize(width, height) {
    const w = Math.max(1, width >> 1);
    const h = Math.max(1, height >> 1);
    this.aoTarget.setSize(w, h);
    this.aoMaterial.uniforms.uTexel.value.set(1 / width, 1 / height);
    this.compositeMaterial.uniforms.uAoTexel.value.set(1 / w, 1 / h);
  }

  render(renderer, writeBuffer, readBuffer) {
    const { camera } = this;
    const ao = this.aoMaterial.uniforms;
    ao.tDepth.value = readBuffer.depthTexture;
    ao.uProj.value.copy(camera.projectionMatrix);
    ao.uInvProj.value.copy(camera.projectionMatrixInverse);
    renderer.setRenderTarget(this.aoTarget);
    this.quad.material = this.aoMaterial;
    this.quad.render(renderer);

    const c = this.compositeMaterial.uniforms;
    c.tDiffuse.value = readBuffer.texture;
    c.tDepth.value = readBuffer.depthTexture;
    c.uNear.value = camera.near;
    c.uFar.value = camera.far;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.quad.material = this.compositeMaterial;
    this.quad.render(renderer);
  }

  dispose() {
    this.aoTarget.dispose();
    this.aoMaterial.dispose();
    this.compositeMaterial.dispose();
    this.quad.dispose();
  }
}
