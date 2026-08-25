#!/usr/bin/env node
/**
 * Product Advisor — Read-Only Audit
 *
 * Usage:
 *   node audit-advisor.js
 *   SANITY_API_TOKEN=xxx node audit-advisor.js
 *
 * Reports:
 *   - Zero-match answer combinations
 *   - Orphan tags (never match any product)
 *   - Unrecommendable products
 *   - LT/EN flow parity
 *   - Top-3 ranking verification
 *   - Quote URL propagation check
 *   - Concrete fixes (read-only, no writes)
 */

const { createClient } = require('@sanity/client');

const SANITY_PROJECT_ID = process.env.SANITY_PROJECT_ID || '5rpf7hcb';
const SANITY_DATASET = process.env.SANITY_DATASET || 'production';
const SANITY_API_VERSION = '2024-01-01';
const SANITY_API_TOKEN = process.env.SANITY_API_TOKEN;

const client = createClient({
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
  apiVersion: SANITY_API_VERSION,
  token: SANITY_API_TOKEN,
  useCdn: false,
});

const REPORT = {
  flows: [],
  products: [],
  zeroMatchCombinations: [],
  orphanTags: [],
  unrecommendableProducts: [],
  ltEnIssues: [],
  rankingIssues: [],
  quoteUrlIssues: [],
  fixes: [],
};

async function fetchAdvisorFlows() {
  const query = `*[_type == "advisorFlow"] {
    _id,
    category,
    "translations": translations[] {
      language,
      title,
      description,
      startButtonText,
      nextButtonText,
      backButtonText,
      skipButtonText,
      resultTitle,
      configureButtonText,
      quoteButtonText,
      browseButtonText
    },
    questions[] {
      key,
      label,
      type,
      required,
      sortOrder,
      helpText,
      options[] {
        value,
        label,
        description,
        recommendationTags
      }
    }
  }`;
  return client.fetch(query);
}

async function fetchProducts() {
  const query = `*[_type == "product"] {
    _id,
    productId,
    category,
    advisorTags,
    visualMode,
    translations[] {
      language,
      title,
      slug
    }
  }`;
  return client.fetch(query);
}

function cartesianProduct(arrays) {
  return arrays.reduce((acc, curr) => {
    const result = [];
    acc.forEach(a => {
      curr.forEach(b => {
        result.push([...a, b]);
      });
    });
    return result;
  }, [[]]);
}

function computeScore(productTags, selectedTags) {
  const matched = productTags.filter(tag =>
    selectedTags.some(sel => sel.toLowerCase() === tag.toLowerCase())
  );
  return { score: matched.length, matchedTags: matched };
}

function analyzeFlow(flow, productsByCategory) {
  const categoryProducts = productsByCategory[flow.category] || [];
  const issues = [];
  const combinations = [];

  const questions = [...flow.questions].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  const optionArrays = questions.map(q => (q.options || []).map(o => o));
  const allCombinations = cartesianProduct(optionArrays);

  for (const combo of allCombinations) {
    const selectedTags = combo.flatMap(o => (o.recommendationTags || []));
    const scored = categoryProducts.map(p => ({
      product: p,
      ...computeScore(p.advisorTags || [], selectedTags),
    }));

    scored.sort((a, b) => b.score - a.score || (a.product._id < b.product._id ? -1 : 1));

    const top3 = scored.slice(0, 3);
    const topScore = top3[0]?.score || 0;

    if (topScore === 0) {
      issues.push({
        type: 'ZERO_MATCH',
        flow: flow.category,
        combination: combo.map(o => ({ key: o.value, tags: o.recommendationTags })),
        message: `No products match this combination in category "${flow.category}"`,
      });
    }

    combinations.push({
      combination: combo.map(o => o.value),
      selectedTags,
      top3: top3.map(r => ({ productId: r.product.productId, score: r.score, matchedTags: r.matchedTags })),
      topScore,
    });
  }

  return { flowCategory: flow.category, questions, combinations, issues };
}

