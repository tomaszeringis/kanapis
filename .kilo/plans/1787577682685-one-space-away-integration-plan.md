# Implementation Plan — One Space Away Landing Page Integration

## 1. Decisions

| Decision | Choice |
|----------|--------|
| Template location | Clone into `website/`, replacing existing site code |
| Astro version | Upgrade from 4 to 6 |
| Configurator | Keep `frontend/` separate, copy built bundle into `website/public/` |
| Advisor | Migrate existing logic into template; do not rebuild |

## 2. Pre-flight Checks

Before starting, verify:
- `website-backup/` does not already exist
- `frontend/dist/assets/kanapis-configurator.js` exists (build configurator first if missing)
- Sanity credentials in `studio-kanapis/.env` are valid
- No uncommitted changes in `website/`, `frontend/`, `backend/`, `studio-kanapis/`

## 3. Migration Steps

### Step 1: Backup and Clone
```bash
cd C:\Users\tomas\PycharmProjects\PythonProject
Rename-Item website website-backup
git clone https://github.com/truedaniyyel/one-space-away-html.git website
```

### Step 2: Install Dependencies
```bash
cd website
npm install
npm install @sanity/client @sanity/image-url
npm install -D @types/node
```

### Step 3: Update astro.config.mjs
- Keep template's font provider, sitemap, favicons
- Add Kanapis i18n config (`lt` default, `en` secondary, `prefixDefaultLocale: true`)
- Add Vite alias `@` → `./src`
- Keep `output: 'static'`, `build.format: 'directory'`

### Step 4: Migrate Configurator Bundle
- Ensure `copy-configurator.js` copies from `../frontend/dist/assets/kanapis-configurator.js` to `public/assets/`
- Run `npm run copy-configurator` or `npm run build` to verify bundle is present

### Step 5: Migrate Data Layer
Copy from `website-backup/src/lib/` to `website/src/lib/`:
- `sanity.ts` — Sanity client
- `queries.ts` — GROQ queries (`getProducts`, `getProductBySlug`, `getSiteSettings`, `getAdvisorFlow`)
- `locales.ts` — Locale definitions
- `recommendationEngine.ts` — Advisor scoring
- `configurator-contract.ts` — Configurator types

### Step 6: Migrate Advisor Components
Copy from `website-backup/src/components/` to `website/src/components/`:
- `Advisor.astro`
- `AdvisorProgress.astro`
- `AdvisorQuestion.astro`
- `AdvisorResult.astro`
- `QuoteForm.astro`

**Do not modify advisor logic during migration.**

### Step 7: Migrate Product Components
Copy from `website-backup/src/components/`:
- `ProductCard.astro`
- `ProductGrid.astro`
- `ProductGallery.astro`
- `ProductSpecs.astro`

### Step 8: Migrate Pages
Copy from `website-backup/src/pages/`:
- `en/configure/[category].astro`
- `en/products/[slug].astro`
- `en/contact.astro`
- `lt/konfiguruoti/[category].astro`
- `lt/produktai/[slug].astro`
- `lt/kontaktai.astro`
- All other existing pages

### Step 9: Merge Layouts
- Merge Kanapis `BaseLayout.astro` (fonts, global CSS, Header, Footer) into template's `BaseLayout.astro`
- Enhance `Header.astro` with Kanapis nav items + mobile hamburger
- Update `Footer.astro` with Kanapis footer content

### Step 10: Create Homepage Sections
Create in `website/src/components/`:
- `HeroSection.astro` — Headline, CTAs, product image
- `CategoriesSection.astro` — 3 category cards (Roofing, Fencing, Pergolas)
- `AdvisorSection.astro` — Advisor entry point with category links
- `FeaturedProducts.astro` — Sanity-driven product showcase
- `ProcessSection.astro` — Alternating process steps
- `WhyKanapisSection.astro` — Value proposition
- `FinalCtaSection.astro` — Bottom CTA

Wire into `en/index.astro` and `lt/index.astro`.

### Step 11: Apply Brand Styling
- Replace template DM Sans with Oswald + Montserrat (existing Kanapis fonts)
- Update CSS variables to match Kanapis brand (`--color-accent: #FBB615`, etc.)
- Ensure button styles use yellow accent instead of black

### Step 12: SEO Enhancements
- Add Open Graph tags
- Add Twitter Card tags
- Add JSON-LD structured data
- Preserve existing canonical, hreflang, title, description

## 4. Files to Modify

| FILE | CHANGE |
|------|--------|
| `website/package.json` | Add `@sanity/client`, `@sanity/image-url`, `@types/node` |
| `website/astro.config.mjs` | Add i18n config, Vite alias |
| `website/src/layouts/BaseLayout.astro` | Merge Kanapis fonts, global CSS, Header, Footer |
| `website/src/components/Header.astro` | Add Kanapis nav items, scroll state, hamburger |
| `website/src/components/Footer.astro` | Add Kanapis footer content |
| `website/src/pages/en/index.astro` | New homepage with template sections |
| `website/src/pages/lt/index.astro` | Same as EN |

## 5. Files to Create

