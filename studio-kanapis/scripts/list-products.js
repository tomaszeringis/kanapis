import { createClient } from '@sanity/client';

const client = createClient({
  projectId: process.env.SANITY_PROJECT_ID || '5rpf7hcb',
  dataset: process.env.SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token: process.env.SANITY_API_TOKEN,
  useCdn: false,
});

async function listProducts() {
  const query = `*[_type == "product"] {
    _id,
    productId,
    modelId,
    translations[] {
      language,
      title,
      shortDescription,
      description,
      slug
    },
    heroImage {
      asset {
        _ref
        url
      }
    },
    configurationDefaults,
    configurationOptions
  }`;
  const products = await client.fetch(query);
  console.log(`Found ${products.length} products in Sanity:`);
  products.forEach(p => {
    const lt = p.translations.find(t => t.language === 'lt');
    const en = p.translations.find(t => t.language === 'en');
    console.log(`  - ${p.productId}: LT="${lt?.title}", EN="${en?.title}"`);
    console.log(`    heroImage: ${p.heroImage?.asset?.url ? 'YES' : 'NO'}`);
    console.log(`    description: ${lt?.description ? 'YES' : 'NO'}`);
  });
  return products;
}

async function updateProduct(productId, updates) {
  try {
    const result = await client.patch(productId).set(updates).commit();
    console.log(`Updated: ${result.productId}`);
    return result;
  } catch (error) {
    console.error(`Failed to update ${productId}:`, error);
    return null;
  }
}

async function main() {
  const products = await listProducts();
  
  // Example: Update a specific product with new data
  // await updateProduct('pergola-classic', {
  //   'translations[0].description': [{ _type: 'block', children: [{ _type: 'span', text: 'New description' }] }]
  // });
  
  console.log('\nDone. Use updateProduct() to modify individual products.');
}

main();
