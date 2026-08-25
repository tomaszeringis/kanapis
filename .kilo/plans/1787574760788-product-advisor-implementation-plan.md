# Product Advisor — Implementation Plan

## 1. Repository Findings

### 1.1 Architecture
- **Sanity** (studio-kanapis/): Content/product source of truth. Schemas: `product`, `advisorFlow`, `siteSettings`
- **Astro** (website/): Storefront/UI. Routes for products, categories, configure (advisor), contact
- **Backend** (backend/): Azure Functions Python app with `POST /api/contact` (SMTP, rate limit, reCAPTCHA)
- **Frontend** (frontend/): Protected 3D configurator (Three.js web component)

### 1.2 Product Advisor State
- `Advisor.astro` (website/src/components/:1) — Complete wizard with inline JS
- `AdvisorProgress.astro:1` — Progress bar, actively used
- `AdvisorQuestion.astro:1` — **Dead code**: imported by Advisor.astro:4 but never rendered
- `AdvisorResult.astro:1` — **Dead code**: imported by Advisor.astro:6 but never rendered
- `recommendationEngine.ts:1` — **Dead code**: only imported by AdvisorResult.astro
- `seed-advisor-flows.js:1` — Seeds 3 advisorFlows (pergolas, fencing, roofing) with English `recommendationTags`
- Configure pages (`/en/configure/[category].astro:1`, `/lt/konfiguruoti/[category].astro:1`) — Already fetch advisorFlow + products, pass to Advisor.astro
- Category pages (6 total) — Product grid, **no "Help me choose" CTA**
- `QuoteForm.astro:29` — Posts JSON to `/api/contact` with: name, email, phone, message, category, productId, productName

### 1.3 Critical Bug
`Advisor.astro:167-181` — `collectAnswers()` stores option `value` (e.g. `"residential"`) instead of reading `recommendationTags` from the `data-tags` attribute on selected inputs. Scoring against `product.advisorTags` uses option values, not recommendation tags.

### 1.4 Tag Vocabulary Mismatch
Seed advisor flow `recommendationTags` are English semantic tags (e.g. `residential`, `privacy`, `trapezoidal`). Wix import sets `advisorTags` from Lithuanian SEO keyword terms (e.g. `skardine trapecine danga stogui ir fasadui`). **Zero overlap** — exact matching produces 0 results for all products.

### 1.5 Missing `/api/contact` Route
No Astro API route exists at `website/src/pages/api/contact.ts`. QuoteForm posts to `/api/contact` which would 404. Backend Azure Function exists at `backend/function_app.py:95` but is a separate deployment.

### 1.6 QuoteForm/Backend Payload Mismatch
QuoteForm sends: name, email, phone, message, category, productId, productName
Backend expects: name, email, subject, message, recaptchaToken, website (honeypot)
- Missing `subject` field
- Honeypot field name mismatch: QuoteForm uses `name_hp`, backend expects `website`
- No reCAPTCHA integration in QuoteForm (backend makes it optional if env var not set)

### 1.7 Wix Import
`import-wix-products.js:1` — Dry-run confirms 22 importable products (11 roofing, 9 fencing, 2 pergolas). Sets `advisorTags` from SEO keywords. Has exclusion list for electrical/shed products.

### 1.8 Sanity Schemas (already complete)
- `product.ts:1` — Has `advisorTags[]`, `category` (string with list), `visualMode` (string with list, optional), embedded `variants`, `technicalSpecifications`, `gallery`, `heroImage`
- `advisorFlow.ts:1` — Full schema: `advisorFlow` (document), `advisorQuestion` (embedded), `advisorOption` (embedded), `advisorFlowTranslation` (embedded)
- `queries.ts:1` — Has `getProducts`, `getProductBySlug`, `getSiteSettings`. **No `getAdvisorFlow` function**

---

## 2. Architecture Decision

