#!/usr/bin/env node
/**
 * Import verified Wix products, variants, images, and content into Sanity CMS.
 *
 * Usage:
 *   node import-wix-products.js --dry-run [--skip-translations]
 *   node import-wix-products.js [--token SANITY_API_TOKEN] [--skip-translations]
 */

const { createClient } = require('@sanity/client');
const { parse } = require('csv-parse/sync');
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const SANITY_PROJECT_ID = process.env.SANITY_PROJECT_ID || '5rpf7hcb';
const SANITY_DATASET = process.env.SANITY_DATASET || 'production';
const SANITY_API_VERSION = '2024-01-01';

const PRODUCTS_CSV = path.join(__dirname, '..', '..', 'docs', 'wix-assets', 'Products.csv');
const VARIANTS_CSV = path.join(__dirname, '..', '..', 'docs', 'wix-assets', 'Variants.csv');
const WIX_ASSETS_DIR = path.join(__dirname, 'wix-assets');
const TMP_DIR = path.join(__dirname, 'tmp');

const EXCLUDED_KEYWORDS = [
  'drill', 'solar light', 'security camera', 'camera', 'cctv', 'poe camera',
  'garden shed', 'shed', 'garage', 'hanbud', 'gutroof'
];

const CATEGORY_COLLECTION_MAP = {
  'f1179e23-e153-37d3-0c91-06e58787ccd2': 'roofing',
  '697ea7f5-ea67-bd0b-0973-5f6b3d3b778b': 'fencing',
  '7309a7be-f36b-b4ad-ba5c-edc575851dcf': 'pergolas',
};

const CATEGORY_NAME_KEYWORDS = {
  roofing: ['t45', 't20', 't16', 't11', 't4', 'sinusinis', 'arkinis sinusinis', 'valcuoti', 'auska', 'skalvis', 'lygi skarda', 'trapecinis', 'stogo', 'cerpe', 'skarda'],
  fencing: ['žaliuzė', 'žaliuz', 'blind', 'medium', 'romb', 'egle', 'u form', 'tvora', 'skardine tvora'],
  pergolas: ['pergola', 'bioclimatic'],
};

const VISUAL_MODE_MAP = {
  roofing: 'technical',
  fencing: 'gallery',
  pergolas: '3d-configurator',
};

const CATEGORY_TAG_MAP = {
  roofing: {
    'sinusinis': ['sine', 'residential', 'standard'],
    'arkinis': ['sine', 'trapezoidal', 'residential'],
    'valcuoti': ['trapezoidal', 'residential', 'standard'],
    'cerpe': ['trapezoidal', 'economy', 'residential'],
    'lygi skarda': ['trapezoidal', 'residential', 'standard'],
    't45': ['trapezoidal', 'standard', 'residential'],
    't20': ['trapezoidal', 'standard', 'residential'],
    't16': ['trapezoidal', 'standard', 'residential'],
    't11': ['trapezoidal', 'standard', 'commercial'],
    't4': ['trapezoidal', 'standard', 'commercial'],
  },
  fencing: {
    'blind': ['privacy', 'tall', 'metal', 'durable', 'modern'],
    'egle': ['privacy', 'standard'],
    'romb': ['decorative', 'aesthetic'],
    'u form': ['privacy', 'tall', 'metal', 'durable', 'modern'],
  },
  pergolas: {
    'bioclimatic': ['bioclimatic', 'premium', 'modern'],
    'classic': ['fixed', 'standard'],
    'pergola': ['fixed', 'standard'],
  },
};