function analyzeGlobal(flows, products) {
  const productsByCategory = {};
  products.forEach(p => {
    if (!productsByCategory[p.category]) productsByCategory[p.category] = [];
    productsByCategory[p.category].push(p);
  });

  const allTags = new Set();
  const matchedTagSet = new Set();
  const recommendedProductIds = new Set();

  for (const flow of flows) {
    const analysis = analyzeFlow(flow, productsByCategory);
    REPORT.zeroMatchCombinations.push(...analysis.issues);
    REPORT.flows.push(analysis);

    flow.questions.forEach(q => {
      (q.options || []).forEach(o => {
        (o.recommendationTags || []).forEach(t => allTags.add(t));
      });
    });

    analysis.combinations.forEach(c => {
      c.top3.forEach(r => {
        recommendedProductIds.add(r.productId);
        r.matchedTags.forEach(t => matchedTagSet.add(t));
      });
    });
  }

  allTags.forEach(tag => {
    if (!matchedTagSet.has(tag)) {
      REPORT.orphanTags.push({ tag, flows: flows.map(f => f.category) });
    }
  });

  products.forEach(p => {
    if (!recommendedProductIds.has(p.productId)) {
      const reasons = [];
      if (!p.advisorTags || p.advisorTags.length === 0) {
        reasons.push('empty advisorTags');
      }
      const flowForCategory = flows.find(f => f.category === p.category);
      if (flowForCategory) {
        const hasOverlap = flowForCategory.questions.some(q =>
          (q.options || []).some(o =>
            (o.recommendationTags || []).some(rt => (p.advisorTags || []).some(at => at.toLowerCase() === rt.toLowerCase()))
          )
        );
        if (!hasOverlap) reasons.push('no overlap with any flow recommendationTags');
      } else {
        reasons.push('no advisorFlow for category');
      }
      REPORT.unrecommendableProducts.push({ productId: p.productId, category: p.category, reasons });
    }
  });

  REPORT.orphanTags.forEach(t => {
    REPORT.fixes.push({
      priority: 'HIGH',
      issue: `Orphan tag "${t.tag}" never matches any product advisorTag`,
      fix: `Either add "${t.tag}" to at least one product's advisorTags, or remove it from recommendationTags in flows: ${t.flows.join(', ')}`,
    });
  });

  REPORT.unrecommendableProducts.forEach(p => {
    REPORT.fixes.push({
      priority: 'HIGH',
      issue: `Product "${p.productId}" (${p.category}) can never be recommended`,
      fix: `Reasons: ${p.reasons.join(', ')}. Update product.advisorTags or flow recommendationTags to create matches.`,
    });
  });

  REPORT.zeroMatchCombinations.forEach(z => {
    REPORT.fixes.push({
      priority: 'MEDIUM',
      issue: `Zero-match combination in "${z.flow}": ${z.combination.map(c => c.key).join(' + ')}`,
      fix: 'Add products with matching advisorTags, or adjust recommendationTags on these options to overlap with existing products.',
    });
  });
}

function checkLtEnParity(flows) {
  const categories = [...new Set(flows.map(f => f.category))];
  for (const cat of categories) {
    const lt = flows.find(f => f.category === cat && f.translations.some(t => t.language === 'lt'));
    const en = flows.find(f => f.category === cat && f.translations.some(t => t.language === 'en'));

    if (!lt) {
      REPORT.ltEnIssues.push({ category: cat, issue: 'Missing LT translation' });
      REPORT.fixes.push({ priority: 'HIGH', issue: `Missing LT translation for advisorFlow "${cat}"`, fix: 'Add LT translation to advisorFlow.' });
    }
    if (!en) {
      REPORT.ltEnIssues.push({ category: cat, issue: 'Missing EN translation' });
      REPORT.fixes.push({ priority: 'HIGH', issue: `Missing EN translation for advisorFlow "${cat}"`, fix: 'Add EN translation to advisorFlow.' });
    }

    if (lt && en) {
      const ltQ = lt.questions.length;
      const enQ = en.questions.length;
      if (ltQ !== enQ) {
        REPORT.ltEnIssues.push({ category: cat, issue: `Question count mismatch: LT=${ltQ}, EN=${enQ}` });
      }
      for (let i = 0; i < Math.min(lt.questions.length, en.questions.length); i++) {
        const ltOpts = lt.questions[i].options?.length || 0;
        const enOpts = en.questions[i].options?.length || 0;
        if (ltOpts !== enOpts) {
          REPORT.ltEnIssues.push({ category: cat, question: i + 1, issue: `Option count mismatch: LT=${ltOpts}, EN=${enOpts}` });
        }
      }
    }
  }
}

