import { defineConfig } from 'vite';

export default defineConfig(({ command }) => ({
  // GitHub Pages serves this project from /The-Beacon-Remembers/.
  // Use relative base in dev for convenience; use the repo base for production builds.
  base: command === 'build' ? '/The-Beacon-Remembers/' : './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    chunkSizeWarningLimit: 1800
  },
  server: {
    port: 5173,
    host: true
  },
  preview: {
    port: 4173,
    host: true
  }
}));
