import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist',
    lib: {
      entry: './src/wix/custom-element.ts',
      formats: ['iife'],
      fileName: 'kanapis-configurator.js',
      name: 'KanapisConfigurator',
    },
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/kanapis-configurator.js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
    },
  },
});
