# Product Advisor / Guided Configuration — Implementation Plan

## 1. Verified Repository State

| Area | Actual State |
|------|-------------|
| Frontend CE bundle | `frontend/dist/assets/kanapis-configurator.js` (498 KB) exists |
| Website CE copy | `website/dist/assets/kanapis-configurator.js` exists |
| Sanity schemas | `product`, `siteSettings`, `translation`, `siteSettingsTranslation` |
| Backend endpoints | `/api/contact` (SMTP, rate limit, reCAPTCHA), `/api/health` |
| Contact form | Placeholder only — not wired to backend |
| Category pages | 11 LT + 11 EN placeholders, no Sanity data |
| Product pages | Functional, Sanity-driven, CE embedded |
| `redirects.yaml` | Missing |
| `staticwebapp.config.json` | Missing |
| `UrlState.write()` | No-op |
| `ModelLoader` | Stub (no GLB loading) |

---

## 2. Product Hierarchy (Resi-Inspired)

```
Category (e.g., "Pergolas", "Roofing")
  └── Product (e.g., "Pergola Premium", "Steel Roof Panel")
       └── ProductVariant (e.g., "Pergola Premium — 5x4m", "Pergola Premium — 6x5m")
            ├── ConfigurationPreset (default options for this variant)
            ├── OptionGroups[] (dimensions, material, colour, roof type, etc.)
            │    └── Option[] (specific values)
            │         ├── Material: aluminium, steel, wood
            │         ├── Colour: anthracite, black, white
            │         └── DimensionRule (min/max/step for width/depth/height)
            └── visualMode: "3d-configurator" | "gallery" | "technical"
```

**Key principle:** A single product can have multiple variants (sizes, base configurations). Each variant has its own option groups and presets.

---

## 3. Sanity Schema Design

### 3.1 New Schemas

| Schema | Purpose |
|--------|---------|
| `productCategory` | Category definitions (pergola, roofing, fencing, windows, doors) |
| `categoryTranslation` | LT/EN titles, descriptions, hero images, slugs |
| `productVariant` | Variant of a product (size, base config, visualMode) |
| `optionGroup` | Logical grouping: dimensions, material, colour, roof type |
| `option` | Specific option value within a group |
| `dimensionRule` | Min/max/step constraints for numeric dimensions |
| `configurationPreset` | Default config for a variant |

### 3.2 Extended Schemas

| Schema | New Fields |
|--------|-----------|
| `product` | `category` (reference), `advisorTags[]`, `variants[]` (array of `productVariant`) |
| `translation` | No changes — existing pattern reused |

### 3.3 Schema: `productCategory`

```ts
export const productCategory = defineType({
  name: 'productCategory',
  type: 'document',
  title: 'Product Category',
  fields: [
    defineField({ name: 'categoryId', type: 'string', title: 'Category ID', validation: (Rule) => Rule.required() }),
    defineField({ name: 'sortOrder', type: 'number', title: 'Sort Order', initialValue: 0 }),
    defineField({ name: 'enabled', type: 'boolean', title: 'Enabled', initialValue: true }),
    defineField({ name: 'translations', type: 'array', title: 'Translations', of: [{ type: 'categoryTranslation' }], validation: (Rule) => Rule.unique() }),
  ],
});
```

### 3.4 Schema: `categoryTranslation`

```ts
export const categoryTranslation = defineType({
  name: 'categoryTranslation',
  type: 'object',
  title: 'Category Translation',
  fields: [
    defineField({ name: 'language', type: 'string', title: 'Language', options: { list: ['lt', 'en'] } }),
    defineField({ name: 'title', type: 'string', title: 'Title', validation: (Rule) => Rule.required() }),
    defineField({ name: 'description', type: 'text', title: 'Description' }),
    defineField({ name: 'heroImage', type: 'image', title: 'Hero Image' }),
    defineField({ name: 'slug', type: 'slug', title: 'Slug', options: { source: 'title', maxLength: 96 } }),
  ],
});
```

### 3.5 Schema: `productVariant`

