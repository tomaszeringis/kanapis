import { defineField, defineType } from 'sanity';

export const advisorOption = defineType({
  name: 'advisorOption',
  type: 'object',
  title: 'Advisor Option',
  fields: [
    defineField({ name: 'value', type: 'string', title: 'Value' }),
    defineField({ name: 'label', type: 'string', title: 'Label' }),
    defineField({ name: 'description', type: 'text', title: 'Description' }),
    defineField({ name: 'image', type: 'image', title: 'Image', options: { hotspot: true } }),
    defineField({
      name: 'recommendationTags',
      type: 'array',
      title: 'Recommendation Tags',
      of: [{ type: 'string' }],
    }),
  ],
});

export const advisorQuestion = defineType({
  name: 'advisorQuestion',
  type: 'object',
  title: 'Advisor Question',
  fields: [
    defineField({ name: 'key', type: 'string', title: 'Key' }),
    defineField({ name: 'label', type: 'string', title: 'Label' }),
    defineField({ name: 'type', type: 'string', title: 'Type', options: { list: ['single', 'multiple'] }, initialValue: 'single' }),
    defineField({ name: 'required', type: 'boolean', title: 'Required', initialValue: false }),
    defineField({ name: 'sortOrder', type: 'number', title: 'Sort Order' }),
    defineField({ name: 'dependsOn', type: 'string', title: 'Depends On', description: 'Key of question this depends on' }),
    defineField({ name: 'helpText', type: 'text', title: 'Help Text' }),
    defineField({
      name: 'options',
      type: 'array',
      title: 'Options',
      of: [{ type: 'advisorOption' }],
    }),
  ],
});

export const advisorFlowTranslation = defineType({
  name: 'advisorFlowTranslation',
  type: 'object',
  title: 'Advisor Flow Translation',
  fields: [
    defineField({ name: 'language', type: 'string', title: 'Language', options: { list: ['lt', 'en'] } }),
    defineField({ name: 'title', type: 'string', title: 'Title' }),
    defineField({ name: 'description', type: 'text', title: 'Description' }),
    defineField({ name: 'startButtonText', type: 'string', title: 'Start Button Text' }),
    defineField({ name: 'nextButtonText', type: 'string', title: 'Next Button Text' }),
    defineField({ name: 'backButtonText', type: 'string', title: 'Back Button Text' }),
    defineField({ name: 'skipButtonText', type: 'string', title: 'Skip Button Text' }),
    defineField({ name: 'resultTitle', type: 'string', title: 'Result Title' }),
    defineField({ name: 'configureButtonText', type: 'string', title: 'Configure Button Text' }),
    defineField({ name: 'quoteButtonText', type: 'string', title: 'Quote Button Text' }),
    defineField({ name: 'browseButtonText', type: 'string', title: 'Browse Button Text' }),
  ],
});

export const advisorFlow = defineType({
  name: 'advisorFlow',
  type: 'document',
  title: 'Advisor Flow',
  fields: [
    defineField({
      name: 'category',
      type: 'string',
      title: 'Category',
      description: 'Category this advisor flow applies to',
      options: {
        list: [
          { title: 'Roofing', value: 'roofing' },
          { title: 'Fencing', value: 'fencing' },
          { title: 'Pergolas', value: 'pergolas' },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'questions',
      type: 'array',
      title: 'Questions',
      of: [{ type: 'advisorQuestion' }],
    }),
    defineField({
      name: 'translations',
      type: 'array',
      title: 'Translations',
      of: [{ type: 'advisorFlowTranslation' }],
    }),
  ],
});
