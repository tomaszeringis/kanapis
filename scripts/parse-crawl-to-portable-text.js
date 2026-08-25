import fs from 'fs';
import path from 'path';

const INPUT_DIR = path.join(process.cwd(), 'docs', 'kanapis-crawl');
const OUTPUT_DIR = path.join(process.cwd(), 'docs', 'kanapis-portable-text');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function cleanMarkdown(md) {
  let cleaned = md.replace(/\\/g, '');
  
  const lines = cleaned.split('\n');
  const result = [];
  
  let inNav = true;
  let inCodeBlock = false;
  let codeBlockContent = [];
  let inFooter = false;
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    if (trimmed === 'top of page') {
      inNav = true;
      continue;
    }
    
    if (trimmed === 'bottom of page') {
      inFooter = true;
      continue;
    }
    
    if (inNav) {
      if (trimmed === 'Log In') {
        inNav = false;
      }
      continue;
    }
    
    if (inFooter) {
      continue;
    }
    
    if (trimmed === '```') {
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeBlockContent = [];
      } else {
        inCodeBlock = false;
        const blockText = codeBlockContent.join('\n').trim();
        if (blockText) {
          result.push(blockText);
        }
      }
      continue;
    }
    
    if (inCodeBlock) {
      codeBlockContent.push(line);
      continue;
    }
    
    if (trimmed === '') {
      result.push('');
      continue;
    }
    
    const stopMarkers = [
      'RELATED PRODUCTS',
      'PRODUCTS',
      'CUSTOMER SERVICE',
      'ABOUT US',
      'RESOURCES',
      'FOLLOW',
      'WE ACCEPT THE FOLLOWING PAYING METHODS',
    ];
    
    if (stopMarkers.some(marker => trimmed === marker || trimmed.startsWith(marker))) {
      break;
    }
    
    const footerMarkers = [
      'SettingsAccept',
      'Share on Facebook',
      'Pin on Pinterest',
      'Share on WhatsApp',
      'Share on X',
      'Instagram',
      'Facebook',
      'YouTube',
      'Twitter',
      'Pinterest',
      'Wooden Sheds',
      'Contact Us',
      'Services',
      'Help Center',
      'About Us',
      'Deals & Offers',
      'DIY Projects & Ideas',
      'Shipping & Returns',
      'Terms & Conditions',
      'Payment Methods',
    ];
    
    if (footerMarkers.some(marker => trimmed === marker || trimmed.startsWith(marker))) {
      continue;
    }
    
    if (trimmed.startsWith('[') && trimmed.includes('Price')) {
      continue;
    }
    
    if (/^(Color\*|Select|Quantity\*|Request for quote|Width mm\*|Installation method\*|Sensor Size\*|Focus\*|Ships From\*|Emitting Color\*)$/i.test(trimmed)) {
      continue;
    }
    
    result.push(line);
  }
  
  let text = result.join('\n');
  text = text.replace(/\n{3,}/g, '\n\n');
  text = text.trim();
  
  if (!text) return '';
  
  return text;
}