```
WIX CSV
   ↓ (import-wix-products.js with CATEGORY_TAG_MAP)
Sanity product.advisorTags[] = canonical English tags
Sanity advisorFlow.recommendationTags[] = canonical English tags (from seed)
   ↓ (Astro configure route fetches both)
Advisor.astro: collects recommendationTags from selected options
              → exact-intersection scoring against product.advisorTags
              → deterministic top-3 recommendation
   ↓
Advisor result CTAs:
  [Configure in 3D] → product page (only if visualMode=3d-configurator)
  [Request Quote] → /contact?product=...&category=...&advisorAnswers=...
  [Browse All] → /categories/[category]
   ↓
QuoteForm on contact page reads URL params → hidden fields → /api/contact
   ↓
website/src/pages/api/contact.ts (thin proxy) → backend/function_app.py
```

**No new document types needed.** No schema changes required. The existing `advisorFlow` and `product` schemas already have all required fields. The fix is in data normalization (import script) and client-side bug fix (Advisor.astro answer collection).

---

## 3. E-commerce Template Integration

### Existing Repository UI
The repository does NOT use `astro-ecommerce` or `crystallize` templates. It uses a native Astro implementation with:
- File-based routing (no i18n routing library)
- `BaseLayout.astro:1` with global CSS variables for brand system
- CSS Grid layouts in component `<style>` blocks
- Direct Sanity client queries (no GraphQL layer)

### Reusable Components Already Present
| Component | Path | Reusable for Advisor? |
|-----------|------|----------------------|
| `ProductCard.astro:1` | Product listing card | Yes — for advisor "other results" |
| `ProductGrid.astro:1` | Responsive product grid | Yes — for category browse |
| `ProductGallery.astro:1` | Hero + thumbnail gallery | Already used on product pages |
| `ProductSpecs.astro:1` | Dynamic specs table | Already used on product pages |
| `QuoteForm.astro:29` | Contact/quote form | Yes — attach to advisor result |
| `AdvisorProgress.astro:1` | Step indicator | Yes — actively used by Advisor.astro |

### One Space Away HTML Reference
The `one-space-away-html` reference provides visual UX patterns:
- Large clickable choice cards (desktop), stacked buttons (mobile)
- Clean typography with ample whitespace
- Strong CTA hierarchy (primary yellow accent, secondary black)
- Product image focus (hero image dominant)

**Integration approach:** The existing `Advisor.astro` styling already implements most of these patterns (option-card class, btn-primary/btn-secondary, responsive grid). No template replacement needed. Only minor CSS enhancements for option card images and focus states.

### What NOT to Replace
- `BaseLayout.astro:1` — brand system, do not modify
- All existing product listing/category/product pages — preserve
- `Configurator.astro:1` — already guards on `visualMode === '3d-configurator'`

---

## 4. Wix Import

### 4.1 Import Command
```bash
cd studio-kanapis && node scripts/import-wix-products.js --dry-run
```

### 4.2 Products to Import (22 total)
**Roofing (11):** T45, T20, T16, T11 SIENAI IR PAKALIMAMS, T4 SIENAI IR PAKALIMAMS, Sinusinis profilis S-19, Arkinis sinusinis profilis AG-S, Valcuoti lakštai Klasika, Auska, Skalvis, Lygi skarda

**Fencing (9):** Blinds 60 medium, Blinds 60 blind, Egle 60 blind, Egle 60 medium, Romb 40/100 blind, Romb 40/135 medium, Romb 60/120 blind, U form 60 blind, U form 60 blind + holes

**Pergolas (2):** Garden Customized Modern Bioclimatic Motorized Aluminium Glass Pergola, Pergola CLASSIC

### 4.3 Products to Exclude (9 — already handled by EXCLUDED_KEYWORDS)
- HILDA Electric Drill
- Solar Lights Outdoor PIR Motion Sensor
- Techage H.265 Security Camera
- MISECU Super HD Camera
- Anran 5MP Security Camera
- Reolink Smart Security Camera
- Solar Light Outdoors 3 Heads
- Garden shed Roma, Mona M, Kena, Jana, Brenda, Garage, Toras, Mona L, Solo (7 sheds)
- Hanbud Vena 3D Roofing
- Gutroof ELEGANCE 3x3

### 4.4 Tag Normalization (REQUIRED FIX)
**Current behavior:** `import-wix-products.js:473` sets `advisorTags: seoKeywords` (Lithuanian SEO terms from CSV)

**Fix:** Add `CATEGORY_TAG_MAP` that maps each product to canonical tags based on name patterns within its category:

```javascript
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
```

