import { createClient } from '@sanity/client';

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || '5rpf7hcb',
  dataset: process.env.SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token: process.env.SANITY_API_TOKEN,
});

const ADVISOR_FLOWS = [
  {
    _type: 'advisorFlow',
    category: 'pergolas',
    questions: [
      {
        _type: 'advisorQuestion',
        key: 'use',
        label: 'Kam skirta pergola?',
        type: 'single',
        required: true,
        sortOrder: 1,
        options: [
          { _type: 'advisorOption', value: 'garden', label: 'Sodui / atogaikei', description: 'Vidaus ir lauko laisvalaikio erdvė', recommendationTags: ['garden', 'leisure'] },
          { _type: 'advisorOption', value: 'terrace', label: 'Terasai', description: 'Restoranui arba komercinei erdvei', recommendationTags: ['terrace', 'commercial'] },
          { _type: 'advisorOption', value: 'parking', label: 'Automobiliui', description: 'Automobilio stovėjimo vietai', recommendationTags: ['parking', 'carport'] },
        ],
      },
      {
        _type: 'advisorQuestion',
        key: 'size',
        label: 'Koks dydis?',
        type: 'single',
        required: true,
        sortOrder: 2,
        options: [
          { _type: 'advisorOption', value: 'small', label: 'Mažas (3x4 m)', description: 'Kompaktinis, tinka mažam sodui', recommendationTags: ['small', 'compact'] },
          { _type: 'advisorOption', value: 'medium', label: 'Vidutinis (4x6 m)', description: 'Universalus dydis', recommendationTags: ['medium', 'standard'] },
          { _type: 'advisorOption', value: 'large', label: 'Didelis (6x8 m+)', description: 'Erdvi erdvė arba komercija', recommendationTags: ['large', 'commercial'] },
        ],
      },
      {
        _type: 'advisorQuestion',
        key: 'roof',
        label: 'Kokio stogo tipas?',
        type: 'single',
        required: true,
        sortOrder: 3,
        options: [
          { _type: 'advisorOption', value: 'fixed', label: 'Fiksuotas', description: 'Nuolatinis dengimas', recommendationTags: ['fixed', 'permanent'] },
          { _type: 'advisorOption', value: 'retractable', label: 'Atrakinamas', description: 'Valomas dengimas', recommendationTags: ['retractable', 'adjustable'] },
          { _type: 'advisorOption', value: 'bioclimatic', label: 'Bioklimatinis', description: 'Reguliuojamos lamelės', recommendationTags: ['bioclimatic', 'premium'] },
        ],
      },
    ],
    translations: [
      {
        _type: 'advisorFlowTranslation',
        language: 'lt',
        title: 'Raskite pergolą',
        description: 'Atsakykite į kelis klausimus ir mes padėsime rasti tinkamą pergolą.',
        startButtonText: 'Pradėti',
        nextButtonText: 'Toliau',
        backButtonText: 'Atgal',
        skipButtonText: 'Praleisti',
        resultTitle: 'Rekomenduojame',
        configureButtonText: 'Konfigūruoti 3D',
        quoteButtonText: 'Gauti pasiūlymą',
        browseButtonText: 'Peržiūrėti visas',
      },
      {
        _type: 'advisorFlowTranslation',
        language: 'en',
        title: 'Find Your Pergola',
        description: 'Answer a few questions and we will help you find the right pergola.',
        startButtonText: 'Start',
        nextButtonText: 'Next',
        backButtonText: 'Back',
        skipButtonText: 'Skip',
        resultTitle: 'We Recommend',
        configureButtonText: 'Configure in 3D',
        quoteButtonText: 'Request Quote',
        browseButtonText: 'Browse All',
      },
    ],
  },
  {
    _type: 'advisorFlow',
    category: 'fencing',
    questions: [
      {
        _type: 'advisorQuestion',
        key: 'purpose',
        label: 'Kam skirta tvora?',
        type: 'single',
        required: true,
        sortOrder: 1,
        options: [
          { _type: 'advisorOption', value: 'privacy', label: 'Privatumas', description: 'Apsauga nuo pašalinių akių', recommendationTags: ['privacy', 'tall'] },
          { _type: 'advisorOption', value: 'security', label: 'Saugumas', description: 'Teritorijos apsauga', recommendationTags: ['security', 'strong'] },
          { _type: 'advisorOption', value: 'decorative', label: 'Dekoratyvinė', description: 'Estetika ir žolės apsauga', recommendationTags: ['decorative', 'aesthetic'] },
        ],
      },
      {
        _type: 'advisorQuestion',
        key: 'height',
        label: 'Kokio aukščio?',
        type: 'single',
        required: true,
        sortOrder: 2,
        options: [
          { _type: 'advisorOption', value: 'low', label: 'Žemas (1000-1200 mm)', description: 'Dekoratyvinė tvora', recommendationTags: ['low', 'decorative'] },
          { _type: 'advisorOption', value: 'medium', label: 'Vidutinis (1500-1800 mm)', description: 'Universali tvora', recommendationTags: ['medium', 'standard'] },
          { _type: 'advisorOption', value: 'high', label: 'Aukštas (2000 mm)', description: 'Maksimalus privatumas', recommendationTags: ['high', 'privacy'] },
        ],
      },
      {
        _type: 'advisorQuestion',
        key: 'material',
        label: 'Koks medžiaga?',
        type: 'single',
        required: true,
        sortOrder: 3,
        options: [
          { _type: 'advisorOption', value: 'metal', label: 'Metalas', description: 'Plačia tvora / žaliuzė', recommendationTags: ['metal', 'durable'] },
          { _type: 'advisorOption', value: 'wood', label: 'Medis', description: 'Natūrali išvaizda', recommendationTags: ['wood', 'natural'] },
          { _type: 'advisorOption', value: 'mixed', label: 'Mišri', description: 'Betonas + metalas', recommendationTags: ['mixed', 'modern'] },
        ],
      },
    ],
    translations: [
      {
        _type: 'advisorFlowTranslation',
        language: 'lt',
        title: 'Raskite tvorą',
        description: 'Atsakykite į klausimus ir rasite tinkamą tvoros sprendimą.',
        startButtonText: 'Pradėti',
        nextButtonText: 'Toliau',
        backButtonText: 'Atgal',
        skipButtonText: 'Praleisti',
        resultTitle: 'Rekomenduojame',
        configureButtonText: 'Konfigūruoti',
        quoteButtonText: 'Gauti pasiūlymą',
        browseButtonText: 'Peržiūrėti visas',
      },
      {
        _type: 'advisorFlowTranslation',
        language: 'en',
        title: 'Find Your Fence',
        description: 'Answer questions and find the right fencing solution.',
        startButtonText: 'Start',
        nextButtonText: 'Next',
        backButtonText: 'Back',
        skipButtonText: 'Skip',
        resultTitle: 'We Recommend',
        configureButtonText: 'Configure',
        quoteButtonText: 'Request Quote',
        browseButtonText: 'Browse All',
      },
    ],
  },
  {
    _type: 'advisorFlow',
    category: 'roofing',
    questions: [
      {
        _type: 'advisorQuestion',
        key: 'building',
        label: 'Kokiam pastatui?',
        type: 'single',
        required: true,
        sortOrder: 1,
        options: [
          { _type: 'advisorOption', value: 'residential', label: 'Gyvenamajam namui', description: 'Individuali statyba', recommendationTags: ['residential', 'house'] },
          { _type: 'advisorOption', value: 'industrial', label: 'Pramoniniam', description: 'Angarai, sandėliai', recommendationTags: ['industrial', 'warehouse'] },
          { _type: 'advisorOption', value: 'commercial', label: 'Komerciniam', description: 'Pastatai, parduotuvės', recommendationTags: ['commercial', 'building'] },
        ],
      },
      {
        _type: 'advisorQuestion',
        key: 'slope',
        label: 'Koks stogo nuolydis?',
        type: 'single',
        required: true,
        sortOrder: 2,
        options: [
          { _type: 'advisorOption', value: 'low', label: 'Mažas (< 12°)', description: 'Plokščias arba lėtai slenkantis', recommendationTags: ['low-slope', 'trapezoidal'] },
          { _type: 'advisorOption', value: 'medium', label: 'Vidutinis (12-30°)', description: 'Standartinis stogas', recommendationTags: ['medium-slope', 'trapezoidal'] },
          { _type: 'advisorOption', value: 'steep', label: 'Didelis (> 30°)', description: 'Stačias stogas', recommendationTags: ['steep', 'sine'] },
        ],
      },
      {
        _type: 'advisorQuestion',
        key: 'coating',
        label: 'Kokio padengimo?',
        type: 'single',
        required: true,
        sortOrder: 3,
        options: [
          { _type: 'advisorOption', value: 'aluzinc', label: 'Alucinkas', description: 'Ekonomiškas variantas', recommendationTags: ['aluzinc', 'economy'] },
          { _type: 'advisorOption', value: 'polyester', label: 'Poliesteris', description: 'Standartinė kokybė', recommendationTags: ['polyester', 'standard'] },
          { _type: 'advisorOption', value: 'ultramat', label: 'Ultramat', description: 'Aukščiausia kokybė', recommendationTags: ['ultramat', 'premium'] },
        ],
      },
    ],
    translations: [
      {
        _type: 'advisorFlowTranslation',
        language: 'lt',
        title: 'Raskite stogo dangą',
        description: 'Pasirinkite tinkamą stogo sprendimą pagal savo poreikius.',
        startButtonText: 'Pradėti',
        nextButtonText: 'Toliau',
        backButtonText: 'Atgal',
        skipButtonText: 'Praleisti',
        resultTitle: 'Rekomenduojame',
        configureButtonText: 'Konfigūruoti',
        quoteButtonText: 'Gauti pasiūlymą',
        browseButtonText: 'Peržiūrėti visas',
      },
      {
        _type: 'advisorFlowTranslation',
        language: 'en',
        title: 'Find Your Roofing',
        description: 'Choose the right roofing solution for your needs.',
        startButtonText: 'Start',
        nextButtonText: 'Next',
        backButtonText: 'Back',
        skipButtonText: 'Skip',
        resultTitle: 'We Recommend',
        configureButtonText: 'Configure',
        quoteButtonText: 'Request Quote',
        browseButtonText: 'Browse All',
      },
    ],
  },
];

async function seed() {
  for (const flow of ADVISOR_FLOWS) {
    try {
      const existing = await client.fetch(
        `*[_type == "advisorFlow" && category == $category][0]._id`,
        { category: flow.category }
      );

      if (existing) {
        const result = await client.patch(existing).set(flow).commit();
        console.log(`Updated advisorFlow: ${flow.category} (${result._id})`);
      } else {
        const result = await client.create(flow);
        console.log(`Created advisorFlow: ${flow.category} (${result._id})`);
      }
    } catch (error) {
      console.error(`Failed to seed advisorFlow ${flow.category}:`, error);
    }
  }
}

seed();