```ts
export const productVariant = defineType({
  name: 'productVariant',
  type: 'object',
  title: 'Product Variant',
  fields: [
    defineField({ name: 'variantId', type: 'string', title: 'Variant ID', validation: (Rule) => Rule.required() }),
    defineField({ name: 'displayName', type: 'string', title: 'Display Name' }),
    defineField({ name: 'visualMode', type: 'string', title: 'Visual Mode', options: { list: ['3d-configurator', 'gallery', 'technical'] }, initialValue: '3d-configurator' }),
    defineField({ name: 'productId', type: 'string', title: 'Product ID (for CE)' }),
    defineField({ name: 'modelId', type: 'string', title: 'Model ID (for CE)' }),
    defineField({ name: 'heroImage', type: 'image', title: 'Hero Image' }),
    defineField({ name: 'gallery', type: 'array', title: 'Gallery', of: [{ type: 'image' }] }),
    defineField({ name: 'optionGroups', type: 'array', title: 'Option Groups', of: [{ type: 'optionGroup' }] }),
    defineField({ name: 'preset', type: 'object', title: 'Configuration Preset', fields: [
      { name: 'width', type: 'number', title: 'Width (mm)' },
      { name: 'depth', type: 'number', title: 'Depth (mm)' },
      { name: 'height', type: 'number', title: 'Height (mm)' },
      { name: 'material', type: 'string', title: 'Material' },
      { name: 'colour', type: 'string', title: 'Colour' },
      { name: 'roofType', type: 'string', title: 'Roof Type' },
    ]}),
    defineField({ name: 'advisorTags', type: 'array', title: 'Advisor Tags', of: [{ type: 'string' }] }),
  ],
});
```

### 3.6 Schema: `optionGroup`

```ts
export const optionGroup = defineType({
  name: 'optionGroup',
  type: 'object',
  title: 'Option Group',
  fields: [
    defineField({ name: 'key', type: 'string', title: 'Key', validation: (Rule) => Rule.required() }),
    defineField({ name: 'label', type: 'string', title: 'Label', validation: (Rule) => Rule.required() }),
    defineField({ name: 'type', type: 'string', title: 'Type', options: { list: ['single', 'multiple', 'number'] }, initialValue: 'single' }),
    defineField({ name: 'required', type: 'boolean', title: 'Required', initialValue: true }),
    defineField({ name: 'sortOrder', type: 'number', title: 'Sort Order', initialValue: 0 }),
    defineField({ name: 'dependsOn', type: 'string', title: 'Depends On (option key)' }),
    defineField({ name: 'helpText', type: 'text', title: 'Help Text' }),
    defineField({ name: 'options', type: 'array', title: 'Options', of: [{ type: 'option' }] }),
  ],
});
```

### 3.7 Schema: `option`

```ts
export const option = defineType({
  name: 'option',
  type: 'object',
  title: 'Option',
  fields: [
    defineField({ name: 'value', type: 'string', title: 'Value', validation: (Rule) => Rule.required() }),
    defineField({ name: 'label', type: 'string', title: 'Label', validation: (Rule) => Rule.required() }),
    defineField({ name: 'description', type: 'text', title: 'Description' }),
    defineField({ name: 'image', type: 'image', title: 'Image' }),
    defineField({ name: 'recommendationTags', type: 'array', title: 'Recommendation Tags', of: [{ type: 'string' }] }),
  ],
});
```

### 3.8 Schema: `dimensionRule`

```ts
export const dimensionRule = defineType({
  name: 'dimensionRule',
  type: 'object',
  title: 'Dimension Rule',
  fields: [
    defineField({ name: 'dimension', type: 'string', title: 'Dimension', options: { list: ['width', 'depth', 'height'] } }),
    defineField({ name: 'min', type: 'number', title: 'Minimum (mm)' }),
    defineField({ name: 'max', type: 'number', title: 'Maximum (mm)' }),
    defineField({ name: 'step', type: 'number', title: 'Step (mm)', initialValue: 100 }),
    defineField({ name: 'unit', type: 'string', title: 'Unit', initialValue: 'mm' }),
  ],
});
```

### 3.9 Schema: `configurationPreset`

