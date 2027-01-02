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

// CC0 Kenney Car Kit: bundled into the build, procedural cars remain as fallback.
const KIT = 'https://raw.githubusercontent.com/autowarefoundation/auto_e2e/75e48cbe0302f60938a88083a0467e656c204b0f/Tools/DataModelConsole/web/public/assets/semantic-occupancy/kenney-car-kit/';
const kenneyVehicles = {
  name: 'kenney-vehicles',
  transformIndexHtml: {
    order: 'pre',
    handler: html => html
      .replace("import * as THREE from 'three';", "$&\nimport { upgradeCars } from '/src/vehicles.js';")
      .replace('setLoadProgress(100,', 'upgradeCars([car,...traffic]);\n$&')
  },
  async generateBundle() {
    for (const file of ['sedan-sports.glb', 'suv-luxury.glb', 'van.glb', 'Textures/colormap.png', 'License.txt']) {
      try {
        const res = await fetch(KIT + file);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        this.emitFile({ type: 'asset', fileName: `assets/vehicles/${file}`, source: new Uint8Array(await res.arrayBuffer()) });
      } catch (error) {
        this.warn(`vehicle asset skipped: ${file} (${error.message})`);
      }
    }
  }
};

export default defineConfig({
  base: './',
  plugins: [hoistFurnitureMats, kenneyVehicles],
  build: { outDir: 'dist', emptyOutDir: true, target: 'es2020', assetsInlineLimit: 4096 }
});
