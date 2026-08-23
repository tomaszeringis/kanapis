#!/usr/bin/env node
/**
 * Import extracted Wix content into Sanity CMS.
 *
 * Usage:
 *   node import_wix_to_sanity.js wix-content.json --token SANITY_API_TOKEN
 *   node import_wix_to_sanity.js wix-content.json --dry-run
 */

const { createClient } = require('@sanity/client');
const fs = require('fs');
const path = require('path');

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function extractProductSlug(url) {
  if (url.includes('/product-page/')) {
    return url.split('/product-page/').pop().replace(/\/$/, '');
  }
  if (url.includes('/products/')) {
    return url.split('/products/').pop().replace(/\/$/, '');
  }
  return url.replace(/\/$/, '').split('/').pop();
}

function mapWixToSanityProduct(page) {
  const url = page.url || '';
  const title = page.title || '';
  const bodyText = page.body_text || '';
  const pageType = page.page_type || '';

  if (pageType !== 'product') return null;

  const productName = title.replace(' | Kanapis', '').trim();
  if (!productName) return null;

  const slug = extractProductSlug(url);
  const paragraphs = bodyText.split('\n\n').filter(p => p.trim().length > 20);
  const shortDescription = paragraphs[0]?.trim().slice(0, 200) || '';
  const descriptionBlocks = paragraphs.slice(1)
    .filter(p => p.trim().length > 20)
    .map(p => ({
      _type: 'block',
      children: [{ _type: 'span', text: p.trim() }]
    }));

  const images = page.images || [];
  const heroImage = images.find(img => img.src && img.src.includes('wixstatic.com'))?.src || null;

  return {
    productId: slug,
    modelId: `${slug}-v1`,
    title_lt: productName,
    title_en: productName,
    short_description_lt: shortDescription,
    short_description_en: shortDescription,
    description_lt: descriptionBlocks,
    description_en: descriptionBlocks,
    slug_lt: slug,
    slug_en: slug,
    hero_image_url: heroImage,
    page_type: pageType,
  };
}

async function importToSanity(pages, token, dryRun = false) {
  const client = createClient({
    projectId: '5rpf7hcb',
    dataset: 'production',
    apiVersion: '2024-01-01',
    token: token,
    useCdn: false,
  });

  const products = pages.filter(page => page.page_type === 'product').map(mapWixToSanityProduct).filter(Boolean);
  console.error(`Found ${products.length} products to import`);

  if (dryRun) {
    console.log('\nDry run - would import these products:');
    products.slice(0, 5).forEach(p => console.log(`  - ${p.productId}: ${p.title_lt}`));
    if (products.length > 5) console.log(`  ... and ${products.length - 5} more`);
    return;
  }

  for (const product of products) {
    try {
      const existing = await client.fetch(
        `*[_type == "product" && productId == "${product.productId}"][0]`
      );

      const translation = {
        _type: 'translation',
        language: 'lt',
        title: product.title_lt,
        shortDescription: product.short_description_lt,
        description: product.description_lt,
        slug: { _type: 'slug', current: product.slug_lt }
      };

      if (existing) {
        console.log(`Updating: ${product.productId}`);
        await client.patch(existing._id).set({
          translations: [translation, {
            _type: 'translation',
            language: 'en',
            title: product.title_en,
            shortDescription: product.short_description_en,
            description: product.description_en,
            slug: { _type: 'slug', current: product.slug_en }
          }]
        }).commit();
        console.log(`  Updated: ${product.productId}`);
      } else {
        console.log(`Creating: ${product.productId}`);
        await client.create({
          _type: 'product',
          productId: product.productId,
          modelId: product.modelId,
          translations: [translation, {
            _type: 'translation',
            language: 'en',
            title: product.title_en,
            shortDescription: product.short_description_en,
            description: product.description_en,
            slug: { _type: 'slug', current: product.slug_en }
          }]
        });
        console.log(`  Created: ${product.productId}`);
      }
    } catch (error) {
      console.error(`  Error importing ${product.productId}: ${error.message}`);
    }
  }

  console.log('\nImport complete!');
}

async function main() {
  const args = process.argv.slice(2);
  const inputPath = args[0];
  const dryRun = args.includes('--dry-run');
  const tokenIndex = args.indexOf('--token');
  const token = tokenIndex !== -1 ? args[tokenIndex + 1] : process.env.SANITY_API_TOKEN;

  if (!inputPath) {
    console.error('Usage: node import_wix_to_sanity.js <input.json> [--token TOKEN] [--dry-run]');
    process.exit(1);
  }

  const pages = JSON.parse(fs.readFileSync(inputPath, 'utf-8'));
  console.error(`Loaded ${pages.length} pages from ${inputPath}`);

  if (!token && !dryRun) {
    console.error('ERROR: Sanity API token required. Use --token or set SANITY_API_TOKEN.');
    process.exit(1);
  }

  await importToSanity(pages, token || 'dummy', dryRun);
}

main().catch(console.error);
