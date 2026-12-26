import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dedicated build configuration for a 100% self-contained single-file offline Android HTML bundle.
// Uses classic IIFE output (no ES module CORS restrictions on Android file:// or content:// URIs)
// and inlines font/asset files into the stylesheet.
export default defineConfig({
  base: './',
  plugins: [react()],
  publicDir: false,
  build: {
    outDir: 'dist-offline',
    emptyOutDir: true,
    target: 'es2018',
    cssCodeSplit: false,
    assetsInlineLimit: 100 * 1024 * 1024,
    rollupOptions: {
      output: {
        format: 'iife',
        name: 'MolSimAcademyApp',
        inlineDynamicImports: true,
        entryFileNames: 'bundle.js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
});