```ts
export const configurationPreset = defineType({
  name: 'configurationPreset',
  type: 'object',
  title: 'Configuration Preset',
  fields: [
    defineField({ name: 'name', type: 'string', title: 'Name' }),
    defineField({ name: 'description', type: 'text', title: 'Description' }),
    defineField({ name: 'configuration', type: 'object', title: 'Configuration', fields: [
      { name: 'width', type: 'number', title: 'Width (mm)' },
      { name: 'depth', type: 'number', title: 'Depth (mm)' },
      { name: 'height', type: 'number', title: 'Height (mm)' },
      { name: 'material', type: 'string', title: 'Material' },
      { name: 'colour', type: 'string', title: 'Colour' },
      { name: 'roofType', type: 'string', title: 'Roof Type' },
    ]}),
  ],
});
```

### 3.10 Migration Impact

- All new fields on `product` are optional — no breaking changes.
- Existing products without `variants` fall back to existing `configurationDefaults` + `configurationOptions`.
- New `productVariant` documents own the configuration data; `product` becomes a lightweight parent.

---

## 4. Visual Mode Strategy

| visualMode | Behavior | Examples |
|------------|----------|----------|
| `3d-configurator` | Loads `<kanapis-configurator>` CE | Pergolas, select roofing/fencing |
| `gallery` | Image carousel + option selector | Most roofing, fencing, windows, doors |
| `technical` | Specs + drawings + quote form | Technical products, custom items |

**Implementation:**
- `Configurator.astro` renders CE only when `visualMode === '3d-configurator'`.
- `ProductVisual.astro` component switches between gallery/technical based on `visualMode`.
- No Three.js loaded for `gallery` or `technical` modes.

---

## 5. Recommendation Architecture (Data-Driven, No AI)

### 5.1 Advisor Flow Data in Sanity

Instead of separate `advisorFlow`/`advisorQuestion`/`advisorOption` documents, embed the advisor flow directly in `productCategory`:

```ts
productCategory
  └── advisorFlow (embedded object)
       ├── title
       ├── description
       ├── questions[] (embedded advisorQuestion)
       │    ├── key, label, type, required, sortOrder, dependsOn, helpText
       │    └── options[] (embedded advisorOption)
       │         ├── value, label, description, image
       │         └── recommendationTags[]
       └── translations[] (flow-level CTAs)
```

**Why:** Fewer document types, easier content management, category-scoped by default.

### 5.2 Deterministic Matching

1. Collect advisor answers `{ [key]: string | string[] }`.
2. For each product variant in the category, compute match score:
   - Flatten all `recommendationTags` from selected options.
   - Intersection with variant's `advisorTags[]`.
   - Score = number of matching tags.
3. Sort variants by score descending.
4. Return top match + explanation (e.g., "Matches your preference for privacy, 1800mm height, modern style").

---

## 6. Astro Routes & Components

### 6.1 New Routes

| Route | Purpose |
|-------|---------|
| `website/src/pages/lt/konfiguruoti/[category].astro` | Advisor entry + flow (LT) |
| `website/src/pages/en/configure/[category].astro` | Advisor entry + flow (EN) |

### 6.2 New Components

| Component | Purpose |
|-----------|---------|
| `Advisor.astro` | Top-level orchestrator |
| `AdvisorQuestion.astro` | Single question renderer (2–6 choices, mobile-first) |
| `AdvisorProgress.astro` | Step indicator |
| `AdvisorResult.astro` | Recommendation + CTAs |
| `ProductVisual.astro` | Switches between 3D configurator / gallery / technical |
| `QuoteForm.astro` | Functional quote/contact form |

### 6.3 Extended Components

| Component | Change |
|-----------|--------|
| `CategoryPage.astro` | Add "Help me choose" CTA → `/konfiguruoti/[category]` |
| `Configurator.astro` | Render only when `visualMode === '3d-configurator'` |
| `BaseLayout.astro` | Ensure advisor pages inherit brand styles |

---

## 7. Configurator Handoff

### 7.1 Flow

```
Advisor Result
  │
  ▼
Recommended Product Variant (from Sanity)
  │
  ▼
Configuration Preset (from variant.preset + advisor answers)
  │
  ▼
<kanapis-configurator> (only if visualMode === '3d-configurator')
  product-id="pergola-premium"
  model-id="pergola-premium-v1"
  display-name="Pergola Premium"
  config='{"width":5000,"depth":4000,"height":2500}'
  options='{"materials":["aluminium"],"colors":["anthracite"]}'
```

### 7.2 CE Contract

