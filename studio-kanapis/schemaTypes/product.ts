import { defineField, defineType } from 'sanity';

export const product = defineType({
  name: 'product',
  type: 'document',
  title: 'Product',
  fields: [
    defineField({
      name: 'productId',
      type: 'string',
      title: 'Product ID',
      description: 'Stable product identifier (e.g., pergola-premium)',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'modelId',
      type: 'string',
      title: 'Model ID',
      description: 'GLB asset identifier (e.g., pergola-premium-v1)',
    }),
    defineField({
      name: 'translations',
      type: 'array',
      title: 'Translations',
      description: 'One entry per locale',
      of: [{ type: 'translation' }],
      validation: (Rule) => Rule.unique(),
    }),
    defineField({
      name: 'heroImage',
      type: 'image',
      title: 'Hero Image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'configurationDefaults',
      type: 'object',
      title: 'Configuration Defaults',
      fields: [
        { name: 'width', type: 'number', title: 'Width (mm)', initialValue: 5000 },
        { name: 'depth', type: 'number', title: 'Depth (mm)', initialValue: 4000 },
        { name: 'height', type: 'number', title: 'Height (mm)', initialValue: 2500 },
      ],
    }),
    defineField({
      name: 'configurationOptions',
      type: 'object',
      title: 'Configuration Options',
      fields: [
        {
          name: 'materials',
          type: 'array',
          title: 'Materials',
          of: [{ type: 'string' }],
        },
        {
          name: 'colors',
          type: 'array',
          title: 'Colors',
          of: [{ type: 'string' }],
        },
        {
          name: 'roofTypes',
          type: 'array',
          title: 'Roof Types',
          of: [{ type: 'string' }],
        },
      ],
    }),
    defineField({
      name: 'category',
      type: 'string',
      title: 'Category',
      options: {
        list: [
          { title: 'Roofing', value: 'roofing' },
          { title: 'Fencing', value: 'fencing' },
          { title: 'Pergolas', value: 'pergolas' },
          { title: 'Windows & Doors', value: 'windows-doors' },
          { title: 'Services', value: 'services' },
        ],
      },
    }),
    defineField({
      name: 'visualMode',
      type: 'string',
      title: 'Visual Mode',
      description: 'Controls how the product is displayed on the product page',
      options: {
        list: [
          { title: '3D Configurator', value: '3d-configurator' },
          { title: 'Gallery', value: 'gallery' },
          { title: 'Technical', value: 'technical' },
        ],
      },
      initialValue: 'gallery',
    }),
    defineField({
      name: 'advisorTags',
      type: 'array',
      title: 'Advisor Tags',
      description: 'Keywords used for product advisor matching',
      of: [{ type: 'string' }],
    }),
    defineField({
      name: 'source',
      type: 'object',
      title: 'Source',
      fields: [
        { name: 'system', type: 'string', title: 'Source System', initialValue: 'wix' },
        { name: 'originalId', type: 'string', title: 'Original ID' },
        { name: 'originalUrl', type: 'string', title: 'Original URL' },
      ],
    }),
    defineField({
      name: 'variants',
      type: 'array',
      title: 'Variants',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'wixVariantId', type: 'string', title: 'Wix Variant ID' },
            { name: 'sku', type: 'string', title: 'SKU' },
            { name: 'name', type: 'string', title: 'Name' },
            {
              name: 'options',
              type: 'object',
              title: 'Options',
              fields: [
                { name: 'optionName', type: 'string', title: 'Option Name' },
                { name: 'optionValue', type: 'string', title: 'Option Value' },
              ],
            },
            { name: 'priceReference', type: 'number', title: 'Price Reference' },
            { name: 'inStock', type: 'boolean', title: 'In Stock', initialValue: true },
          ],
        },
      ],
    }),
    defineField({
      name: 'technicalSpecifications',
      type: 'object',
      title: 'Technical Specifications',
      fields: [
        { name: 'availableLength', type: 'string', title: 'Available Length' },
        { name: 'profileHeight', type: 'number', title: 'Profile Height (mm)' },
        { name: 'coveredWidth', type: 'number', title: 'Covered Width (mm)' },
        { name: 'overallWidth', type: 'number', title: 'Overall Width (mm)' },
        { name: 'sheetThickness', type: 'number', title: 'Sheet Thickness (mm)' },
        { name: 'productWeight', type: 'number', title: 'Product Weight (kg/m²)' },
        { name: 'minimumSlope', type: 'number', title: 'Minimum Slope (degrees)' },
        { name: 'minimumBendingRadius', type: 'number', title: 'Minimum Bending Radius (m)' },
        { name: 'waveStep', type: 'number', title: 'Wave Step (mm)' },
        { name: 'waveHeight', type: 'number', title: 'Wave Height (mm)' },
        {
          name: 'coatings',
          type: 'array',
          title: 'Coatings',
          of: [
            {
              type: 'object',
              fields: [
                { name: 'name', type: 'string', title: 'Name' },
                { name: 'thickness', type: 'string', title: 'Thickness' },
                { name: 'aestheticWarranty', type: 'string', title: 'Aesthetic Warranty' },
                { name: 'technicalWarranty', type: 'string', title: 'Technical Warranty' },
              ],
            },
          ],
        },
      ],
    }),
    defineField({
      name: 'gallery',
      type: 'array',
      title: 'Gallery',
      description: 'Additional product images beyond the hero image',
      of: [{ type: 'image', options: { hotspot: true } }],
    }),
  ],
});

export const translation = defineType({
  name: 'translation',
  type: 'object',
  title: 'Translation',
  fields: [
    defineField({ name: 'language', type: 'string', title: 'Language', options: { list: ['lt', 'en'] } }),
    defineField({ name: 'title', type: 'string', title: 'Title' }),
    defineField({ name: 'shortDescription', type: 'text', title: 'Short Description' }),
    defineField({ name: 'description', type: 'array', title: 'Description', of: [{ type: 'block' }] }),
    defineField({ name: 'slug', type: 'slug', title: 'Slug', options: { source: 'title', maxLength: 96 } }),
  ],
});
