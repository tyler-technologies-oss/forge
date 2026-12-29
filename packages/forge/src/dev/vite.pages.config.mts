import { defineConfig, mergeConfig } from 'vite';
import baseConfig from './vite.config.mts';

export default mergeConfig(
  baseConfig,
  defineConfig({
    base: './',
    build: {
      outDir: '../../storybook-static/dev',
      emptyOutDir: false,
      rollupOptions: {
        input: { input: 'pages/input/input.html' }
      }
    }
  })
);
