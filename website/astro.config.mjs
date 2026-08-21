import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://kanapis.example.com',
  i18n: {
    defaultLocale: 'lt',
    locales: ['lt', 'en'],
    prefixDefaultLocale: true,
    routing: {
      prefixDefaultLocale: true,
    },
  },
  output: 'static',
  build: {
    format: 'directory',
  },
  vite: {
    resolve: {
      alias: {
        '@': new URL('./src', import.meta.url).pathname,
      },
    },
  },
});
