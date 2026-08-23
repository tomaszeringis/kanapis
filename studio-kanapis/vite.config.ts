import { defineConfig } from 'vite';

export default defineConfig({
  optimizeDeps: {
    exclude: ['@sanity/sdk-react'],
  },
  ssr: {
    noExternal: ['@sanity/sdk-react'],
  },
});
