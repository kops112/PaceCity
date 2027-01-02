import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

// HDRI: Poly Haven "blouberg_sunrise_2" (CC0), mirrored in the three.js repository.
// A camera-centred dome leaves scene.background untouched so the day/night colour still drives it.
export function addHdriSky(car) {
  let root = car;
  while (root.parent) root = root.parent;
  new RGBELoader().load('assets/sky/sky.hdr', texture => {
    const uniforms = { map: { value: texture }, tint: { value: new THREE.Color() }, day: { value: 1 } };
    const dome = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 24), new THREE.ShaderMaterial({
      uniforms, side: THREE.BackSide, depthTest: false, depthWrite: false,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform sampler2D map;
        uniform vec3 tint;
        uniform float day;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          vec2 uv = vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(d.y, -1.0, 1.0)) * 0.31830989 + 0.5);
          float blend = day * smoothstep(0.02, 0.2, d.y);
          gl_FragColor = vec4(mix(tint, texture2D(map, uv).rgb, blend), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    }));
    dome.frustumCulled = false;
    dome.renderOrder = -1000;
    dome.onBeforeRender = (renderer, scene, camera) => {
      dome.position.setFromMatrixPosition(camera.matrixWorld);
      dome.updateMatrixWorld();
      dome.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse, dome.matrixWorld);
      const bg = scene.background;
      if (bg?.isColor) {
        uniforms.tint.value.copy(bg);
        uniforms.day.value = THREE.MathUtils.smoothstep(bg.r * 0.21 + bg.g * 0.72 + bg.b * 0.07, 0.03, 0.3);
      }
    };
    root.add(dome);
  }, undefined, error => console.warn('PaceCity HDRI sky unavailable:', error));
}
