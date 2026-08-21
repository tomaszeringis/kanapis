import { defineConfig } from 'sanity';
import { product, siteSettings, translation, siteSettingsTranslation } from './schemaTypes';

export default defineConfig({
  projectId: process.env.SANITY_PROJECT_ID || 'placeholder',
  dataset: process.env.SANITY_DATASET || 'production',
  title: 'Kanapis Sanity Studio',
  apiVersion: '2024-01-01',
  basePath: '/',
  plugins: [],
  schema: {
    types: [product, siteSettings, translation, siteSettingsTranslation],
  },
});