Replace line 473: `advisorTags: seoKeywords.length > 0 ? seoKeywords : []` → `advisorTags: getAdvisorTags(name, category)`

---

## 5. Sanity Changes

### 5.1 No Schema Changes Required
All schemas already exist and support the needed fields:
- `product.advisorTags[]: string[]` (product.ts:98)
- `advisorFlow.questions[].options[].recommendationTags[]: string[]` (advisorFlow.ts:12)
- `product.category: string` (product.ts:71)
- `product.visualMode: string` (product.ts:85)

### 5.2 Add `getAdvisorFlow` to queries.ts
Current configure pages use inline GROQ. Extract to reusable function in `website/src/lib/queries.ts`:

```typescript
export interface AdvisorOption {
  value: string;
  label: string;
  description?: string;
  recommendationTags?: string[];
}

export interface AdvisorQuestion {
  key: string;
  label: string;
  type: string;
  required?: boolean;
  sortOrder?: number;
  options?: AdvisorOption[];
  helpText?: string;
}

export interface AdvisorFlow {
  category: string;
  questions: AdvisorQuestion[];
  translations: { language: string; title: string; description: string; startButtonText?: string; nextButtonText?: string; backButtonText?: string; skipButtonText?: string; resultTitle?: string; configureButtonText?: string; quoteButtonText?: string; browseButtonText?: string; }[];
}

export async function getAdvisorFlow(locale: Locale, category: string): Promise<AdvisorFlow | null> {
  const query = `*[_type == "advisorFlow" && category == $category][0] {
    category,
    questions[] {
      key, label, type, required, sortOrder, helpText,
      options[] { value, label, description, recommendationTags }
    },
    translations[] { language, title, description, startButtonText, nextButtonText, backButtonText, skipButtonText, resultTitle, configureButtonText, quoteButtonText, browseButtonText }
  }`;
  return safeFetchOne<AdvisorFlow>(query, { category });
}
```

Then update `/en/configure/[category].astro:30` and `/lt/konfiguruoti/[category].astro:30` to use `getAdvisorFlow` instead of inline queries.

### 5.3 Re-run Seed Script
After normalizing import tags, re-run `seed-advisor-flows.js` to ensure advisorFlow recommendationTags are intact.

---

## 6. Astro Catalogue

### 6.1 Already Working
- Product listing pages (`en/products/index.astro`, `lt/produktai/index.astro`) — Grid of ProductCard
- Category pages (6 total) — Filter by category, show ProductCard grid
- Product detail pages — visualMode-gated: Configurator (3d-configurator), Gallery, Technical Specs
- Product components: `ProductCard.astro`, `ProductGrid.astro`, `ProductGallery.astro`, `ProductSpecs.astro`

### 6.2 Category Page Enhancement — Add "Help me choose" CTA
Add to each of the 6 category pages:

```astro
<div class="advisor-cta">
  <h2>Help me choose</h2>
  <p>Not sure which product is right for you?</p>
  <a href="/en/configure/{category}" class="btn btn-primary">Find the right product</a>
</div>
```

LT translation: "Rasti pagal poreikius" (consistent with existing "Raskite ..." terminology in seed advisor flows)

### 6.3 Product Detail Page Enhancement — Add QuoteForm
The existing product detail pages already have a "Request a Quote" link (`<a href="/en/contact" class="btn btn-primary">`). This is sufficient — the QuoteForm on the contact page will receive context via URL params from the advisor result. No change needed to product pages.

---

## 7. Product Advisor

### 7.1 Fix: Answer Collection (Advisor.astro:167-181)
**Current bug:** `collectAnswers()` reads `checked.value` (option value string).

**Fix:** Read `data-tags` from the selected input element and store the tag array:

```javascript
function collectAnswers() {
  const q = questions[currentStep];
  if (!q) return;

  const inputs = questionContainer.querySelectorAll(`input[name="${q.key}"]`);
  if (q.type === 'multiple') {
    const tags: string[] = [];
    inputs.forEach(inp => {
      if (inp.checked) {
        const inputTags = JSON.parse(inp.getAttribute('data-tags') || '[]');
        tags.push(...inputTags);
      }
    });
    if (tags.length > 0) answers[q.key!] = tags;
  } else {
    const checked = questionContainer.querySelector(`input[name="${q.key}"]:checked`);
    if (checked) {
      const inputTags = JSON.parse(checked.getAttribute('data-tags') || '[]');
      if (inputTags.length > 0) answers[q.key!] = inputTags;
    }
  }
}
```

