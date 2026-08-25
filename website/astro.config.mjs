// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";
import favicons from "astro-favicons";

export default defineConfig({
  site: 'https://www.kanapis.com',
  output: 'static',
  build: {
    format: 'directory',
    inlineStylesheets: "always",
  },

  i18n: {
    defaultLocale: 'lt',
    locales: ['lt', 'en'],
    routing: {
      prefixDefaultLocale: true,
    },
  },

  fonts: [
    {
      provider: fontProviders.local(),
      name: "Oswald",
      cssVariable: "--font-heading",
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/oswald-medium.woff2"],
            weight: "normal",
            style: "normal",
            display: "swap",
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: "Montserrat",
      cssVariable: "--font-body",
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/montserrat-regular.woff2"],
            weight: "normal",
            style: "normal",
            display: "swap",
          },
        ],
      },
    },
  ],

  integrations: [sitemap(), favicons()],

  vite: {
    resolve: {
      alias: {
        '@': new URL('./src', import.meta.url).pathname,
        '@components': new URL('./src/components', import.meta.url).pathname,
        '@layouts': new URL('./src/layouts', import.meta.url).pathname,
        '@lib': new URL('./src/lib', import.meta.url).pathname,
        '@styles': new URL('./src/styles', import.meta.url).pathname,
        '@assets': new URL('./src/assets', import.meta.url).pathname,
        '@consts': new URL('./src/consts.ts', import.meta.url).pathname,
      },
    },
  },

  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "object-src 'self'",
        "connect-src 'self' https://www.kanapis.com",
        "base-uri 'self'",
        "img-src 'self' https://cdn.sanity.io data:",
        "media-src 'self'",
        "font-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com data:",
        "frame-src 'self' https://www.google.com/",
        "worker-src 'self'",
        "manifest-src 'none'",
        "form-action 'self'",
      ],
    },
  },
});
