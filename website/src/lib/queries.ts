import { createSanityClient } from './sanity';
import { Locale } from './locales';

export interface Translation {
  language: string;
  title: string;
  shortDescription: string;
  description?: unknown;
  slug?: {
    current: string;
  };
}

export interface Product {
  _id: string;
  productId: string;
  modelId: string;
  heroImage?: {
    asset: {
      _ref: string;
      _type: string;
    };
    alt?: string;
  };
  translations: Translation[];
  configurationDefaults?: {
    width?: number;
    depth?: number;
    height?: number;
  };
  configurationOptions?: {
    materials?: string[];
    colors?: string[];
    roofTypes?: string[];
  };
}

export interface SiteSettings {
  _id: string;
  translations: {
    language: string;
    siteName: string;
    tagline: string;
  }[];
}

async function safeFetch<T>(query: string, params: Record<string, unknown>): Promise<T> {
  const client = createSanityClient();
  try {
    return await client.fetch<T>(query, params);
  } catch {
    return [] as T;
  }
}

async function safeFetchOne<T>(query: string, params: Record<string, unknown>): Promise<T | null> {
  const client = createSanityClient();
  try {
    const result = await client.fetch<T>(query, params);
    return result || null;
  } catch {
    return null;
  }
}

export async function getProducts(locale: Locale): Promise<Product[]> {
  const query = `*[_type == "product" && $locale in translations[].language] | order(translations[_type == "translation" && language == $locale].title asc) {
    _id,
    productId,
    modelId,
    heroImage,
    translations[_type == "translation" && language == $locale]{
      language,
      title,
      shortDescription,
      description,
      slug
    },
    configurationDefaults,
    configurationOptions
  }`;
  return safeFetch<Product[]>(query, { locale });
}

export async function getProductBySlug(locale: Locale, slug: string): Promise<Product | null> {
  const query = `*[_type == "product" && $locale in translations[].language && translations[language == $locale][0].slug.current == $slug][0] {
    _id,
    productId,
    modelId,
    heroImage,
    translations[_type == "translation" && language == $locale]{
      language,
      title,
      shortDescription,
      description,
      slug
    },
    configurationDefaults,
    configurationOptions
  }`;
  return safeFetchOne<Product>(query, { locale, slug });
}

export async function getSiteSettings(locale: Locale): Promise<SiteSettings | null> {
  const query = `*[_type == "siteSettings" && $locale in translations[].language][0] {
    _id,
    translations[_type == "siteSettingsTranslation" && language == $locale]{
      language,
      siteName,
      tagline
    }
  }`;
  return safeFetchOne<SiteSettings>(query, { locale });
}
