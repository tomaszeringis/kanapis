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
      validation: (Rule) => Rule.required(),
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