### 7.2 Fix: Quote URL (Advisor.astro:203)
**Current:** `quoteUrl = .../contact?product=${productId}&category=${category}`

**Fix:** Append advisor answers as URL params:

```javascript
const advisorAnswersParam = encodeURIComponent(JSON.stringify(answers));
const quoteUrl = locale === 'lt'
  ? `/lt/kontaktai?product=${top.product.productId}&category=${category}&advisorAnswers=${advisorAnswersParam}`
  : `/en/contact?product=${top.product.productId}&category=${category}&advisorAnswers=${advisorAnswersParam}`;
```

### 7.3 Fix: Result rendering (Advisor.astro:214)
The result rendering uses `top.matchedTags` which is already computed correctly by `computeScore`. The issue is that `getSelectedTags()` receives answer values (strings, not tag arrays). Once step 1 is fixed, `getSelectedTags()` will correctly receive arrays and flatten them.

### 7.4 Dead Code Handling
- `AdvisorQuestion.astro` — **Keep**. Not deleted per instructions. Could be used for server-side rendering of questions in future.
- `AdvisorResult.astro` — **Keep**. Not deleted per instructions. Contains reusable result template with `urlFor()` image handling.
- `recommendationEngine.ts` — **Keep**. Contains reusable `getRecommendations`, `computeScore`, `getSelectedTags`, `generateExplanation`. The inline JS in Advisor.astro duplicates this logic. Future refactoring could use this module on the server side before passing data to the client.

---

## 8. Recommendation Tag Contract

### 8.1 Canonical Vocabulary
**Pergolas:** garden, leisure, terrace, parking, carport, small, compact, medium, standard, large, premium, fixed, permanent, retractable, adjustable, bioclimatic

**Fencing:** privacy, tall, security, strong, decorative, aesthetic, low, medium, high, metal, durable, wood, natural, mixed, modern

**Roofing:** residential, house, industrial, warehouse, building, low-slope, medium-slope, steep, sine, trapezoidal, aluzinc, economy, polyester, ultramat, polyester, ultramat

### 8.2 Wix Product → Canonical Tag Mapping
| Product Name Pattern | Category | Canonical Tags |
|---------------------|----------|----------------|
| Bioclimatic | pergolas | bioclimatic, premium, modern |
| Classic | pergolas | fixed, standard |
| Blinds, U form | fencing | privacy, tall, metal, durable, modern |
| Egle | fencing | privacy, standard |
| Romb | fencing | decorative, aesthetic |
| T45, T20, T16 | roofing | trapezoidal, standard, residential |
| T11, T4 (sienai ir pakalimai) | roofing | trapezoidal, standard, commercial |
| Sinusinis | roofing | sine, residential |
| Arkinis | roofing | sine, trapezoidal, residential |
| Valcuoti | roofing | trapezoidal, standard, residential |
| Auska, Skalvis | roofing | trapezoidal, economy, residential |
| Lygi skarda | roofing | residential, standard |

### 8.3 Scoring Algorithm
```
selectedTags = flatten(Object.values(answers))  // answers store tag arrays

for each product:
  matchedTags = product.advisorTags.filter(tag => selectedTags.includes(tag))
  score = matchedTags.length

sort by: score DESC, then by document _createdAt ASC (deterministic), never random
return top 3

if all scores = 0: show fallback with browse category + contact links
```

---

## 9. Quote Flow

### 9.1 Advisor Result → Quote URL
```
[Request Quote] → /en/contact?product=pergola-classic&category=pergolas&advisorAnswers={"use":["garden","leisure"],"roof":["bioclimatic","premium"]}
```

### 9.2 QuoteForm Enhancement (QuoteForm.astro)
1. Read URL params on page load: `product`, `category`, `advisorAnswers`
2. Add hidden inputs: `advisorAnswers`, `subject`

