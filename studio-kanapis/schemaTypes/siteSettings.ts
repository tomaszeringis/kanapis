import { defineField, defineType } from 'sanity';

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
    defineField({ name: 'servicesContent', type: 'array', title: 'Services Content', of: [{ type: 'block' }] }),
    defineField({ name: 'windowsDoorsContent', type: 'array', title: 'Windows & Doors Content', of: [{ type: 'block' }] }),
  ],
});
