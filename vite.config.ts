import { defineConfig } from 'vite';

export default defineConfig({
  base: '/effectivesoft-assignment/',
  build: {
    outDir: 'docs',
    emptyOutDir: true
  }
});