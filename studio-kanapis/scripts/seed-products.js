import { createClient } from '@sanity/client';

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || '5rpf7hcb',
  dataset: process.env.SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token: process.env.SANITY_API_TOKEN,
});

const PRODUCTS = [
  {
    _type: 'product',
    productId: 'pergola-classic',
    modelId: 'pergola-classic-v1',
    translations: [
      {
        _type: 'translation',
        language: 'lt',
        title: 'Klasikinė pergola',
        shortDescription: 'Klasikinė aliuminė pergola jūsų sodui.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: 'Klasikinė pergola su aukštos kokybės aliuminio konstrukcija.' }] }],
        slug: { _type: 'slug', current: 'pergola-classic' },
      },
      {
        _type: 'translation',
        language: 'en',
        title: 'Classic Pergola',
        shortDescription: 'Classic aluminum pergola for your garden.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: 'Classic pergola with high-quality aluminum construction.' }] }],
        slug: { _type: 'slug', current: 'pergola-classic' },
      },
    ],
    configurationDefaults: { width: 5000, depth: 4000, height: 2500 },
    configurationOptions: {
      materials: ['aluminium', 'wood'],
      colors: ['white', 'black', 'brown'],
      roofTypes: ['fixed', 'retractable'],
    },
  },
  {
    _type: 'product',
    productId: 'bioclimatic-pergola',
    modelId: 'bioclimatic-pergola-v1',
    translations: [
      {
        _type: 'translation',
        language: 'lt',
        title: 'Bioklimatinė pergola',
        shortDescription: 'Moderni bioklimatinė pergola su reguliuojamomis lamelėmis.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: 'Bioklimatinė pergola su reguliuojamomis aliuminio lamelėmis.' }] }],
        slug: { _type: 'slug', current: 'bioclimatic-pergola' },
      },
      {
        _type: 'translation',
        language: 'en',
        title: 'Bioclimatic Pergola',
        shortDescription: 'Modern bioclimatic pergola with adjustable louvers.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: 'Bioclimatic pergola with adjustable aluminum louvers.' }] }],
        slug: { _type: 'slug', current: 'bioclimatic-pergola' },
      },
    ],
    configurationDefaults: { width: 6000, depth: 4000, height: 2500 },
    configurationOptions: {
      materials: ['aluminium'],
      colors: ['white', 'black', 'grey'],
      roofTypes: ['bioclimatic'],
    },
  },
  {
    _type: 'product',
    productId: 'u-form-60-blind',
    modelId: 'u-form-60-blind-v1',
    translations: [
      {
        _type: 'translation',
        language: 'lt',
        title: 'U-form 60 žaliuzė',
        shortDescription: 'U-formos 60 profilio žaliuzė.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: 'U-formos profilio žaliuzė, tinkanti stogui.' }] }],
        slug: { _type: 'slug', current: 'u-form-60-blind' },
      },
      {
        _type: 'translation',
        language: 'en',
        title: 'U-Form 60 Blind',
        shortDescription: 'U-form 60 profile blind.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: 'U-form profile blind suitable for roofing.' }] }],
        slug: { _type: 'slug', current: 'u-form-60-blind' },
      },
    ],
    configurationDefaults: { width: 5000, depth: 3000, height: 2000 },
    configurationOptions: {
      materials: ['aluminium', 'steel'],
      colors: ['white', 'black', 'brown'],
    },
  },
  {
    _type: 'product',
    productId: 'u-form-60-blind-holes',
    modelId: 'u-form-60-blind-holes-v1',
    translations: [
      {
        _type: 'translation',
        language: 'lt',
        title: 'U-form 60 žaliuzė su skylėmis',
        shortDescription: 'U-formos 60 profilio žaliuzė su skylėmis.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: 'U-formos profilio žaliuzė su skylėmis, tinkanti stogui.' }] }],
        slug: { _type: 'slug', current: 'u-form-60-blind-holes' },
      },
      {
        _type: 'translation',
        language: 'en',
        title: 'U-Form 60 Blind with Holes',
        shortDescription: 'U-form 60 profile blind with holes.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: 'U-form profile blind with holes suitable for roofing.' }] }],
        slug: { _type: 'slug', current: 'u-form-60-blind-holes' },
      },
    ],
    configurationDefaults: { width: 5000, depth: 3000, height: 2000 },
    configurationOptions: {
      materials: ['aluminium', 'steel'],
      colors: ['white', 'black', 'brown'],
    },
  },
  {
    _type: 'product',
    productId: 'blinds-60-medium',
    modelId: 'blinds-60-medium-v1',
    translations: [
      {
        _type: 'translation',
        language: 'lt',
        title: 'Žaliuzė 60 medium',
        shortDescription: '60 profilio medium žaliuzė.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: '60 profilio medium žaliuzė, tinkanti stogui.' }] }],
        slug: { _type: 'slug', current: 'blinds-60-medium' },
      },
      {
        _type: 'translation',
        language: 'en',
        title: 'Blind 60 Medium',
        shortDescription: '60 profile medium blind.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: '60 profile medium blind suitable for roofing.' }] }],
        slug: { _type: 'slug', current: 'blinds-60-medium' },
      },
    ],
    configurationDefaults: { width: 5000, depth: 3000, height: 2000 },
    configurationOptions: {
      materials: ['aluminium', 'steel'],
      colors: ['white', 'black', 'brown'],
    },
  },
  {
    _type: 'product',
    productId: 'romb-40-100-blind',
    modelId: 'romb-40-100-blind-v1',
    translations: [
      {
        _type: 'translation',
        language: 'lt',
        title: 'Rombas 40-100 žaliuzė',
        shortDescription: 'Rombų 40-100 profilio žaliuzė.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: 'Rombų 40-100 profilio žaliuzė, tinkanti stogui.' }] }],
        slug: { _type: 'slug', current: 'romb-40-100-blind' },
      },
      {
        _type: 'translation',
        language: 'en',
        title: 'Rhombus 40-100 Blind',
        shortDescription: 'Rhombus 40-100 profile blind.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: 'Rhombus 40-100 profile blind suitable for roofing.' }] }],
        slug: { _type: 'slug', current: 'romb-40-100-blind' },
      },
    ],
    configurationDefaults: { width: 5000, depth: 3000, height: 2000 },
    configurationOptions: {
      materials: ['aluminium', 'steel'],
      colors: ['white', 'black', 'brown'],
    },
  },
  {
    _type: 'product',
    productId: 'blinds-60-blind',
    modelId: 'blinds-60-blind-v1',
    translations: [
      {
        _type: 'translation',
        language: 'lt',
        title: 'Žaliuzė 60',
        shortDescription: '60 profilio žaliuzė.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: '60 profilio žaliuzė, tinkanti stogui.' }] }],
        slug: { _type: 'slug', current: 'blinds-60-blind' },
      },
      {
        _type: 'translation',
        language: 'en',
        title: 'Blind 60',
        shortDescription: '60 profile blind.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: '60 profile blind suitable for roofing.' }] }],
        slug: { _type: 'slug', current: 'blinds-60-blind' },
      },
    ],
    configurationDefaults: { width: 5000, depth: 3000, height: 2000 },
    configurationOptions: {
      materials: ['aluminium', 'steel'],
      colors: ['white', 'black', 'brown'],
    },
  },
  {
    _type: 'product',
    productId: 'romb-60-120-blind',
    modelId: 'romb-60-120-blind-v1',
    translations: [
      {
        _type: 'translation',
        language: 'lt',
        title: 'Rombas 60-120 žaliuzė',
        shortDescription: 'Rombų 60-120 profilio žaliuzė.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: 'Rombų 60-120 profilio žaliuzė, tinkanti stogui.' }] }],
        slug: { _type: 'slug', current: 'romb-60-120-blind' },
      },
      {
        _type: 'translation',
        language: 'en',
        title: 'Rhombus 60-120 Blind',
        shortDescription: 'Rhombus 60-120 profile blind.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: 'Rhombus 60-120 profile blind suitable for roofing.' }] }],
        slug: { _type: 'slug', current: 'romb-60-120-blind' },
      },
    ],
    configurationDefaults: { width: 5000, depth: 3000, height: 2000 },
    configurationOptions: {
      materials: ['aluminium', 'steel'],
      colors: ['white', 'black', 'brown'],
    },
  },
  {
    _type: 'product',
    productId: 'egle-60-blind',
    modelId: 'egle-60-blind-v1',
    translations: [
      {
        _type: 'translation',
        language: 'lt',
        title: 'Eglė 60 žaliuzė',
        shortDescription: 'Eglės 60 profilio žaliuzė.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: 'Eglės 60 profilio žaliuzė, tinkanti stogui.' }] }],
        slug: { _type: 'slug', current: 'egle-60-blind' },
      },
      {
        _type: 'translation',
        language: 'en',
        title: 'Spruce 60 Blind',
        shortDescription: 'Spruce 60 profile blind.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: 'Spruce 60 profile blind suitable for roofing.' }] }],
        slug: { _type: 'slug', current: 'egle-60-blind' },
      },
    ],
    configurationDefaults: { width: 5000, depth: 3000, height: 2000 },
    configurationOptions: {
      materials: ['aluminium', 'steel'],
      colors: ['white', 'black', 'brown'],
    },
  },
  {
    _type: 'product',
    productId: 'egle-60-medium',
    modelId: 'egle-60-medium-v1',
    translations: [
      {
        _type: 'translation',
        language: 'lt',
        title: 'Eglė 60 medium',
        shortDescription: 'Eglės 60 profilio medium žaliuzė.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: 'Eglės 60 profilio medium žaliuzė, tinkanti stogui.' }] }],
        slug: { _type: 'slug', current: 'egle-60-medium' },
      },
      {
        _type: 'translation',
        language: 'en',
        title: 'Spruce 60 Medium',
        shortDescription: 'Spruce 60 profile medium blind.',
        description: [{ _type: 'block', children: [{ _type: 'span', text: 'Spruce 60 profile medium blind suitable for roofing.' }] }],
        slug: { _type: 'slug', current: 'egle-60-medium' },
      },
    ],
    configurationDefaults: { width: 5000, depth: 3000, height: 2000 },
    configurationOptions: {
      materials: ['aluminium', 'steel'],
      colors: ['white', 'black', 'brown'],
    },
  },
];

async function seed() {
  for (const product of PRODUCTS) {
    try {
      const result = await client.create(product);
      console.log(`Created: ${result.productId}`);
    } catch (error) {
      console.error(`Failed to create ${product.productId}:`, error);
    }
  }
}

seed();
