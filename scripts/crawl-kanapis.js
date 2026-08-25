import ContextDev from 'context.dev';
import fs from 'fs';
import path from 'path';

const API_KEY = process.env.CONTEXT_DEV_API_KEY;

if (!API_KEY) {
  console.error('ERROR: CONTEXT_DEV_API_KEY environment variable is required.');
  console.error('Set it before running this script:');
  console.error('  PowerShell: $env:CONTEXT_DEV_API_KEY = "ctxt_secret_..."');
  console.error('  CMD: set CONTEXT_DEV_API_KEY=ctxt_secret_...');
  console.error('Get your key at https://www.context.dev/dashboard/api-keys');
  process.exit(1);
}

const client = new ContextDev({ apiKey: API_KEY });

const START_URL = 'https://kanapis.com';
const OUTPUT_DIR = path.join(process.cwd(), 'docs', 'kanapis-crawl');
const MAX_PAGES = 100;
const MAX_DEPTH = 5;
const STOP_AFTER_MS = 60000;

function sanitizeFilename(name) {
  return name
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

async function main() {
  ensureDir(OUTPUT_DIR);

  console.log(`Crawling ${START_URL}...`);
  console.log(`Limits: maxPages=${MAX_PAGES}, maxDepth=${MAX_DEPTH}, stopAfterMs=${STOP_AFTER_MS}`);

  const crawl = await client.web.webCrawlMd({
    url: START_URL,
    maxPages: MAX_PAGES,
    maxDepth: MAX_DEPTH,
    stopAfterMs: STOP_AFTER_MS,
  });

  console.log(`\nCrawl complete: ${crawl.results.length} pages discovered`);

  const summary = {
    total: crawl.results.length,
    saved: 0,
    skipped: 0,
    errors: [],
  };

  for (const page of crawl.results) {
    try {
      const url = page.metadata.url || page.url;
      const title = page.metadata.title || sanitizeFilename(url);
      const slug = sanitizeFilename(title || new URL(url).pathname);
      const filename = `${slug}.json`;
      const filepath = path.join(OUTPUT_DIR, filename);

      const doc = {
        url,
        title,
        markdown: page.markdown,
        crawledAt: new Date().toISOString(),
        source: 'context.dev',
        contentType: page.contentType || 'text/html',
        locale: 'lt',
      };

      fs.writeFileSync(filepath, JSON.stringify(doc, null, 2), 'utf-8');
      summary.saved++;
      console.log(`  SAVED: ${filename} (${page.markdown.length} chars)`);
    } catch (err) {
      summary.skipped++;
      summary.errors.push({ url: page.metadata.url, error: err.message });
      console.error(`  ERROR saving ${page.metadata.url}: ${err.message}`);
    }
  }

  const summaryPath = path.join(OUTPUT_DIR, '_crawl-summary.json');
  fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2), 'utf-8');

  console.log(`\n=== Summary ===`);
  console.log(`Total pages: ${summary.total}`);
  console.log(`Saved: ${summary.saved}`);
  console.log(`Skipped: ${summary.skipped}`);
  console.log(`Output: ${OUTPUT_DIR}`);
  console.log(`Summary: ${summaryPath}`);

  if (summary.errors.length > 0) {
    console.log('\nErrors:');
    summary.errors.forEach(e => console.log(`  ${e.url}: ${e.error}`));
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
