import { defineConfig } from 'vite';

// index.html uses benchWood/furnitureMetal before their const declaration (TDZ crash).
// Move that line above the chunk loop at build time. Safe to delete once index.html is fixed.
const hoistFurnitureMats = {
  name: 'hoist-furniture-mats',
  transformIndexHtml: {
    order: 'pre',
    handler(html) {
      const decl = html.match(/const furnitureDark=[^\n]*\n/)?.[0];
      const marker = '// Chunked instancing:';
      if (!decl || !html.includes(marker)) return html;
      return html.replace(decl, '').replace(marker, () => decl + marker);
    }
  }
};

async function emitRemote(plugin, url, fileName) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    plugin.emitFile({ type: 'asset', fileName, source: new Uint8Array(await res.arrayBuffer()) });
  } catch (error) {
    plugin.warn(`asset skipped: ${fileName} (${error.message})`);
  }
}

const RAW = 'https://raw.githubusercontent.com/';
// CC0 Kenney Car Kit for traffic; procedural cars remain as fallback.
const KIT = RAW + 'autowarefoundation/auto_e2e/75e48cbe0302f60938a88083a0467e656c204b0f/Tools/DataModelConsole/web/public/assets/semantic-occupancy/kenney-car-kit/';
// High-poly player car, CC BY 4.0 (credit required).
const HERO = RAW + 'KhronosGroup/glTF-Sample-Assets/44b6f9bdb08a5b16e92b91857ec3c87de9401dfa/Models/CarConcept/glTF-Binary/CarConcept.glb';
// Poly Haven HDRI (CC0).
const SKY = RAW + 'mrdoob/three.js/r160/examples/textures/equirectangular/blouberg_sunrise_2_1k.hdr';
// ambientCG PBR textures (CC0).
const ASPHALT = RAW + 'HelloClyde/tesla-media-center/9d7cb51cf5ddf3e02fa8d6e1c129168d11af4aae/web/public/textures/city-sample/';
const CONCRETE = RAW + 'luc122c/tank-game/128f1c25d6f562a87f680e7f8413e56bf77e0fe1/public/textures/concrete.webp';

// Korean lane markings, crossings and signals, plus the signal cycle that drives traffic.
const ROADS = 'buildKoreanRoads({scene,city,lineMat,curbMat,edgeLineMat,signalMeshes:[signalPoles,signalHousings,verticalSignalLamps,horizontalSignalLamps],trafficSignals,now:()=>clock});\n';

const vehicles = {
  name: 'pacecity-vehicles',
  transformIndexHtml: {
    order: 'pre',
    handler: html => html
      .replace("import * as THREE from 'three';", "$&\nimport { upgradeCars } from '/src/vehicles.js';\nimport { upgradeHeroCar } from '/src/hero-car.js';\nimport { addHdriSky } from '/src/hdri-sky.js';\nimport { applyRealMaterials } from '/src/materials.js';\nimport { buildKoreanRoads } from '/src/korea-roads.js';")
      .replace('setLoadProgress(100,', 'upgradeCars(traffic);\nupgradeHeroCar(car,renderer);\naddHdriSky(car);\n$&')
      .replace('setLoadProgress(100,', 'applyRealMaterials({roadMat,groundMat,buildingMat,sideMat,curbMat},textureAnisotropy);\n$&')
      .replace('setLoadProgress(100,', () => ROADS + 'setLoadProgress(100,')
      // 32 s cycle: straight, yellow, protected left, yellow for each axis.
      .replace('(clock+s.offset)%20', '(clock+s.offset)%32')
      .replace('const vGreen=phase<8,hGreen=phase>=10&&phase<18;', 'const vGreen=phase<8,hGreen=phase>=16&&phase<24;')
      // Pedestrians must yield to the traffic they actually cross.
      .replace("carsGreen=p.crossingAxis==='x'?p.crossingSignal.horizontalGreen:p.crossingSignal.verticalGreen", "carsGreen=p.crossingAxis==='x'?p.crossingSignal.verticalGreen:p.crossingSignal.horizontalGreen")
      .replace('</body>', '<div style="position:fixed;left:6px;bottom:2px;font:9px sans-serif;color:#fff8;pointer-events:none;z-index:99">Car Concept © Eric Chadwick / DGG, CC BY 4.0</div>\n$&')
  },
  async generateBundle() {
    for (const file of ['sedan-sports.glb', 'suv-luxury.glb', 'van.glb', 'Textures/colormap.png', 'License.txt']) {
      await emitRemote(this, KIT + file, `assets/vehicles/${file}`);
    }
    await emitRemote(this, HERO, 'assets/hero/CarConcept.glb');
    await emitRemote(this, SKY, 'assets/sky/sky.hdr');
    await emitRemote(this, ASPHALT + 'asphalt-color.jpg', 'assets/textures/asphalt-color.jpg');
    await emitRemote(this, ASPHALT + 'asphalt-normalgl.jpg', 'assets/textures/asphalt-normal.jpg');
    await emitRemote(this, ASPHALT + 'asphalt-roughness.jpg', 'assets/textures/asphalt-roughness.jpg');
    await emitRemote(this, CONCRETE, 'assets/textures/concrete.webp');
  }
};

export default defineConfig({
  base: './',
  plugins: [hoistFurnitureMats, vehicles],
  build: { outDir: 'dist', emptyOutDir: true, target: 'es2020', assetsInlineLimit: 4096 }
});