**No CE changes required.** Existing attributes (`product-id`, `model-id`, `display-name`, `config`, `options`) are sufficient.

If non-dimensional config needs to reach the 3D viewer later, document extending `parseConfig` in `frontend/src/url/url-state.ts` and `frontend/src/core/configuration.ts` as a minimal Phase 2+ change.

---

## 8. Quote / Contact Handoff

### 8.1 Backend

Extend existing `POST /api/contact` to accept optional advisor context fields:
- `category`
- `productId`
- `variantId`
- `configuration`
- `advisorAnswers`

Backend ignores unknown fields — zero-risk addition.

### 8.2 Frontend

`QuoteForm.astro` posts to `/api/contact` with:

```json
{
  "name": "...",
  "email": "...",
  "subject": "Quote request — Pergola Premium",
  "message": "...",
  "category": "pergola",
  "productId": "pergola-premium",
  "variantId": "pergola-premium-5x4m",
  "configuration": {"width": 5000, "depth": 4000, "height": 2500},
  "advisorAnswers": {"purpose": "privacy", "height": "1800", "style": "modern"}
}
```

---

## 9. SEO Requirements

| Page Type | SEO Elements |
|-----------|-------------|
| Category landing | Title, description, canonical, hreflang, OG, JSON-LD `CollectionPage` |
| Product page | Title, description, canonical, hreflang, OG, JSON-LD `Product` (existing — preserve) |
| Advisor result | Title, description, canonical, hreflang, OG (no thin-content JSON-LD for answer combinations) |
| Non-3D product | Same as product page, but no WebGL; HTML content is indexable |

All content rendered as static HTML. WebGL canvas is never the SEO target.

---

## 10. Exact File Changes

### New Files

| File | Purpose |
|------|---------|
| `studio-kanapis/schemaTypes/productCategory.ts` | Category schema + embedded advisorFlow |
| `studio-kanapis/schemaTypes/categoryTranslation.ts` | Category translation schema |
| `studio-kanapis/schemaTypes/productVariant.ts` | Variant schema with optionGroups, preset, visualMode |
| `studio-kanapis/schemaTypes/optionGroup.ts` | Option group schema |
| `studio-kanapis/schemaTypes/option.ts` | Option schema |
| `studio-kanapis/schemaTypes/dimensionRule.ts` | Dimension constraint schema |
| `studio-kanapis/schemaTypes/configurationPreset.ts` | Preset schema |
| `website/src/pages/lt/konfiguruoti/[category].astro` | LT advisor route |
| `website/src/pages/en/configure/[category].astro` | EN advisor route |
| `website/src/components/Advisor.astro` | Advisor orchestrator |
| `website/src/components/AdvisorQuestion.astro` | Question renderer |
| `website/src/components/AdvisorProgress.astro` | Progress indicator |
| `website/src/components/AdvisorResult.astro` | Recommendation + CTAs |
| `website/src/components/ProductVisual.astro` | 3D/gallery/technical switcher |
| `website/src/components/QuoteForm.astro` | Functional quote form |
| `website/src/lib/recommendationEngine.ts` | Deterministic recommendation logic |
| `website/src/lib/advisorQueries.ts` | Sanity queries for advisor + category data |

### Modified Files

| File | Change |
|------|--------|
| `studio-kanapis/schemaTypes/index.ts` | Export new schemas |
| `studio-kanapis/schemaTypes/product.ts` | Add `category` reference; variants move to `productVariant` |
| `studio-kanapis/scripts/seed-products.js` | Add categories, variants, options |
| `website/src/lib/queries.ts` | Add GROQ for categories, variants, advisor flows |
| `website/src/components/CategoryPage.astro` | Add "Help me choose" CTA |
| `website/src/components/Configurator.astro` | Guard on `visualMode === '3d-configurator'` |
| `website/src/pages/lt/kontaktai.astro` | Replace placeholder with `QuoteForm` |
| `website/src/pages/en/contact.astro` | Replace placeholder with `QuoteForm` |

---

## 11. Files That MUST Remain Unchanged

