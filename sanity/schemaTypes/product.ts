import { defineType, defineField } from 'sanity';

export const product = defineType({
  name: 'product',
  type: 'document',
  title: 'Product',
  fields: [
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

export const siteSettings = defineType({
  name: 'siteSettings',
  type: 'document',
  title: 'Site Settings',
  fields: [
    defineField({
      name: 'translations',
      type: 'array',
      title: 'Translations',
      of: [{ type: 'siteSettingsTranslation' }],
      validation: (Rule) => Rule.unique(),
    }),
  ],
});

export const siteSettingsTranslation = defineType({
  name: 'siteSettingsTranslation',
  type: 'object',
  title: 'Site Settings Translation',
  fields: [
    defineField({ name: 'language', type: 'string', title: 'Language', options: { list: ['lt', 'en'] } }),
    defineField({ name: 'siteName', type: 'string', title: 'Site Name' }),
    defineField({ name: 'tagline', type: 'string', title: 'Tagline' }),
  ],
});