```astro
<input type="hidden" name="advisorAnswers" value={advisorAnswersParam} />
<input type="hidden" name="subject" value={`Quote request — ${productName || category}`} />
```

3. Read params in the `<script>` block using `URLSearchParams`

### 9.3 /api/contact Proxy (website/src/pages/api/contact.ts)
```typescript
import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json();
  const backendUrl = process.env.BACKEND_API_URL;

  if (!backendUrl) {
    return new Response(JSON.stringify({
      error: 'Backend API not configured'
    }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }

  const payload = {
    name: body.name,
    email: body.email,
    subject: body.subject || `[Quote] ${body.productName || body.category}`,
    message: body.message,
    website: body.name_hp || '',
    recaptchaToken: body.recaptchaToken || '',
    category: body.category,
    productId: body.productId,
    advisorAnswers: body.advisorAnswers,
  };

  const res = await fetch(backendUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  return new Response(JSON.stringify(data), {
    status: res.status,
    headers: { 'Content-Type': 'application/json' },
  });
};
```

### 9.4 Backend Compatibility
`backend/function_app.py:95-171` — The backend validates `name`, `email`, `subject`, `message` fields. It checks `website` honeypot and `recaptchaToken` (optional if env not set). It ignores all unknown fields. The proxy maps all required fields correctly.

**No changes needed to `backend/function_app.py`.**

---

## 10. Images

### 10.1 Migration Strategy
Wix images use `wix:image://v1/{mediaId}~mv2.{ext}` format. The existing `import-wix-products.js` already handles conversion:

1. `extractWixMediaId()` (line 79) — Extracts mediaId from Wix URL
2. `wixToCdnUrl()` (line 84) — Converts to `https://static.wixstatic.com/media/{mediaId}~mv2.{ext}`
3. `uploadImageToSanity()` (line 301) — Download from CDN → upload to Sanity asset store

### 10.2 Local Asset Support
`getLocalAssetPath()` (line 294) checks `studio-kanapis/scripts/wix-assets/` for pre-downloaded images before downloading from Wix CDN. This directory contains 31 pre-downloaded JPGs.

### 10.3 What Gets Imported
- `heroImage` — First image in gallery (from `Main Media` CSV field)
- `gallery[]` — Remaining images (from `Media Items` CSV field, positions 1+)
- Images with `missing-media.png` are skipped

### 10.4 No Changes Required
The existing image pipeline is functional. No changes needed for the product advisor.

---

## 11. i18n / SEO

### 11.1 Internationalization
- LT is the default locale (`/lt/`)
- EN is secondary (`/en/`)
- Advisor flows seeded with both LT and EN translations
- Category pages exist in both languages
- Product translations stored as embedded array in Sanity
- No i18n routing library — file-based routing with `[lang]` prefix

### 11.2 SEO
- Product pages already have: canonical, hreflang, OG tags, JSON-LD Product schema
- Advisor result is client-rendered (CSR) — static HTML won't have recommendation data
- **Do NOT generate static pages** for every answer combination (thin content)
- Advisor page has static HTML with intro text for SEO

### 11.3 URL Strategy
| Locale | Route Pattern |
|--------|--------------|
| EN | `/en/configure/[category]` |
| LT | `/lt/konfiguruoti/[category]` |
| EN categories | `/en/categories/[category]` |
| LT categories | `/lt/kategorijos/[category]` |

No `redirects.yaml` or `staticwebapp.config.json` in website directory. The `frontend/staticwebapp.config.json` only sets `apiRuntime: python:3.11`.

---

## 12. Files to Change

### 12.1 Modified Files

