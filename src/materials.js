import * as THREE from 'three';

// ambientCG Asphalt012 and Concrete034 (CC0). UVs come from world position, so
// kilometre-long roads and scaled building boxes keep a real-world texel size.
function worldUv(material, metres) {
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      vec4 wp = vec4(position, 1.0);
      vec3 wn = normal;
      #ifdef USE_INSTANCING
        wp = instanceMatrix * wp;
        wn = mat3(instanceMatrix) * wn;
      #endif
      wp = modelMatrix * wp;
      wn = abs(normalize(mat3(modelMatrix) * wn));
      vec2 w = (wn.y > wn.x && wn.y > wn.z) ? wp.xz : (wn.x > wn.z ? wp.zy : wp.xy);
      w /= ${metres.toFixed(1)};
      #ifdef USE_MAP
        vMapUv = w;
      #endif
      #ifdef USE_NORMALMAP
        vNormalMapUv = w;
      #endif
      #ifdef USE_ROUGHNESSMAP
        vRoughnessMapUv = w;
      #endif`);
  };
  material.customProgramCacheKey = () => `world-uv-${metres}`;
  material.needsUpdate = true;
}

export function applyRealMaterials({ roadMat, groundMat, buildingMat, sideMat, curbMat }, anisotropy) {
  const loader = new THREE.TextureLoader();
  const load = async (file, color) => {
    const texture = await loader.loadAsync(`assets/textures/${file}`);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = Math.max(8, anisotropy);
    if (color) texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  };
  Promise.all([load('asphalt-color.jpg', true), load('asphalt-normal.jpg'), load('asphalt-roughness.jpg')])
    .then(([map, normalMap, roughnessMap]) => {
      Object.assign(roadMat, { map, normalMap, roughnessMap, roughness: 1, metalness: 0 });
      roadMat.color.set(0x85888c);
      roadMat.normalScale.set(1.2, 1.2);
      worldUv(roadMat, 4);
    }).catch(error => console.warn('PaceCity asphalt unavailable:', error));
  load('concrete.webp', true).then(map => {
    const normalMap = groundMat.normalMap;
    for (const [material, metres] of [[groundMat, 5], [buildingMat, 7], [sideMat, 4], [curbMat, 2]]) {
      Object.assign(material, { map, normalMap, roughness: 0.92, metalness: 0.02 });
      material.color.set(0xffffff);
      worldUv(material, metres);
    }
  }).catch(error => console.warn('PaceCity concrete unavailable:', error));
}
