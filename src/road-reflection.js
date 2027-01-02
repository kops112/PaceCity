import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

const shader = {
  name: 'WetRoadShader',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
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
    varying vec4 vUv;
    varying vec2 vLocal;
    void main() {
      float fade = 1.0 - smoothstep(12.0, 28.0, length(vLocal));
      gl_FragColor = vec4(texture2DProj(tDiffuse, vUv).rgb * color, 0.25 * fade);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
};

// Low-resolution mirror around the player car. It renders the scene a second time.
export function addRoadReflection(root, car) {
  const mirror = new Reflector(new THREE.CircleGeometry(28, 48), {
    shader, color: 0xb8c4cc, textureWidth: 512, textureHeight: 512, clipBias: 0.003
  });
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.y = 0.06;
  mirror.material.transparent = true;
  mirror.material.depthWrite = false;
  root.add(mirror);
  const follow = () => {
    mirror.position.x = car.position.x;
    mirror.position.z = car.position.z;
    requestAnimationFrame(follow);
  };
  follow();
}
