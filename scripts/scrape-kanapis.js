import ContextDev from 'context.dev';

const client = new ContextDev({
  apiKey: 'ctxt_secret_1cdf661e86494de0a6341b90637f6ef1',
});

async function main() {
  console.log('Testing direct HTML scrape...');
  
  try {
    const html = await client.web.webScrapeHTML({
      url: 'https://kanapis.com',
    });
    console.log('HTML length:', html.html.length);
    console.log('HTML preview:', html.html.slice(0, 1000));
  } catch (e) {
    console.error('HTML scrape error:', e.message);
  }

  console.log('\nTesting image scrape...');
  
  try {
    const result = await client.web.webScrapeImages({
      url: 'https://kanapis.com',
    });
    console.log(`Found ${result.images.length} images`);
    for (const image of result.images.slice(0, 10)) {
      console.log(image.src, image.alt);
    }
  } catch (e) {
    console.error('Image scrape error:', e.message);
  }

  console.log('\nTesting extraction...');
  
  try {
    const result = await client.web.extract({
      url: 'https://kanapis.com',
      schema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          products: { type: 'array', items: { type: 'string' } },
        },
      },
    });
    console.log('Extracted data:', JSON.stringify(result.data, null, 2));
  } catch (e) {
    console.error('Extract error:', e.message);
  }
}

main().catch(console.error);
