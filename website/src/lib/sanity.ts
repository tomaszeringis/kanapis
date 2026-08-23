import { createClient, type SanityClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';
import { Locale } from './locales';

export function createSanityClient(): SanityClient {
  return createClient({
    projectId: import.meta.env.PUBLIC_SANITY_PROJECT_ID || 'placeholder',
    dataset: import.meta.env.PUBLIC_SANITY_DATASET || 'production',
    apiVersion: import.meta.env.PUBLIC_SANITY_API_VERSION || '2024-01-01',
    useCdn: true,
  });
}

export function urlFor(source: { asset: { _ref: string } } | string) {
  const client = createSanityClient();
  return createImageUrlBuilder(client).image(source);
}