| File | Exact Modification | Reason |
|------|-------------------|--------|
| `studio-kanapis/scripts/import-wix-products.js:466-481` | Add `CATEGORY_TAG_MAP` const + `getAdvisorTags()` function, replace `advisorTags: seoKeywords.length > 0 ? seoKeywords : []` with `advisorTags: getAdvisorTags(name, category)` | Tag vocabulary mismatch: Lithuanian SEO keywords don't match English recommendationTags |
| `website/src/components/Advisor.astro:167-181` | Rewrite `collectAnswers()` to read `data-tags` attribute from selected inputs and store recommendationTags arrays as answers | Bug: stores option `value` instead of `recommendationTags` |
| `website/src/components/Advisor.astro:202-203` | Append `advisorAnswers` as URL-encoded param to quote URL | Preserve advisor context across result → contact form |
| `website/src/components/QuoteForm.astro:29-35` | Add hidden inputs: `advisorAnswers`, `subject` | Forward advisor context + satisfy backend `subject` requirement |
| `website/src/components/QuoteForm.astro:89-131` | Read URL params (`product`, `category`, `advisorAnswers`, `subject`) via `URLSearchParams` on load | Populate hidden fields from advisor result redirect |
| `website/src/lib/queries.ts:172` | Add `getAdvisorFlow()` function + `AdvisorFlow` interfaces | DRY extract from inline GROQ in configure pages |
| `website/src/pages/en/configure/[category].astro:29-36` | Replace inline GROQ with `getAdvisorFlow(locale, category)` call | Use centralized query function |
| `website/src/pages/lt/konfiguruoti/[category].astro:29-36` | Same replacement | Same |
| `website/src/pages/en/categories/roofing.astro:41` | Add "Help me choose" CTA section before product grid | Advisor entry point |
| `website/src/pages/en/categories/pergolas.astro:41` | Add "Help me choose" CTA section | Same |
| `website/src/pages/en/categories/fencing.astro:41` | Add "Help me choose" CTA section | Same |
| `website/src/pages/lt/kategorijos/stogai.astro:18` | Add LT "Help me choose" CTA section | Same (LT) |
| `website/src/pages/lt/kategorijos/tvora.astro:18` | Add LT "Help me choose" CTA section | Same |
| `website/src/pages/lt/kategorijos/pergolos.astro:18` | Add LT "Help me choose" CTA section | Same |

### 12.2 New Files

| File | Purpose |
|------|---------|
| `website/src/pages/api/contact.ts` | Thin proxy: QuoteForm JSON → backend Azure Function. Maps `name_hp`→`website`, derives `subject`, forwards advisor context |

---

## 13. Files NOT to Change

| File | Reason |
|------|--------|
| `backend/function_app.py` | Backend ignores unknown fields; accepts extended payload |
| `frontend/src/core/**` | Protected configurator core |
| `frontend/src/viewer/**` | Protected Three.js viewer |
| `frontend/src/api/**` | Protected API client |
| `frontend/src/url/**` | Protected URL state |
| `frontend/src/wix/custom-element.ts` | Protected web component contract |
| `frontend/vite.ce.config.ts` | Protected CE build config |
| `frontend/package.json` | Protected CE dependencies |
| `studio-kanapis/schemaTypes/product.ts` | Already has advisorTags, visualMode, category |
| `studio-kanapis/schemaTypes/advisorFlow.ts` | Already complete with recommendationTags |
| `studio-kanapis/schemaTypes/siteSettings.ts` | Not relevant to advisor |
| `website/src/components/Configurator.astro:1` | Already guards on `visualMode === '3d-configurator'` |
| `website/src/components/AdvisorQuestion.astro:1` | Dead code — keep, do not delete |
| `website/src/components/AdvisorResult.astro:1` | Dead code — keep, do not delete |
| `website/src/lib/recommendationEngine.ts:1` | Dead code — keep, do not delete |
| `website/src/components/ProductCard.astro:1` | Already functional |
| `website/src/components/ProductGrid.astro:1` | Already functional |
| `website/src/components/ProductGallery.astro:1` | Already functional |
| `website/src/components/ProductSpecs.astro:1` | Already functional |
| `website/src/layouts/BaseLayout.astro:1` | Brand system, do not modify |
| `docs/wix-assets/Products.csv` | Source data, read only |
| `docs/wix-assets/Variants.csv` | Source data, read only |

---

## 14. Implementation Order

1. **Fix `import-wix-products.js`**: Add `CATEGORY_TAG_MAP` + `getAdvisorTags()`, replace advisorTags assignment
2. **Fix `Advisor.astro`**: Fix `collectAnswers()` to read `data-tags`; fix quote URL to include `advisorAnswers`
3. **Add `getAdvisorFlow` to `queries.ts`** + update configure pages to use it
4. **Create `website/src/pages/api/contact.ts`**: Thin proxy with field mapping
5. **Update `QuoteForm.astro`**: Read URL params, add hidden `advisorAnswers` and `subject` inputs
6. **Add "Help me choose" CTA** to all 6 category pages
7. **Verify**: Run import dry-run, confirm tags match recommendationTags vocabulary
8. **Verify**: `npx tsc --noEmit` (typecheck)
9. **Verify**: `npm run build` (Astro production build)
10. **Verify**: End-to-end advisor flow (browser test)