| File/Directory | Reason |
|----------------|--------|
| `frontend/src/core/**` | Configurator core — framework-independent |
| `frontend/src/viewer/**` | Three.js viewer — isolated |
| `frontend/src/api/**` | API client — isolated |
| `frontend/src/url/**` | URL state — isolated (write is Phase 2+) |
| `frontend/src/wix/custom-element.ts` | Web Component contract |
| `frontend/vite.ce.config.ts` | CE build config |
| `frontend/package.json` | CE dependencies/scripts |
| `website/redirects.yaml` | Does not exist; if created, becomes migration source-of-truth |
| `website/staticwebapp.config.json` | Does not exist; Phase 2H responsibility |
| `backend/function_app.py` | Extend only via optional field additions |
| `website/astro.config.mjs` | No i18n routing changes |

---

## 12. Implementation Phases

### P0: Foundation (Week 1)

1. Deploy Sanity schemas: `productCategory`, `categoryTranslation`, `productVariant`, `optionGroup`, `option`, `dimensionRule`, `configurationPreset`
2. Extend `product` schema: add `category` reference
3. Add GROQ queries for categories, variants, advisor flows
4. Seed 1 category (`pergola`) + 1 product + 2 variants + option groups + options
5. Create advisor routes: `/lt/konfiguruoti/pergolos`, `/en/configure/pergolas`
6. Build `AdvisorQuestion.astro` + `AdvisorProgress.astro`

### P1: Pergola Vertical Slice (Week 2)

1. Full advisor flow with conditional questions, back button
2. `AdvisorResult.astro` with recommendation + explanation
3. `ProductVisual.astro` with 3D configurator handoff for `visualMode: "3d-configurator"`
4. `QuoteForm.astro` wired to `/api/contact`
5. Category page CTA → advisor

### P2: Non-3D Categories (Week 3)

1. Roofing category with `visualMode: "gallery"` — image carousel + option selector
2. Steel fencing category with `visualMode: "gallery"`
3. Deterministic recommendation engine
4. Quote-only path for non-3D products

### P3: Scale + Polish (Week 4)

1. Windows + Doors categories (Sanity data only)
2. SEO on advisor result pages
3. `docs/product-advisor-content-guide.md`
4. Performance audit (no Three.js on non-3D pages)

---

## 13. Validation Plan

```bash
# Architecture isolation
grep -r "three" website/src/ || echo "PASS"
grep -r "sanity" frontend/src/ || echo "PASS"
grep -r "wix" website/src/ || echo "PASS"

# Builds
cd frontend && npm run typecheck && npm run build && npm run build:ce
cd website && npm run build

# Outputs
ls frontend/dist/assets/kanapis-configurator.js
ls website/dist/assets/kanapis-configurator.js
ls website/dist/lt/konfiguruoti/
ls website/dist/en/configure/
```

### Functional Checks

1. `/lt/konfiguruoti/pergolos` renders advisor
2. Questions display with 2–6 choices
3. Conditional questions show/hide correctly
4. Progress indicator updates
5. Back button preserves answers
6. Recommendation shows top variant + explanation
7. "Configure in 3D" loads CE only for `visualMode: "3d-configurator"`
8. "Request Quote" shows `QuoteForm`
9. `/api/contact` accepts extended payload
10. Mobile layout: stacked questions, large touch targets

---

## 14. Rollback Strategy

| Scenario | Action |
|----------|--------|
| Sanity schema deploy fails | New fields optional; old content remains valid |
| Advisor routes break build | Remove new route files; 404 for `/konfiguruoti/*` |
| CE contract breaks | CE loaded only via `Configurator.astro`; remove advisor handoff |
| Backend contact breaks | Backend ignores unknown fields; remove extended payload |

No Phase 1 file changes, no data loss, no database migrations.

---

## 15. Decisions Required

| Decision | Options | Recommended |
|----------|---------|-------------|
| Advisor flow location | Separate `advisorFlow` docs vs embedded in `productCategory` | **Embedded in `productCategory`** — fewer doc types, content editors manage one place |
| Variant strategy | One product = many variants vs one product = one config | **One product = many variants** — supports multiple sizes/configs per product family |
| Backend quote endpoint | Extend `/api/contact` vs new `/api/quote` | **Extend `/api/contact`** for Phase 1; new endpoint only if business logic diverges |
| Advisor state persistence | URL query params vs in-memory | **In-memory for Phase 1**; URL params in Phase 2+ |
