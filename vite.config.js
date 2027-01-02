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

// CC0 Kenney Car Kit for traffic; procedural cars remain as fallback.
const KIT = 'https://raw.githubusercontent.com/autowarefoundation/auto_e2e/75e48cbe0302f60938a88083a0467e656c204b0f/Tools/DataModelConsole/web/public/assets/semantic-occupancy/kenney-car-kit/';
// High-poly player car, CC BY 4.0 (credit required).
const HERO = 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/44b6f9bdb08a5b16e92b91857ec3c87de9401dfa/Models/CarConcept/glTF-Binary/CarConcept.glb';
// Poly Haven HDRI (CC0).
const SKY = 'https://raw.githubusercontent.com/mrdoob/three.js/r160/examples/textures/equirectangular/blouberg_sunrise_2_1k.hdr';

const vehicles = {
  name: 'pacecity-vehicles',
  transformIndexHtml: {
    order: 'pre',
    handler: html => html
      .replace("import * as THREE from 'three';", "$&\nimport { upgradeCars } from '/src/vehicles.js';\nimport { upgradeHeroCar } from '/src/hero-car.js';\nimport { addHdriSky } from '/src/hdri-sky.js';")
      .replace('setLoadProgress(100,', 'upgradeCars(traffic);\nupgradeHeroCar(car,renderer);\naddHdriSky(car);\n$&')
      .replace('</body>', '<div style="position:fixed;left:6px;bottom:2px;font:9px sans-serif;color:#fff8;pointer-events:none;z-index:99">Car Concept © Eric Chadwick / DGG, CC BY 4.0</div>\n$&')
  },
  async generateBundle() {
    for (const file of ['sedan-sports.glb', 'suv-luxury.glb', 'van.glb', 'Textures/colormap.png', 'License.txt']) {
      await emitRemote(this, KIT + file, `assets/vehicles/${file}`);
    }
    await emitRemote(this, HERO, 'assets/hero/CarConcept.glb');
    await emitRemote(this, SKY, 'assets/sky/sky.hdr');
  }
};

export default defineConfig({
  base: './',
  plugins: [hoistFurnitureMats, vehicles],
  build: { outDir: 'dist', emptyOutDir: true, target: 'es2020', assetsInlineLimit: 4096 }
});