function markdownToPortableText(md) {
  const cleaned = cleanMarkdown(md);
  if (!cleaned) return [];
  
  const blocks = [];
  const lines = cleaned.split('\n');
  let currentParagraph = [];
  let inList = false;
  let listItems = [];

  function flushParagraph() {
    const text = currentParagraph.join(' ').trim();
    if (text && text.length > 1) {
      blocks.push({
        _type: 'block',
        children: [{ _type: 'span', text }],
      });
    }
    currentParagraph = [];
  }

  function flushList() {
    if (listItems.length > 0) {
      blocks.push({
        _type: 'block',
        listItem: 'bullet',
        children: listItems.map(item => ({
          _type: 'list-item',
          children: [{ _type: 'span', text: item }],
        })),
      });
    }
    listItems = [];
    inList = false;
  }

  for (const line of lines) {
    const trimmed = line.trim();
    
    if (trimmed.startsWith('- ')) {
      flushParagraph();
      inList = true;
      listItems.push(trimmed.slice(2).trim());
      continue;
    }
    
    if (inList) {
      flushList();
    }
    
    if (trimmed === '') {
      flushParagraph();
      continue;
    }
    
    if (trimmed.startsWith('#')) {
      flushParagraph();
      const level = trimmed.match(/^#+/)[0].length;
      const text = trimmed.replace(/^#+\s*/, '').trim();
      const style = level === 1 ? 'h1' : level === 2 ? 'h2' : 'h3';
      blocks.push({
        _type: 'block',
        style,
        children: [{ _type: 'span', text }],
      });
      continue;
    }
    
    currentParagraph.push(trimmed);
  }

  flushParagraph();
  flushList();

  return blocks.filter(b => {
    const text = b.children?.map(c => c.text || '').join('') || '';
    return text.length > 1;
  });
}

function extractProductData(page) {
  const url = page.url;
  const title = page.title || '';
  const md = page.markdown || '';
  
  const isProductPage = url.includes('/product-page/') || url.includes('/products/');
  const isServicePage = url.includes('/services') || url.includes('/services-7');
  
  const descriptionBlocks = markdownToPortableText(md);
  
  const shortDescription = descriptionBlocks
    .filter(b => b._type === 'block' && !b.style && !b.listItem)
    .slice(0, 2)
    .map(b => b.children?.map(c => c.text || '').join('') || '')
    .join(' ')
    .slice(0, 200);

  const category = classifyPage(url, title);
  
  if (category === 'electrical') {
    return null;
  }
  
  const specs = extractSpecs(md);
  
  const relatedProducts = extractRelatedProducts(md);
  
  return {
    url,
    title,
    shortDescription,
    description: descriptionBlocks,
    category,
    isProductPage,
    isServicePage,
    technicalSpecifications: specs,
    relatedProducts,
    locale: page.locale || 'lt',
  };
}

function classifyPage(url, title) {
  if (url.includes('/product-page/') || url.includes('/products/')) {
    const lower = title.toLowerCase();
    if (lower.includes('pergola')) return 'pergolas';
    if (lower.includes('blind') || lower.includes('tvora') || lower.includes('fence')) return 'fencing';
    if (lower.includes('t45') || lower.includes('t20') || lower.includes('t16') || lower.includes('t11') || lower.includes('t4') || lower.includes('sinusinis') || lower.includes('arkinis') || lower.includes('valcuoti') || lower.includes('auska') || lower.includes('skalvis') || lower.includes('lygi skarda')) return 'roofing';
    if (lower.includes('shed') || lower.includes('garage')) return 'sheds';
    if (lower.includes('camera') || lower.includes('light') || lower.includes('drill')) return 'electrical';
    return 'products';
  }
  if (url.includes('/services')) return 'services';
  if (url.includes('/services-7')) return 'windows-doors';
  if (url.includes('/shop')) return 'shop';
  if (url.includes('/about-us')) return 'about';
  if (url.includes('/contact')) return 'contact';
  return 'other';
}

function extractSpecs(md) {
  const specs = {};
  
  const lengthMatch = md.match(/Available length[:\s]*from\s+(\d+)\s*mm\s+to\s+(\d+)\s*mm/i);
  if (lengthMatch) {
    specs.availableLength = `${lengthMatch[1]}–${lengthMatch[2]} mm`;
  }
  
  const patterns = [
    { key: 'profileHeight', regex: /Profile height[:\s]*(\d+(?:\.\d+)?)\s*mm/i },
    { key: 'coveredWidth', regex: /Covered width[:\s]*(\d+(?:\.\d+)?)\s*mm/i },
    { key: 'overallWidth', regex: /Overall width[:\s]*(\d+(?:\.\d+)?)\s*mm/i },
    { key: 'sheetThickness', regex: /Sheet thickness[:\s]*(\d+(?:\.\d+)?)\s*mm/i },
    { key: 'productWeight', regex: /Weight[:\s]*(\d+(?:\.\d+)?)\s*kg/i },
    { key: 'minimumSlope', regex: /Minimum slope[:\s]*(\d+(?:\.\d+)?)\s*degrees?/i },
    { key: 'minimumBendingRadius', regex: /Minimum bending radius[:\s]*(\d+(?:\.\d+)?)\s*m/i },
    { key: 'waveStep', regex: /Wave step[:\s]*(\d+(?:\.\d+)?)\s*mm/i },
    { key: 'waveHeight', regex: /Wave height[:\s]*(\d+(?:\.\d+)?)\s*mm/i },
  ];
  
  for (const p of patterns) {
    const match = md.match(p.regex);
    if (match) {
      specs[p.key] = parseFloat(match[1]);
    }
  }
  
  const coatings = [];
  const coatingRegex = /(Alucinkas|Poliesteris\s+\w+|Ultramat\s+\w+|Struktūrinis\s+\w+|Struktūrinis\s+Medis)/gi;
  let coatingMatch;
  while ((coatingMatch = coatingRegex.exec(md)) !== null) {
    if (!coatings.find(c => c.name === coatingMatch[1])) {
      coatings.push({ name: coatingMatch[1], thickness: '', aestheticWarranty: '', technicalWarranty: '' });
    }
  }
  if (coatings.length > 0) specs.coatings = coatings;
  
  return Object.keys(specs).length > 0 ? specs : null;
}

function extractRelatedProducts(md) {
  const products = [];
  const regex = /\[([^\]]+)\\\\ \\(?:\\\\)? Price[^\]]*\]\(([^)]+)\)/g;
  let match;
  while ((match = regex.exec(md)) !== null) {
    products.push({
      title: match[1].replace(/\\\\/g, '').replace(/\\/g, '').trim(),
      url: match[2],
    });
  }
  return products.slice(0, 10);
}