---

## 15. Validation

```bash
# 1. Verify Wix import dry-run produces 22 products with canonical tags
cd studio-kanapis && node scripts/import-wix-products.js --dry-run
# Confirm advisorTags show canonical tags (e.g. "trapezoidal, standard, residential")
# NOT Lithuanian SEO phrases

# 2. Verify exact tag match between import and seed
# Compare import-wix-products.js CATEGORY_TAG_MAP tags with seed-advisor-flows.js
# All product advisorTags must be in the canonical vocabulary

# 3. TypeScript typcheck
cd website && npx tsc --noEmit

# 4. Astro production build
cd website && npm run build

# 5. Verify static paths generated
ls website/dist/lt/konfiguruoti/  # should list: pergolas, fencing, roofing
ls website/dist/en/configure/     # should list: pergolas, fencing, roofing
ls website/dist/lt/kategorijos/   # should list: stogai, tvora, pergolos
ls website/dist/en/categories/    # should list: roofing, fencing, pergolas

# 6. Verify no configurator script on non-3D paths
grep -r "kanapis-configurator" website/dist/en/categories/ | wc -l  # should be 0
grep -r "kanapis-configurator" website/dist/lt/kategorijos/ | wc -l # should be 0
grep -r "kanapis-configurator" website/dist/en/configure/ | wc -l  # should be 0

# 7. Verify API route exists
ls website/src/pages/api/contact.ts

# 8. Exact tag matching scenarios (manual or unit test):
# - roofing Q1=residential, Q2=low-slope, Q3=aluzinc → selectedTags=[residential,house,low-slope,trapezoidal,aluzinc,economy]
#   → matches T-sku products with tags [trapezoidal, standard, residential] (score=3)
# - fencing Q1=privacy, Q2=high, Q3=metal → selectedTags=[privacy,tall,high,privacy,metal,durable]
#   → matches Blinds with tags [privacy, tall, metal, durable, modern] (score=5)
# - pergolas Q1=garden, Q2=medium, Q3=bioclimatic → selectedTags=[garden,leisure,medium,standard,bioclimatic,premium]
#   → matches Bioclimatic pergola with tags [bioclimatic, premium, modern] (score=2)

# 9. Zero-match test: answer with tags that match no product → verify fallback UI
# 10. Tie-break test: equal scores → verify deterministic order (by _createdAt, not random)
# 11. Back button test: preserve answers when navigating back
# 12. Result → quote test: advisorAnswers passed to QuoteForm via URL params
# 13. Non-3D test: configurator NOT loaded on category and non-3D product pages
# 14. Mobile layout: option cards stack vertically on <768px
# 15. Accessibility: tab key navigates option cards, focus rings visible, buttons are semantic
# 16. i18n: both /lt/konfiguruoti/ and /en/configure/ routes serve localized advisor flows
```

---

## 16. Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| CATEGORY_TAG_MAP misses edge case products | Medium | Medium | Dry-run shows all 22 products; verify each has non-empty advisorTags |
| Backend API URL not configured in Astro env | Medium | High | `BACKEND_API_URL` env var with fallback error message; SWA config can set it |
| QuoteForm reCAPTCHA not integrated | Low | Low | Backend makes reCAPTCHA optional if `RECAPTCHA_SECRET_KEY` not set |
| Score=0 for all products after tag fix | Low | Medium | Fallback UI with browse CTA already exists in Advisor.astro:191-199 |
| Dead code removal deferred | Low | Low | Documented in plan; deletion safe when confirmed no other importers |
| Windows & Doors not in advisor scope | Low | Low | Explicitly out of scope; pages exist as content-only |

---

## 17. Stop Conditions

This plan can proceed to implementation. No protected files need modification. No Sanity schema changes are required. The existing backend accepts extended payloads (ignores unknown fields). No new dependencies are needed.