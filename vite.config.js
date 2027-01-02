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

export default defineConfig({
  base: './',
  plugins: [hoistFurnitureMats],
  build: { outDir: 'dist', emptyOutDir: true, target: 'es2020', assetsInlineLimit: 4096 }
});