function processPage(filePath) {
  const raw = fs.readFileSync(filePath, 'utf-8');
  const page = JSON.parse(raw);
  const data = extractProductData(page);
  
  if (!data) {
    return { filename: path.basename(filePath), category: 'electrical', isProductPage: false, descriptionLength: 0, skipped: true };
  }
  
  const slug = slugify(data.title || path.basename(filePath, '.json'));
  const filename = `${slug}.json`;
  const outputPath = path.join(OUTPUT_DIR, filename);
  
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf-8');
  
  return { filename, category: data.category, isProductPage: data.isProductPage, descriptionLength: data.description.length, skipped: false };
}

function main() {
  ensureDir(OUTPUT_DIR);
  
  const files = fs.readdirSync(INPUT_DIR)
    .filter(f => f.endsWith('.json') && !f.startsWith('_'))
    .sort();
  
  console.log(`Processing ${files.length} pages...`);
  
  const summary = {
    total: files.length,
    processed: 0,
    skipped: 0,
    excluded: 0,
    byCategory: {},
    products: [],
    services: [],
    other: [],
  };
  
  for (const file of files) {
    const inputPath = path.join(INPUT_DIR, file);
    try {
      const result = processPage(inputPath);
      
      if (result.skipped) {
        summary.excluded++;
        console.log(`  SKIP: ${result.filename} → ${result.category}`);
        continue;
      }
      
      summary.processed++;
      
      summary.byCategory[result.category] = (summary.byCategory[result.category] || 0) + 1;
      
      if (result.isProductPage) {
        summary.products.push(result.filename);
      } else if (result.category === 'services' || result.category === 'windows-doors') {
        summary.services.push(result.filename);
      } else {
        summary.other.push(result.filename);
      }
      
      console.log(`  OK: ${result.filename} → ${result.category} (${result.descriptionLength} blocks)`);
    } catch (err) {
      summary.skipped++;
      console.error(`  ERROR: ${file}: ${err.message}`);
    }
  }
  
  const summaryPath = path.join(OUTPUT_DIR, '_parsing-summary.json');
  fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2), 'utf-8');
  
  console.log(`\n=== Summary ===`);
  console.log(`Total files: ${summary.total}`);
  console.log(`Processed: ${summary.processed}`);
  console.log(`Excluded: ${summary.excluded}`);
  console.log(`Skipped (errors): ${summary.skipped}`);
  console.log(`\nCategories:`);
  Object.entries(summary.byCategory).forEach(([cat, count]) => {
    console.log(`  ${cat}: ${count}`);
  });
  console.log(`\nProducts: ${summary.products.length}`);
  console.log(`Services: ${summary.services.length}`);
  console.log(`Other: ${summary.other.length}`);
}

main();
