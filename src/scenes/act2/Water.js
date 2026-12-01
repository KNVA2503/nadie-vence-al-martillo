import * as THREE from 'three';
import vertexShader from '../../render/shaders/water.vert.glsl?raw';
import fragmentShader from '../../render/shaders/water.frag.glsl?raw';
import { LAYOUT } from './layout.js';

const srgb = (rgb, out) => out.setRGB(rgb[0], rgb[1], rgb[2], THREE.SRGBColorSpace);

/**
 * Agua del lago con shader propio (ver water.vert/frag.glsl). Es una malla
 * plana en XZ que se escala al tamaño de la elipse; el fragment descarta lo
 * que queda fuera. Sigue la hora del día: el cielo que refleja, el brillo del
 * sol o la luna y lo oscuro del agua salen de los parámetros de TimeOfDay.
 */
export class Water {
  constructor() {
    const { x, z, a, b } = LAYOUT.lake;
    const { dock } = LAYOUT;
    const dockEnd = dock.zStart - dock.length;
    this.material = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([
        THREE.UniformsLib.fog,
        {
          uTime: { value: 0 },
          uLight: { value: 1 },
          uDeep: { value: new THREE.Color(0x1d5a9c) },
          uShallow: { value: new THREE.Color(0x4fb4d8) },
          uSkyTop: { value: new THREE.Color() },
          uSkyHorizon: { value: new THREE.Color() },
          uSunDir: { value: new THREE.Vector3(0, 1, 0) },
          uSunColor: { value: new THREE.Color() },
          uDock: { value: new THREE.Vector4(dock.x, (dock.zStart + dockEnd) / 2, dock.halfWidth, dock.length / 2) },
        },
      ]),
      vertexShader,
      fragmentShader,
      fog: true,
    });
    const geometry = new THREE.PlaneGeometry(2, 2, 72, 72);
    geometry.rotateX(-Math.PI / 2);
    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.scale.set(a, 1, b);
    // Un poco sobre la arena de la orilla (y = 0.03) para que los valles de las olas no la dejen ver
    this.mesh.position.set(x, 0.1, z);
    this.mesh.frustumCulled = false;
  }

  /** @param {number} time Segundos. @param {object} sample Salida de sampleTimeOfDay. */
  update(time, sample) {
    const u = this.material.uniforms;
    u.uTime.value = time;
    srgb(sample.skyTop, u.uSkyTop.value);
    srgb(sample.skyHorizon, u.uSkyHorizon.value);
    srgb(sample.sunColor, u.uSunColor.value);
    u.uSunColor.value.multiplyScalar(Math.min(1, sample.sunIntensity * 0.5));
    u.uSunDir.value.set(sample.sunDirection.x, sample.sunDirection.y, sample.sunDirection.z);
    // De noche el agua se oscurece, pero queda lo bastante clara para leer el lago
    u.uLight.value = 1 - 0.7 * sample.stars;
  }
}