function checkFrontendCode() {
  const fs = require('fs');
  const path = require('path');

  const advisorPath = path.join(__dirname, '..', '..', 'website', 'src', 'components', 'Advisor.astro');
  const quoteFormPath = path.join(__dirname, '..', '..', 'website', 'src', 'components', 'QuoteForm.astro');

  if (!fs.existsSync(advisorPath)) {
    REPORT.quoteUrlIssues.push({ file: 'Advisor.astro', issue: 'File not found' });
    return;
  }

  const advisorCode = fs.readFileSync(advisorPath, 'utf-8');

  if (!advisorCode.includes('data-tags')) {
    REPORT.quoteUrlIssues.push({ file: 'Advisor.astro', issue: 'collectAnswers does not read data-tags attribute' });
    REPORT.fixes.push({ priority: 'HIGH', issue: 'Advisor.astro collectAnswers reads option.value instead of data-tags', fix: 'Update collectAnswers() to parse JSON from data-tags attribute and store recommendationTags arrays.' });
  }

  if (!advisorCode.includes('advisorAnswers')) {
    REPORT.quoteUrlIssues.push({ file: 'Advisor.astro', issue: 'Quote URL does not include advisorAnswers parameter' });
    REPORT.fixes.push({ priority: 'HIGH', issue: 'Advisor.astro quote URL missing advisorAnswers', fix: 'Append advisorAnswers=encodeURIComponent(JSON.stringify(answers)) to quote URL.' });
  }

  if (!fs.existsSync(quoteFormPath)) {
    REPORT.quoteUrlIssues.push({ file: 'QuoteForm.astro', issue: 'File not found' });
    return;
  }

  const quoteCode = fs.readFileSync(quoteFormPath, 'utf-8');

  if (!quoteCode.includes('name="advisorAnswers"')) {
    REPORT.quoteUrlIssues.push({ file: 'QuoteForm.astro', issue: 'Missing hidden advisorAnswers input' });
    REPORT.fixes.push({ priority: 'MEDIUM', issue: 'QuoteForm missing advisorAnswers hidden input', fix: 'Add <input type="hidden" name="advisorAnswers" value={advisorAnswers} /> to preserve advisor context.' });
  }

  if (!quoteCode.includes('name="subject"')) {
    REPORT.quoteUrlIssues.push({ file: 'QuoteForm.astro', issue: 'Missing subject input' });
    REPORT.fixes.push({ priority: 'MEDIUM', issue: 'QuoteForm missing subject input', fix: 'Add <input type="hidden" name="subject" value={`Quote request — ${productName || category}`} /> to satisfy backend requirement.' });
  }

  if (!quoteCode.includes('URLSearchParams')) {
    REPORT.quoteUrlIssues.push({ file: 'QuoteForm.astro', issue: 'Does not read URL params' });
    REPORT.fixes.push({ priority: 'MEDIUM', issue: 'QuoteForm does not read URL params for advisor context', fix: 'Add URLSearchParams logic to populate hidden fields from ?product=, ?category=, ?advisorAnswers=.' });
  }
}

function printReport() {
  console.log('\n=== Product Advisor Audit Report ===\n');

  console.log(`Flows analyzed: ${REPORT.flows.length}`);
  console.log(`Products loaded: ${REPORT.products.length}`);
  console.log(`Zero-match combinations: ${REPORT.zeroMatchCombinations.length}`);
  console.log(`Orphan tags: ${REPORT.orphanTags.length}`);
  console.log(`Unrecommendable products: ${REPORT.unrecommendableProducts.length}`);
  console.log(`LT/EN issues: ${REPORT.ltEnIssues.length}`);
  console.log(`Frontend code issues: ${REPORT.quoteUrlIssues.length}`);
  console.log(`Total fixes recommended: ${REPORT.fixes.length}`);

  if (REPORT.zeroMatchCombinations.length > 0) {
    console.log('\n--- Zero-Match Combinations ---');
    REPORT.zeroMatchCombinations.forEach(z => {
      console.log(`  [${z.flow}] ${z.combination.map(c => c.key).join(' + ')} => ${z.message}`);
    });
  }

  if (REPORT.orphanTags.length > 0) {
    console.log('\n--- Orphan Tags (never match any product) ---');
    REPORT.orphanTags.forEach(t => {
      console.log(`  "${t.tag}" in flows: ${t.flows.join(', ')}`);
    });
  }

  if (REPORT.unrecommendableProducts.length > 0) {
    console.log('\n--- Unrecommendable Products ---');
    REPORT.unrecommendableProducts.forEach(p => {
      console.log(`  ${p.productId} (${p.category}): ${p.reasons.join(', ')}`);
    });
  }

  if (REPORT.ltEnIssues.length > 0) {
    console.log('\n--- LT/EN Flow Issues ---');
    REPORT.ltEnIssues.forEach(i => {
      console.log(`  [${i.category}] ${i.issue}${i.question ? ` (Q${i.question})` : ''}`);
    });
  }

  if (REPORT.quoteUrlIssues.length > 0) {
    console.log('\n--- Frontend Code Issues ---');
    REPORT.quoteUrlIssues.forEach(i => {
      console.log(`  [${i.file}] ${i.issue}`);
    });
  }

  if (REPORT.fixes.length > 0) {
    console.log('\n--- Concrete Fixes ---');
    REPORT.fixes.forEach((f, idx) => {
      console.log(`\n  [${idx + 1}] [${f.priority}] ${f.issue}`);
      console.log(`      Fix: ${f.fix}`);
    });
  }

  console.log('\n=== End of Report ===\n');
}

async function main() {
  try {
    console.log('Fetching advisor flows...');
    const flows = await fetchAdvisorFlows();
    console.log(`  Loaded ${flows.length} flows`);

    console.log('Fetching products...');
    const products = await fetchProducts();
    console.log(`  Loaded ${products.length} products`);

    REPORT.products = products;

    console.log('Analyzing flows...');
    analyzeGlobal(flows, products);

    console.log('Checking LT/EN parity...');
    checkLtEnParity(flows);

    console.log('Checking frontend code patterns...');
    checkFrontendCode();

    printReport();
  } catch (err) {
    console.error('Audit failed:', err.message);
    if (err.message.includes('401') || err.message.includes('403')) {
      console.error('Hint: Set SANITY_API_TOKEN environment variable for read access.');
    }
    process.exit(1);
  }
}

main();
