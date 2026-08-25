import { createSanityClient } from './sanity';
import type { Locale } from './locales';

export interface Translation {
  language: string;
  title: string;
  shortDescription: string;
  description?: unknown;
  slug?: {
    current: string;
  };
}

export interface ProductVariant {
  wixVariantId?: string;
  sku?: string;
  name?: string;
  options?: { optionName?: string; optionValue?: string }[];
  priceReference?: number;
  inStock?: boolean;
}

export interface TechnicalSpecifications {
  availableLength?: string;
  profileHeight?: number;
  coveredWidth?: number;
  overallWidth?: number;
  sheetThickness?: number;
  productWeight?: number;
  minimumSlope?: number;
  minimumBendingRadius?: number;
  waveStep?: number;
  waveHeight?: number;
  coatings?: { name?: string; thickness?: string; aestheticWarranty?: string; technicalWarranty?: string }[];
}

export interface Product {
  _id: string;
  productId: string;
  modelId?: string;
  category?: string;
  visualMode?: string;
  advisorTags?: string[];
  source?: {
    system?: string;
    originalId?: string;
    originalUrl?: string;
  };
  heroImage?: {
    asset: {
      _ref: string;
      _type: string;
    };
    alt?: string;
  };
  gallery?: {
    asset: {
      _ref: string;
      _type: string;
    };
    alt?: string;
  }[];
  translations: Translation[];
  variants?: ProductVariant[];
  technicalSpecifications?: TechnicalSpecifications;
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

export interface AdvisorOption {
  value: string;
  label: string;
  description?: string;
  recommendationTags?: string[];
}

export interface AdvisorQuestion {
  key: string;
  label: string;
  type: string;
  required?: boolean;
  sortOrder?: number;
  options?: AdvisorOption[];
  helpText?: string;
}

export interface AdvisorFlow {
  category: string;
  questions: AdvisorQuestion[];
  translations: { language: string; title: string; description: string; startButtonText?: string; nextButtonText?: string; backButtonText?: string; skipButtonText?: string; resultTitle?: string; configureButtonText?: string; quoteButtonText?: string; browseButtonText?: string; }[];
}

export async function getAdvisorFlow(_locale: Locale, category: string): Promise<AdvisorFlow | null> {
  const query = `*[_type == "advisorFlow" && category == $category][0] {
    category,
    questions[] {
      key, label, type, required, sortOrder, helpText,
      options[] { value, label, description, recommendationTags }
    },
    translations[] { language, title, description, startButtonText, nextButtonText, backButtonText, skipButtonText, resultTitle, configureButtonText, quoteButtonText, browseButtonText }
  }`;
  return safeFetchOne<AdvisorFlow>(query, { category });
}

export interface SiteSettings {
  _id: string;
  translations: {
    language: string;
    siteName: string;
    tagline: string;
    servicesContent?: unknown[];
    windowsDoorsContent?: unknown[];
  }[];
}

async function safeFetch<T>(query: string, params: Record<string, unknown>): Promise<T> {
  if (import.meta.env.PUBLIC_SANITY_PROJECT_ID === 'placeholder' || !import.meta.env.PUBLIC_SANITY_PROJECT_ID) {
    return [] as T;
  }
  const client = createSanityClient();
  try {
    return await client.fetch<T>(query, params);
  } catch {
    return [] as T;
  }
}

async function safeFetchOne<T>(query: string, params: Record<string, unknown>): Promise<T | null> {
  if (import.meta.env.PUBLIC_SANITY_PROJECT_ID === 'placeholder' || !import.meta.env.PUBLIC_SANITY_PROJECT_ID) {
    return null;
  }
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
    category,
    visualMode,
    advisorTags,
    source,
    heroImage,
    gallery,
    translations[_type == "translation" && language == $locale]{
      language,
      title,
      shortDescription,
      description,
      slug
    },
    variants,
    technicalSpecifications,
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
    category,
    visualMode,
    advisorTags,
    source,
    heroImage,
    gallery,
    translations[_type == "translation" && language == $locale]{
      language,
      title,
      shortDescription,
      description,
      slug
    },
    variants,
    technicalSpecifications,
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
      tagline,
      servicesContent,
      windowsDoorsContent
    }
  }`;
  return safeFetchOne<SiteSettings>(query, { locale });
}
