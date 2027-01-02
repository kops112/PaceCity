import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

const shader = {
  name: 'SeaReflectionShader',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, strength: { value: 0 } },
  vertexShader: `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec2 vLocal;
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      vLocal = position.xy;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    uniform vec3 color;
    uniform sampler2D tDiffuse;
    uniform float strength;
    varying vec4 vUv;
    varying vec2 vLocal;
    void main() {
      vec4 uv = vUv;
      uv.xy += vec2(sin(vLocal.y * 0.35), cos(vLocal.x * 0.27)) * 0.004 * uv.w;
      gl_FragColor = vec4(texture2DProj(tDiffuse, uv).rgb * color, strength);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
};

// Planar reflection on the sea only (the ocean plane in index.html sits at y = -0.3).
export function addRoadReflection(root) {
  const size = 2 * 990 + 1800;
  const mirror = new Reflector(new THREE.PlaneGeometry(size, size), {
    shader, color: 0x9fc4d4, textureWidth: 512, textureHeight: 512, clipBias: 0.003
  });
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.y = -0.28;
  Object.assign(mirror.material, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
  const renderMirror = mirror.onBeforeRender;
  mirror.onBeforeRender = function (renderer, scene, camera) {
    // Skip the extra render pass while the camera is far from the coast.
    const nearSea = Math.max(Math.abs(camera.position.x), Math.abs(camera.position.z)) > 800;
    mirror.material.uniforms.strength.value = nearSea ? 0.35 : 0;
    if (nearSea) renderMirror.call(this, renderer, scene, camera);
  };
  root.add(mirror);
}
