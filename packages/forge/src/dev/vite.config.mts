import { defineConfig } from 'vite';
import { ViteEjsPlugin } from 'vite-plugin-ejs';
import ViteFullReload from 'vite-plugin-full-reload';
import ViteInlineForgeHtml from '../../plugins/vite/vite-inline-forge-html.ts';
import ViteTransformForgeInlineStyleImports from '../../plugins/vite/vite-inline-forge-style-import.ts';
import { FORGE_LABS_ALIASES } from '../../plugins/vite/forge-labs-aliases.ts';

export default defineConfig({
  server: {
    open: true,
    strictPort: false,
    port: 3450
  },
  resolve: {
    tsconfigPaths: true,
    alias: FORGE_LABS_ALIASES
  },
  plugins: [
    ViteInlineForgeHtml,
    ViteTransformForgeInlineStyleImports,
    ViteEjsPlugin({
      site: {
        title: 'Tyler Forge™ Dev'
      }
    }),
    ViteFullReload(['./**/*.ejs'])
  ]
});
