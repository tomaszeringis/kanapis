import { createClient, type SanityClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';

export function createSanityClient(): SanityClient {
  const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID || 'placeholder';
  const dataset = import.meta.env.PUBLIC_SANITY_DATASET || 'production';
  const apiVersion = import.meta.env.PUBLIC_SANITY_API_VERSION || '2024-01-01';
  const useCdn = true;

  return createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn,
  });
}

export function urlFor(source: { asset: { _ref: string } } | string) {
  const client = createSanityClient();
  return createImageUrlBuilder(client).image(source);
}

export async function safeClientFetch<T>(query: string, params: Record<string, unknown> = {}): Promise<T | null> {
  if (import.meta.env.PUBLIC_SANITY_PROJECT_ID === 'placeholder' || !import.meta.env.PUBLIC_SANITY_PROJECT_ID) {
    return null;
  }
  const client = createSanityClient();
  try {
    return await client.fetch<T>(query, params);
  } catch {
    return null;
  }
}

export async function safeClientFetchList<T>(query: string, params: Record<string, unknown> = {}): Promise<T[]> {
  if (import.meta.env.PUBLIC_SANITY_PROJECT_ID === 'placeholder' || !import.meta.env.PUBLIC_SANITY_PROJECT_ID) {
    return [];
  }
  const client = createSanityClient();
  try {
    return await client.fetch<T[]>(query, params);
  } catch {
    return [];
  }
}
