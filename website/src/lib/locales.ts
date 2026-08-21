export type Locale = 'lt' | 'en';

export const LOCALES: Locale[] = ['lt', 'en'];

export const DEFAULT_LOCALE: Locale = 'lt';

export const LOCALE_LABELS: Record<Locale, string> = {
  lt: 'Lietuviškai',
  en: 'English',
};

export const LOCALE_PATHS: Record<Locale, { home: string; product: string }> = {
  lt: { home: '/lt/', product: '/lt/produktai' },
  en: { home: '/en/', product: '/en/products' },
};

export function localePath(locale: Locale, type: 'home' | 'product'): string {
  return LOCALE_PATHS[locale][type];
}