| FILE | PURPOSE |
|------|---------|
| `website/src/components/HeroSection.astro` | Homepage hero |
| `website/src/components/CategoriesSection.astro` | 3 category cards |
| `website/src/components/AdvisorSection.astro` | Advisor entry point |
| `website/src/components/FeaturedProducts.astro` | Featured products |
| `website/src/components/ProcessSection.astro` | Process steps |
| `website/src/components/WhyKanapisSection.astro` | Value props |
| `website/src/components/FinalCtaSection.astro` | Bottom CTA |
| `website/src/styles/_variables.css` | CSS custom properties |
| `website/src/styles/_reset.css` | CSS reset |
| `website/src/styles/global.css` | Global utilities |

## 6. Migrated Files (from website-backup)

| FILE | SOURCE |
|------|--------|
| `website/src/components/Advisor.astro` | `website-backup/src/components/Advisor.astro` |
| `website/src/components/AdvisorProgress.astro` | `website-backup/src/components/AdvisorProgress.astro` |
| `website/src/components/AdvisorQuestion.astro` | `website-backup/src/components/AdvisorQuestion.astro` |
| `website/src/components/AdvisorResult.astro` | `website-backup/src/components/AdvisorResult.astro` |
| `website/src/components/QuoteForm.astro` | `website-backup/src/components/QuoteForm.astro` |
| `website/src/components/ProductCard.astro` | `website-backup/src/components/ProductCard.astro` |
| `website/src/components/ProductGrid.astro` | `website-backup/src/components/ProductGrid.astro` |
| `website/src/components/ProductGallery.astro` | `website-backup/src/components/ProductGallery.astro` |
| `website/src/components/ProductSpecs.astro` | `website-backup/src/components/ProductSpecs.astro` |
| `website/src/lib/queries.ts` | `website-backup/src/lib/queries.ts` |
| `website/src/lib/sanity.ts` | `website-backup/src/lib/sanity.ts` |
| `website/src/lib/locales.ts` | `website-backup/src/lib/locales.ts` |
| `website/src/lib/recommendationEngine.ts` | `website-backup/src/lib/recommendationEngine.ts` |
| `website/src/lib/configurator-contract.ts` | `website-backup/src/lib/configurator-contract.ts` |
| `website/src/pages/en/configure/[category].astro` | `website-backup/src/pages/en/configure/[category].astro` |
| `website/src/pages/lt/konfiguruoti/[category].astro` | `website-backup/src/pages/lt/konfiguruoti/[category].astro` |
| `website/src/pages/en/products/[slug].astro` | `website-backup/src/pages/en/products/[slug].astro` |
| `website/src/pages/lt/produktai/[slug].astro` | `website-backup/src/pages/lt/produktai/[slug].astro` |
| `website/src/pages/en/contact.astro` | `website-backup/src/pages/en/contact.astro` |
| `website/src/pages/lt/kontaktai.astro` | `website-backup/src/pages/lt/kontaktai.astro` |

## 7. Files to Keep Unchanged

| FILE | REASON |
|------|--------|
| `frontend/src/**` | Protected — configurator core |
| `backend/**` | Protected — Azure Functions |
| `studio-kanapis/**` | Protected — Sanity studio |
| `website/src/components/Advisor.astro` logic | Protected — scoring/answer logic unchanged |
| `website/src/components/recommendationEngine.ts` | Protected — reusable engine |

## 8. Validation

```powershell
# 1. TypeScript check
cd website
npx tsc --noEmit

# 2. Astro production build
npm run build

# 3. Verify static paths
ls dist/en/index.html
ls dist/lt/index.html
ls dist/en/configure/pergolas/index.html
ls dist/lt/konfiguruoti/pergolas/index.html

# 4. Verify no configurator bundle on homepage
findstr /s /i kanapis-configurator dist/en/index.html
findstr /s /i kanapis-configurator dist/lt/index.html

# 5. Verify SEO tags
findstr /i "og:title" dist/en/index.html
findstr /i "application/ld+json" dist/en/index.html

# 6. Verify advisor links
findstr /i "configure" dist/en/index.html
findstr /i "konfiguruoti" dist/lt/index.html

# 7. Run advisor audit
cd ../studio-kanapis
node scripts/audit-advisor.js

# 8. Preview
cd ../website
npm run preview
```

## 9. Risks

| RISK | LIKELIHOOD | IMPACT | MITIGATION |
|------|-----------|--------|------------|
| Astro 6 migration breaks existing components | Medium | High | Keep `website-backup/` intact; migrate incrementally |
| Configurator bundle path breaks after clone | Medium | Medium | Update `copy-configurator.js` paths immediately |
| CSS conflicts between template and Kanapis brand | Medium | Medium | Scope Kanapis CSS to homepage sections first |
| i18n routing conflicts with template anchors | Low | Low | Template uses `#anchors`; Kanapis uses file-based routes |
| Missing product images in featured section | Low | Low | Fallback to placeholder or category card without image |
| Mobile menu conflicts | Low | Low | Template already has hamburger; test thoroughly |

## 10. Stop Conditions

STOP and ask for clarification if:
- Template's Astro 6 features are incompatible with Kanapis after attempted upgrade
- Configurator bundle cannot be loaded from new `public/` path
- Advisor routes fail to build under Astro 6
- Existing `website-backup/` contains code that cannot be ported
- Client wants to keep Astro 4 instead of upgrading
- Client wants to keep existing `website/` intact and merge selectively

DO NOT IMPLEMENT.
DO NOT INSTALL.
DO NOT DELETE.
DO NOT COMMIT.
