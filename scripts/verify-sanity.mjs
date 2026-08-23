import { createClient } from '@sanity/client';

const client = createClient({
  projectId: '5rpf7hcb',
  dataset: 'production',
  apiVersion: '2024-01-01',
  useCdn: false,
  token: 'skLqHbhgkSjeOYmGm8TTafkENVPcXMMPwxUQzQ30TC7UE5K5FqR45gDUy8mpjqH8sr4VergSMbiUPRy55TvtO5Au0j81cjeKz7zjpt1UzSJl5UD6esz6IBHV5IPxeuX7JkPBfTcQCOhL5wK8vSzBdDNzyjwcjrcFiaYLk4X6hc0X8a95HXsp',
});

async function main() {
  const products = await client.fetch(`*[_type == "product" && $locale in translations[].language] | order(translations[_type == "translation" && language == $locale].title asc) {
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
  }`, { locale: 'lt' });
  
  console.log(`Products with LT translations: ${products.length}`);
  products.forEach(p => {
    const t = p.translations[0];
    console.log(`  - ${t.title} (${p.productId})`);
    console.log(`    slug: ${t.slug?.current}`);
    console.log(`    modelId: ${p.modelId}`);
    console.log(`    config: width=${p.configurationDefaults?.width}, depth=${p.configurationDefaults?.depth}, height=${p.configurationDefaults?.height}`);
    console.log(`    options: ${JSON.stringify(p.configurationOptions)}`);
  });

  const settings = await client.fetch(`*[_type == "siteSettings" && $locale in translations[].language][0] {
    _id,
    translations[_type == "siteSettingsTranslation" && language == $locale]{
      language,
      siteName,
      tagline
    }
  }`, { locale: 'lt' });
  console.log(`\nSite settings: ${settings ? 'found' : 'MISSING'}`);
  if (settings) {
    settings.translations.forEach(t => {
      console.log(`  ${t.language}: ${t.siteName} - ${t.tagline}`);
    });
  }
}

main();