function getAdvisorTags(name, category) {
  const lowerName = name.toLowerCase();
  const tagMap = CATEGORY_TAG_MAP[category] || {};
  for (const [pattern, tags] of Object.entries(tagMap)) {
    if (lowerName.includes(pattern)) return tags;
  }
  return [];
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function downloadUrlToBuffer(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    client.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        downloadUrlToBuffer(res.headers.location).then(resolve, reject);
        return;
      }
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

function extractWixMediaId(wixSrc) {
  const match = wixSrc.match(/wix:image:\/\/v1\/([^~]+)~mv2\.\w+\//);
  return match ? match[1] : null;
}

function wixToCdnUrl(wixSrc) {
  if (!wixSrc) return null;
  const mediaId = extractWixMediaId(wixSrc);
  if (!mediaId) return null;
  const ext = wixSrc.includes('.png') ? 'png' : 'jpg';
  return `https://static.wixstatic.com/media/${mediaId}~mv2.${ext}`;
}

function isMissingMedia(wixSrc) {
  return wixSrc && wixSrc.includes('missing-media.png');
}

function parseJsonSafe(str) {
  if (!str || !str.trim()) return null;
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
}

function parseCollections(raw) {
  const parsed = parseJsonSafe(raw);
  if (!parsed || !Array.isArray(parsed)) return [];
  return parsed;
}

function parseProductOptions(raw) {
  const parsed = parseJsonSafe(raw);
  if (!parsed || typeof parsed !== 'object') return {};
  return parsed;
}

function parseVariantsChoices(raw) {
  const parsed = parseJsonSafe(raw);
  if (!parsed || typeof parsed !== 'object') return [];
  return Object.entries(parsed).map(([name, data]) => ({
    name,
    value: data.value || name,
  }));
}

function parseMediaItems(raw) {
  const parsed = parseJsonSafe(raw);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(m => m.src && !isMissingMedia(m.src)).map(m => ({
    id: extractWixMediaId(m.src),
    src: m.src,
    cdnUrl: wixToCdnUrl(m.src),
  }));
}

function parseSeoKeywords(raw) {
  const parsed = parseJsonSafe(raw);
  if (!parsed || !parsed.settings || !Array.isArray(parsed.settings.keywords)) return [];
  return parsed.settings.keywords
    .filter(k => k.term && k.term.trim())
    .map(k => k.term.trim());
}

function parseHtmlDescription(html) {
  if (!html) return [];

  const decodeEntities = (str) => str
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

  const blocks = [];
  const tagRegex = /<(h[1-6]|p|ul|ol|li|br)[^>]*>([\s\S]*?)<\/\1>|<(br|hr)\s*\/?>/gi;
  let match;
  let lastIndex = 0;

  while ((match = tagRegex.exec(html)) !== null) {
    const tag = (match[1] || match[3] || '').toLowerCase();
    const content = match[2] ? decodeEntities(match[2].replace(/<[^>]+>/g, '').trim()) : '';

    if (tag === 'br') {
      continue;
    }

    if (content) {
      if (tag.startsWith('h')) {
        const level = tag[1];
        blocks.push({
          _type: 'block',
          style: `h${level}`,
          children: [{ _type: 'span', text: content }],
        });
      } else if (tag === 'li') {
        blocks.push({
          _type: 'block',
          listItem: 'bullet',
          children: [{ _type: 'span', text: content }],
        });
      } else {
        blocks.push({
          _type: 'block',
          children: [{ _type: 'span', text: content }],
        });
      }
    }
    lastIndex = tagRegex.lastIndex;
  }

  if (blocks.length === 0) {
    const text = decodeEntities(html.replace(/<[^>]+>/g, '')).trim();
    if (text) {
      blocks.push({
        _type: 'block',
        children: [{ _type: 'span', text }],
      });
    }
  }

  return blocks;
}

function extractTechnicalSpecs(descriptionHtml) {
  const specs = {};
  if (!descriptionHtml) return specs;

  const lengthMatch = descriptionHtml.match(/Available length[:\s]*from\s+(\d+)\s*mm\s+to\s+(\d+)\s*mm/i);
  if (lengthMatch) {
    specs.availableLength = `${lengthMatch[1]}–${lengthMatch[2]} mm`;
  }

  const profileHeightMatch = descriptionHtml.match(/Profile height[:\s]*(\d+(?:\.\d+)?)\s*mm/i);
  if (profileHeightMatch) specs.profileHeight = parseFloat(profileHeightMatch[1]);

  const coveredWidthMatch = descriptionHtml.match(/Covered width[:\s]*(\d+(?:\.\d+)?)\s*mm/i);
  if (coveredWidthMatch) specs.coveredWidth = parseFloat(coveredWidthMatch[1]);

  const overallWidthMatch = descriptionHtml.match(/Overall width[:\s]*(\d+(?:\.\d+)?)\s*mm/i);
  if (overallWidthMatch) specs.overallWidth = parseFloat(overallWidthMatch[1]);

  const sheetThicknessMatch = descriptionHtml.match(/Sheet thickness[:\s]*(\d+(?:\.\d+)?)\s*mm/i);
  if (sheetThicknessMatch) specs.sheetThickness = parseFloat(sheetThicknessMatch[1]);

  const weightMatch = descriptionHtml.match(/Weight[:\s]*(\d+(?:\.\d+)?)\s*kg/i);
  if (weightMatch) specs.productWeight = parseFloat(weightMatch[1]);

  const slopeMatch = descriptionHtml.match(/Minimum slope[:\s]*(\d+(?:\.\d+)?)\s*degrees?/i);
  if (slopeMatch) specs.minimumSlope = parseFloat(slopeMatch[1]);

  const bendingMatch = descriptionHtml.match(/Minimum bending radius[:\s]*(\d+(?:\.\d+)?)\s*m/i);
  if (bendingMatch) specs.minimumBendingRadius = parseFloat(bendingMatch[1]);

  const waveStepMatch = descriptionHtml.match(/Wave step[:\s]*(\d+(?:\.\d+)?)\s*mm/i);
  if (waveStepMatch) specs.waveStep = parseFloat(waveStepMatch[1]);

  const waveHeightMatch = descriptionHtml.match(/Wave height[:\s]*(\d+(?:\.\d+)?)\s*mm/i);
  if (waveHeightMatch) specs.waveHeight = parseFloat(waveHeightMatch[1]);

  const coatings = [];
  const coatingRegex = /(Alucinkas|Poliesteris\s+\w+|Ultramat\s+\w+|Struktūrinis\s+\w+|Struktūrinis\s+Medis)/gi;
  let coatingMatch;
  while ((coatingMatch = coatingRegex.exec(descriptionHtml)) !== null) {
    if (!coatings.find(c => c.name === coatingMatch[1])) {
      coatings.push({ name: coatingMatch[1], thickness: '', aestheticWarranty: '', technicalWarranty: '' });
    }
  }
  if (coatings.length > 0) specs.coatings = coatings;

  return specs;
}

function shouldExcludeProduct(name, description) {
  const lower = `${name} ${description || ''}`.toLowerCase();
  return EXCLUDED_KEYWORDS.some(kw => lower.includes(kw));
}

function determineCategory(name, collections) {
  const lowerName = name.toLowerCase();
  
  const collectionCats = collections
    .map(c => CATEGORY_COLLECTION_MAP[c])
    .filter(Boolean);
  
  if (collectionCats.length > 0) {
    const counts = {};
    collectionCats.forEach(c => counts[c] = (counts[c] || 0) + 1);
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return sorted[0][0];
  }

  for (const [category, keywords] of Object.entries(CATEGORY_NAME_KEYWORDS)) {
    if (keywords.some(kw => lowerName.includes(kw))) {
      return category;
    }
  }

  return 'services';
}

function determineVisualMode(category, productId) {
  if (category === 'pergolas') return '3d-configurator';
  if (category === 'fencing') return 'gallery';
  if (category === 'roofing') return 'technical';
  return 'gallery';
}

function readCsv(filePath) {
  const csv = fs.readFileSync(filePath, 'utf-8').replace(/^\uFEFF/, '');
  return parse(csv, { columns: true, skip_empty_lines: true });
}

function getLocalAssetPath(mediaId) {
  if (!mediaId) return null;
  const files = fs.readdirSync(WIX_ASSETS_DIR);
  const match = files.find(f => f.startsWith(mediaId));
  return match ? path.join(WIX_ASSETS_DIR, match) : null;
}

function uploadImageToSanity(client, mediaId, cdnUrl) {
  return new Promise((resolve, reject) => {
    const localPath = getLocalAssetPath(mediaId);
    
    const doUpload = (buffer) => {
      client.assets.upload('image', buffer, {
        filename: `${mediaId}.jpg`,
        contentType: 'image/jpeg',
      }).then((asset) => {
        resolve({
          _type: 'image',
          asset: { _type: 'reference', _ref: asset._id },
        });
      }).catch(reject);
    };

    if (localPath) {
      const buffer = fs.readFileSync(localPath);
      doUpload(buffer);
    } else {
      downloadUrlToBuffer(cdnUrl).then(buffer => {
        ensureDir(TMP_DIR);
        const tmpPath = path.join(TMP_DIR, `${mediaId}.jpg`);
        fs.writeFileSync(tmpPath, buffer);
        doUpload(buffer);
      }).catch(reject);
    }
  });
}

function createSanityClient(token) {
  return createClient({
    projectId: SANITY_PROJECT_ID,
    dataset: SANITY_DATASET,
    apiVersion: SANITY_API_VERSION,
    token: token,
    useCdn: false,
  });
}

async function fetchExistingProducts(client) {
  const query = `*[_type == "product"] {
    _id,
    productId,
    "sourceId": source.originalId
  }`;
  const products = await client.fetch(query);
  const map = new Map();
  products.forEach(p => {
    if (p.sourceId) map.set(p.sourceId, p._id);
    if (p.productId) map.set(`slug:${p.productId}`, p._id);
  });
  return map;
}

async function fetchSiteSettingsId(client) {
  const query = `*[_type == "siteSettings"][0]._id`;
  const id = await client.fetch(query);
  return id || 'siteSettings';
}

async function importProducts(dryRun = false, skipTranslations = false) {
  const token = process.env.SANITY_API_TOKEN;
  if (!token && !dryRun) {
    console.error('ERROR: SANITY_API_TOKEN required. Set environment variable or use --token.');
    process.exit(1);
  }

  const client = createSanityClient(token || 'dummy');

  console.error('Reading CSVs...');
  const productsRaw = readCsv(PRODUCTS_CSV);
  const variantsRaw = readCsv(VARIANTS_CSV);
  console.error(`Loaded ${productsRaw.length} products, ${variantsRaw.length} variants`);

  const existingMap = dryRun ? new Map() : await fetchExistingProducts(client);
  console.error(`Found ${existingMap.size} existing products in Sanity`);

  const variantsByProductId = {};
  variantsRaw.forEach(v => {
    const pid = v['Product ID'];
    if (!pid) return;
    if (!variantsByProductId[pid]) variantsByProductId[pid] = [];
    
    const productName = v['Product Name'] || '';
    if (shouldExcludeProduct(productName, '')) return;

    const choices = parseVariantsChoices(v.Choices);
    const options = choices.map(c => ({
      _type: 'object',
      optionName: c.name,
      optionValue: c.value,
    }));

    variantsByProductId[pid].push({
      wixVariantId: v['Variant ID'],
      sku: v.SKU || '',
      name: v['Variant Name'] || '',
      options,
      priceReference: parseFloat(v.Price) || 0,
      inStock: parseJsonSafe(v.Stock)?.inStock ?? true,
    });
  });

  const summary = {
    total: productsRaw.length,
    excluded: 0,
    selected: 0,
    created: 0,
    updated: 0,
    skipped: 0,
    imagesUploaded: 0,
    errors: [],
  };

  const selectedProducts = [];

  for (const row of productsRaw) {
    const name = row.Name || '';
    const description = row.Description || '';
    const id = row.ID || '';
    const collections = parseCollections(row.Collections);
    const productOptions = parseProductOptions(row['Product Options']);
    const mediaItems = parseMediaItems(row['Media Items']);
    const mainMedia = row['Main Media'] || '';
    const seoKeywords = parseSeoKeywords(row['SEO Data']);
    const productPageUrl = row['Product Page Url'] || '';

    if (shouldExcludeProduct(name, description)) {
      summary.excluded++;
      console.log(`EXCLUDE: ${name}`);
      continue;
    }

    const category = determineCategory(name, collections);
    const visualMode = determineVisualMode(category, id);
    const wixSlug = row.Slug || '';
    const slug = wixSlug && /^[a-z0-9-]+$/.test(wixSlug) ? wixSlug : slugify(name);
    const wixMediaId = extractWixMediaId(mainMedia);
    const heroImageCdnUrl = wixToCdnUrl(mainMedia);
    const hasMissingMedia = isMissingMedia(mainMedia);

    const galleryImages = [];
    if (!hasMissingMedia && heroImageCdnUrl) {
      galleryImages.push({ id: wixMediaId, cdnUrl: heroImageCdnUrl });
    }
    mediaItems.forEach(m => {
      if (!galleryImages.find(g => g.id === m.id)) {
        galleryImages.push(m);
      }
    });

    const productVariants = variantsByProductId[id] || [];
    const cleanVariants = productVariants.map(v => ({
      wixVariantId: v.wixVariantId,
      sku: v.sku,
      name: v.name,
      options: v.options.filter(o => o.optionName && o.optionValue),
      priceReference: v.priceReference,
      inStock: v.inStock,
    }));

    const techSpecs = extractTechnicalSpecs(description);
    const descriptionBlocks = parseHtmlDescription(description);

    const productDoc = {
      _type: 'product',
      _id: `wix-product-${id}`,
      productId: slug,
      modelId: visualMode === '3d-configurator' ? `${slug}-v1` : undefined,
      category,
      visualMode,
      advisorTags: getAdvisorTags(name, category),
      source: {
        system: 'wix',
        originalId: id,
        originalUrl: productPageUrl,
      },
      variants: cleanVariants.length > 0 ? cleanVariants : [],
      technicalSpecifications: Object.keys(techSpecs).length > 0 ? techSpecs : {},
      translations: [
        {
          _type: 'translation',
          language: 'lt',
          title: name,
          shortDescription: descriptionBlocks[0]?.children[0]?.text?.slice(0, 200) || '',
          description: descriptionBlocks,
          slug: { _type: 'slug', current: slug },
        },
        skipTranslations ? null : {
          _type: 'translation',
          language: 'en',
          title: `[EN] ${name}`,
          shortDescription: descriptionBlocks[0]?.children[0]?.text?.slice(0, 200) || '',
          description: descriptionBlocks,
          slug: { _type: 'slug', current: slug },
        },
      ].filter(Boolean),
    };

    if (!hasMissingMedia && heroImageCdnUrl) {
      productDoc.heroImage = { id: wixMediaId, cdnUrl: heroImageCdnUrl };
    }

    if (galleryImages.length > 1) {
      productDoc.gallery = [];
      for (let i = 1; i < galleryImages.length; i++) {
        productDoc.gallery.push({ id: galleryImages[i].id, cdnUrl: galleryImages[i].cdnUrl });
      }
    }

    selectedProducts.push({ doc: productDoc, name, hasMissingMedia, heroImageCdnUrl, galleryImages, category, visualMode });
    summary.selected++;
  }

  console.log('\n=== Dry Run Summary ===');
  console.log(`Total products: ${summary.total}`);
  console.log(`Excluded: ${summary.excluded}`);
  console.log(`Selected for import: ${summary.selected}`);
  console.log('\nCategory breakdown:');
  const catCounts = {};
  selectedProducts.forEach(p => {
    catCounts[p.category] = (catCounts[p.category] || 0) + 1;
  });
  Object.entries(catCounts).forEach(([cat, count]) => {
    console.log(`  ${cat}: ${count}`);
  });

  console.log('\nVisual mode breakdown:');
  const modeCounts = {};
  selectedProducts.forEach(p => {
    modeCounts[p.visualMode] = (modeCounts[p.visualMode] || 0) + 1;
  });
  Object.entries(modeCounts).forEach(([mode, count]) => {
    console.log(`  ${mode}: ${count}`);
  });

  console.log('\nProducts:');
  selectedProducts.forEach(p => {
    const existingById = existingMap.get(p.doc.source.originalId);
    const existingBySlug = existingMap.get(`slug:${p.doc.productId}`);
    const existing = existingById || existingBySlug;
    const status = existing ? 'UPDATE' : 'CREATE';
    console.log(`  [${status}] ${p.name} (${p.category}/${p.visualMode})`);
    if (p.hasMissingMedia) console.log(`    WARNING: missing-media.png detected`);
    if (p.heroImageCdnUrl) console.log(`    image: ${p.heroImageCdnUrl}`);
    if (p.galleryImages.length > 1) console.log(`    gallery: ${p.galleryImages.length - 1} extra images`);
    if (p.doc.variants.length > 0) console.log(`    variants: ${p.doc.variants.length}`);
  });

  if (dryRun) {
    console.log('\nDry run complete. No changes made.');
    return;
  }

  console.log('\n=== Starting Import ===');
  for (const item of selectedProducts) {
    const { doc, name, hasMissingMedia } = item;
    try {
      const existingId = existingMap.get(doc.source.originalId) || existingMap.get(`slug:${doc.productId}`);

      let heroImageRef = null;
      if (!hasMissingMedia && item.heroImageCdnUrl && item.galleryImages.length > 0) {
        const mediaId = item.galleryImages[0].id;
        if (mediaId) {
          try {
            heroImageRef = await uploadImageToSanity(client, mediaId, item.heroImageCdnUrl);
            summary.imagesUploaded++;
          } catch (err) {
            console.error(`  Failed to upload hero image for ${name}: ${err.message}`);
          }
        }
      }

      const galleryRefs = [];
      if (item.galleryImages.length > 1) {
        for (let i = 1; i < item.galleryImages.length; i++) {
          const img = item.galleryImages[i];
          try {
            const ref = await uploadImageToSanity(client, img.id, img.cdnUrl);
            galleryRefs.push(ref);
            summary.imagesUploaded++;
          } catch (err) {
            console.error(`  Failed to upload gallery image for ${name}: ${err.message}`);
          }
        }
      }

      const patchData = {
        productId: doc.productId,
        category: doc.category,
        visualMode: doc.visualMode,
        advisorTags: doc.advisorTags,
        source: doc.source,
        variants: doc.variants,
        technicalSpecifications: doc.technicalSpecifications,
        translations: doc.translations,
      };

      if (heroImageRef) patchData.heroImage = heroImageRef;
      if (galleryRefs.length > 0) patchData.gallery = galleryRefs;
      if (doc.modelId) patchData.modelId = doc.modelId;

      if (existingId) {
        await client.patch(existingId).set(patchData).commit();
        console.log(`UPDATED: ${name}`);
        summary.updated++;
      } else {
        await client.create({
          ...patchData,
          _type: 'product',
          _id: doc._id,
        });
        console.log(`CREATED: ${name}`);
        summary.created++;
      }
    } catch (error) {
      console.error(`ERROR importing ${name}: ${error.message}`);
      summary.errors.push({ name, error: error.message });
    }
  }

  console.log('\n=== Import Complete ===');
  console.log(`Created: ${summary.created}`);
  console.log(`Updated: ${summary.updated}`);
  console.log(`Images uploaded: ${summary.imagesUploaded}`);
  console.log(`Errors: ${summary.errors.length}`);
  if (summary.errors.length > 0) {
    summary.errors.forEach(e => console.log(`  ${e.name}: ${e.error}`));
  }
}

async function importSiteContent(dryRun = false) {
  const token = process.env.SANITY_API_TOKEN;
  if (!token && !dryRun) {
    console.error('ERROR: SANITY_API_TOKEN required for site content import.');
    process.exit(1);
  }

  const client = createSanityClient(token || 'dummy');
  const settingsId = await fetchSiteSettingsId(client);

  const servicesContent = [
    { _type: 'block', children: [{ _type: 'span', text: 'Services content imported from Wix /services page.' }] },
  ];
  const windowsDoorsContent = [
    { _type: 'block', children: [{ _type: 'span', text: 'Windows and doors content imported from Wix /services-7 page.' }] },
  ];

  if (dryRun) {
    console.log('\nDry run - would patch siteSettings with servicesContent and windowsDoorsContent');
    return;
  }

  const existing = await client.fetch(`*[_type == "siteSettings" && _id == $id][0] {
    translations[_type == "siteSettingsTranslation"] {
      _type,
      language,
      siteName,
      tagline
    }
  }`, { id: settingsId });

  const ltTranslation = {
    _type: 'siteSettingsTranslation',
    language: 'lt',
    siteName: existing?.translations?.[0]?.siteName || 'Kanapis',
    tagline: existing?.translations?.[0]?.tagline || '',
    servicesContent,
    windowsDoorsContent,
  };

  const otherTranslations = (existing?.translations || []).filter(t => t.language !== 'lt');
  const newTranslations = [ltTranslation, ...otherTranslations];

  await client.patch(settingsId).set({
    translations: newTranslations,
  }).commit();

  console.log('UPDATED: siteSettings with services and windows/doors content');
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const skipTranslations = args.includes('--skip-translations');
  const tokenIndex = args.indexOf('--token');
  const token = tokenIndex !== -1 ? args[tokenIndex + 1] : process.env.SANITY_API_TOKEN;
  if (token) process.env.SANITY_API_TOKEN = token;

  console.log('Wix to Sanity Import');
  console.log('====================');
  console.log(`Mode: ${dryRun ? 'DRY RUN' : 'LIVE'}`);
  console.log(`Skip translations: ${skipTranslations}`);
  console.log(`CSV: ${PRODUCTS_CSV}`);
  console.log(`Variants: ${VARIANTS_CSV}`);
  console.log('');

  await importProducts(dryRun, skipTranslations);
  
  if (!dryRun) {
    await importSiteContent(false);
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
