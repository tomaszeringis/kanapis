import { createClient } from '@sanity/client';
import { Locale } from './locales';

export function createSanityClient() {
  return createClient({
    projectId: import.meta.env.PUBLIC_SANITY_PROJECT_ID || 'placeholder',
    dataset: import.meta.env.PUBLIC_SANITY_DATASET || 'production',
    apiVersion: import.meta.env.PUBLIC_SANITY_API_VERSION || '2024-01-01',
    useCdn: true,
  });
}
