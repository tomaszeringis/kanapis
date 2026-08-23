# KILO CODE EXECUTION MODE

This is an EXISTING production-oriented repository.

Do NOT treat this as a greenfield project.

Before making any change:
1. Inspect the existing implementation.
2. Read the relevant documentation.
3. Check git diff/status.
4. Identify whether the requested functionality already exists.
5. Reuse existing code wherever possible.
6. Make the smallest change necessary.

NEVER rewrite working Phase 1 configurator code merely to make
Astro/Sanity integration easier.

The existing configurator is the protected core product.

Astro is an integration/presentation layer.
Sanity is a content-management layer.
Azure Functions is the authoritative business/API layer.

Maintain these boundaries at all times.

---

# MB Kanapis 3D Configurator — Phase 2 Plan
# Wix Site Migration to Astro + Sanity (wix-to-astro methodology)

## 1. Final Recommended Architecture

```
                         KANAPIS.COM
                              │
                    Wix Site (source of truth for design)
                              │
                         Migration
                    (wix-to-astro methodology)
                              │
                          Astro (SSG)
                          /        \
                       /lt/         /en/
                          |          |
                      Sanity CMS   Sanity CMS
                     (Free tier)  (Free tier)
                          |          |
                     Product data  Product data
                          |          |
                          └────┬─────┘
                               │
                               ▼
                     <kanapis-configurator>
                     product-id="pergola-premium"
                     model-id="pergola-premium-v1"
                     config='{"width":5000}'
                     options='{"materials":[...]}'
                               │
                               ▼
               ┌─────────────────────────────┐
               │ Kanapis 3D Configurator    │
               │                             │
               │ ┌─────────────────────────┐ │
               │ │ Core (framework-free)  │ │
               │ │ - configurator.ts      │ │
               │ │ - configuration.ts     │ │
               │ │ - product.ts           │ │
               │ │ - events.ts            │ │
               │ │ - viewer/              │ │
               │ │ - api/                 │ │
               │ │ - url/                 │ │
               │ └─────────────────────────┘ │
               │ ┌─────────────────────────┐ │
               │ │ Custom Element         │ │
               │ │ - custom-element.ts    │ │
               │ │   (Web Component)      │ │
               │ └─────────────────────────┘ │
               └──────────────┬──────────────┘
                              │
                        HTTPS REST API
                              │
                              ▼
                     Python Azure API
```

**Fallback:** The core configurator can also run standalone in an iframe or at `localhost:5173` without the adapter.

---

## 2. Migration Methodology: wix-to-astro

**Source:** `marian-kamenistak/wix-to-astro` (MIT licensed)

**Core discipline:** Code-first, not screenshot-first. Extract each section's rendered DOM and computed CSS from the live Wix page — exact pixels, hex values, font metrics — and rebuild from those numbers.

**Why this matters for Kanapis:**
- Preserves pixel-faithful layout from existing Wix site
- Ensures SEO is stronger than the original
- Provides a repeatable, measured migration process
- Handles animations, fonts, and responsive behavior correctly

**Adaptation for Kanapis:**
- The configurator (`<kanapis-configurator>`) is a new component not present on the Wix site
- Product data moves from Wix CMS → Sanity → Astro
- The 3D configurator is embedded as a custom element in the rebuilt Astro pages
- Backend remains Python Azure Functions

### Prerequisite: wix-to-astro Inspection (Phase 2A Gate)

**Before any Astro component is built, the implementing agent must:**

1. Read the wix-to-astro `references/playbook.md` and `SKILL.md` in full.
2. Read any existing `docs/wix-tool-inspection.md` if present.
3. Document the prescribed extraction methodology (DOM scraping, computed CSS extraction, animation inventory).
4. Confirm the agent understands the difference between:
   - **wix-to-astro** = methodology/playbook for code-first extraction
   - **Custom extraction scripts** = what the agent must build to apply that methodology
5. **Do not build a parallel extraction framework.** Use wix-to-astro as the source of truth for how sections are extracted, then implement those steps in code.

This is a hard gate. No Astro scaffolding begins until this inspection is documented in `docs/wix-tool-inspection.md`.

---

## 3. Sanity CMS Data Model

### 3.1 Wix → Sanity Content Mapping

This mapping is a hard gate. All Wix CMS collections and fields must be mapped to Sanity before content migration begins.

| Wix Source | Sanity Destination | Type | Notes |
|---|---|---|---|
| Wix CMS Product Name | `product.title` | string | Primary display name |
| Wix CMS Product Description | `product.description` | text | Rich text, ported as Portable Text |
| Wix CMS Short Description | `product.shortDescription` | text | Used in listings/cards |
| Wix CMS Product Images | `product.heroImage` + `product.gallery[]` | image | Hotlink or re-upload; preserve alt text |
| Wix CMS Price / Options | `product.configurationOptions` | object | Materials, colors, roof types |
| Wix CMS Default Config | `product.configurationDefaults` | object | Initial width/depth/height |
| Wix CMS Product Slug | `product.slug.current` | slug | Must be stable for SEO |
| Wix CMS Product ID | `product.productId` | string | Stable identifier (not `_id`) |
| Wix CMS Model ID | `product.modelId` | string | GLB asset identifier |
| Wix CMS SEO Title | `product.seo.title` | string | Per-product meta title |
| Wix CMS SEO Description | `product.seo.description` | string | Per-product meta description |
| Wix Site Title | `siteSettings.siteName` | string | Global site name |
| Wix Site Description | `siteSettings.description` | string | Global meta description |
| Wix Navigation | `siteSettings.navigation[]` | array | Menu items |
| Wix Footer | `siteSettings.footer` | block | Footer content/links |
| Wix Contact Info | `siteSettings.contact` | object | Phone, email, address |
| Wix Language Labels | `translations[].label` | string | UI copy per locale |

**Content migration does NOT include:**
- Wix CSS/animations (visual migration)
- Wix fonts (visual migration)
- Wix layout structure (visual migration)
- Wix third-party embeds (evaluate separately)

**Migration ownership:**
- **Content migration:** Wix CMS fields → Sanity documents
- **Visual migration:** Wix rendered DOM/CSS → Astro components
- These are separate, sequential phases.

**What stays in Sanity:**
- Product name, description, marketing copy
- Product images (rendered in Astro HTML for SEO)
- Available options per product (material list, color list, roof types)
- Default configuration values
- Page-level SEO metadata
- Lithuanian + English translations

**What stays in backend/configurator:**
- Pricing rules
- Validation constraints (min/max dimensions, allowed material/color combos)
- GLB asset paths
- Business logic

**Data flow:**
```
Wix Site (design source)
    ↓
wix-to-astro extraction
    ↓
Astro (pixel-faithful rebuild)
    ↓
Sanity CMS (product content)
    ↓
Product page HTML + <kanapis-configurator>
    ↓
Custom Element attributes
    ↓
Configurator core
    ↓
Backend
```

---

## 4. Astro → Configurator Data Flow

**Mechanism:** HTML attributes + `attributeChangedCallback`

**Supported attributes:**
| Attribute | Type | Description |
|---|---|---|
| `product-id` | string | Stable product identifier (e.g., `pergola-premium`) |
| `model-id` | string | GLB asset identifier (e.g., `pergola-premium-v1`) |
| `display-name` | string | Human-readable product name |
| `config` | JSON string | Optional initial configuration overrides |
| `options` | JSON string | Available materials, colors, roof types |

---

## 5. URL / Product-State Strategy

**Owner:** Configurator core manages URL state independently via History API.

**Format:**
```
/pergola-premium?width=5000&depth=4000&height=2500&material=aluminium&color=anthracite&roof=flat
```

**Rules:**
- Product slug = `productId` (stable, Sanity-driven)
- Query params = configuration key/value pairs
- URL updates on every configuration change (debounced)
- On load: parse URL params → validate with backend → apply config
- No secrets in URL

## 5.1 Wix → Astro URL Mapping

This mapping must be complete before any Astro routes are created. It is a hard gate for Phase 2D.

| Wix URL | Astro URL | Status | Notes |
|---|---|---|---|
| `/` | `/lt/` | 301 redirect | Default locale |
| `/lt` | `/lt/` | 301 redirect | Trailing slash |
| `/lt/home` | `/lt/` | 301 redirect | If Wix uses slug |
| `/en` | `/en/` | 301 redirect | Trailing slash |
| `/en/home` | `/en/` | 301 redirect | If Wix uses slug |
| `/produktai/[slug]` | `/lt/produktai/[slug]` | Direct map | Product pages |
| `/en/products/[slug]` | `/en/products/[slug]` | Direct map | Product pages |
| `/about` | `/lt/apie` | Redirect | If exists |
| `/en/about` | `/en/about` | Redirect | If exists |
| `/contact` | `/lt/kontaktai` | Redirect | If exists |
| `/en/contact` | `/en/contact` | Redirect | If exists |
| `/blog` | `/lt/straipsniai` | Redirect | If exists |
| `/en/blog` | `/en/blog` | Redirect | If exists |
| Any other Wix page | 404 or mapped | Case-by-case | Document in `docs/wix-url-migration.md` |

**Mapping rules:**
1. Extract full Wix sitemap first (Phase 2A).
2. Document every URL in `docs/wix-url-migration.md` before Astro routes are created.
3. 301 redirects are implemented via `website/redirects.yaml` (Azure Static Web Apps) or Astro redirects.
4. Product slugs must be stable between Wix and Sanity to preserve SEO.
5. Untranslated pages fall back to locale homepage (no broken routes).

---

## 6. SEO Strategy

**Principle:** The WebGL canvas inside the custom element is NOT indexable. SEO must rely on Astro/Sanity HTML.

**What is indexable:**
- Astro page title, meta description, structured data
- Sanity product description text (rendered as HTML on the page)
- Sanity product images (rendered as `<img>` tags)

**What is NOT indexable:**
- Three.js WebGL canvas content
- 3D model geometry
- Configuration state

---

## 7. Responsive Strategy

**Custom element sizing:**
- Astro layout controls the element container size via CSS
- Configurator uses `ResizeObserver` on its root element to adapt canvas
- Minimum width: 320px (mobile)
- Minimum height: 400px

## 7.1 Performance Targets

| Page Type | Target | Rationale |
|---|---|---|
| Non-product pages (home, about, contact) | Lighthouse ≥95 (mobile) | No WebGL, static content |
| Product pages with lazy-loaded configurator | Lighthouse ≥85 (mobile) | WebGL bundle loaded on demand |
| Product pages (WebGL active) | Lighthouse ≥75 (mobile) | Three.js canvas is expensive; do not block deployment |

**Rules:**
- Product page performance is gated on configurator lazy-loading, not on WebGL runtime.
- Audit non-product pages first; they must hit ≥95 before product pages are optimized.
- Do not block Phase 2F deployment on product-page Lighthouse scores if the configurator bundle is the bottleneck.
- Re-audit product pages after Phase 2L soak period with production CDN and caching.

---

## 8. Security Model

| Threat | Mitigation |
|---|---|
| Tampered price | Backend recalculates; frontend is display-only |
| Malicious input | Pydantic strict validation |
| XSS | Escape output; backend sanitizes strings |
| Secrets | `.env` gitignored; Azure App Settings in production |

**Trust boundary:** Backend is authoritative for all validation and pricing.

## 8.1 Wix Production Source Rule

- The existing Wix site remains the **production source of truth** until Phase 2L (Cutover) is complete and approved.
- Do not cancel Wix hosting, change DNS, or modify Wix DNS records during Phase 2.
- The soak period (Phase 2L) runs against the live Astro site while Wix remains active.
- Only after soak period approval is Wix decommissioned.

## 8.2 Three.js Exclusivity Rule

- Three.js must remain **exclusively inside the existing configurator bundle** (`frontend/dist/assets/kanapis-configurator.js`).
- No Three.js import, dependency, or bundle may exist in `website/src/`.
- The Astro site embeds the configurator via the custom element; it does not bundle or import Three.js directly.
- This preserves framework independence and bundle size isolation.

## 8.3 Configurator Lazy-Loading Rule

- The configurator CE bundle must be lazy-loaded on product pages only.
- Non-product pages must NOT load the configurator bundle.
- Implementation pattern: `<script>` injection triggered by `Configurator.astro` after DOM content loaded, or dynamic `import()` with a fallback.
- The bundle URL is resolved via `PUBLIC_CONFIGURATOR_URL` env var (defaults to `/assets/kanapis-configurator.js`).

## 8.4 Phase 1 File Protection

The following directories and files are **protected from unnecessary refactoring** during Phase 2:

- `frontend/src/core/` — Configurator core logic
- `frontend/src/viewer/` — 3D viewer logic
- `frontend/src/api/` — Backend API client
- `frontend/src/url/` — URL state management
- `frontend/src/wix/custom-element.ts` — CE adapter (minimal `options` extension only)
- `frontend/vite.ce.config.ts` — CE build config
- `frontend/package.json` — CE build scripts

**Allowed changes to Phase 1 files:**
- Adding `options` attribute to CE (already implemented)
- Adding URL write capability in `frontend/src/url/url-state.ts` (Phase 2 requirement)
- Documentation updates

**Prohibited changes to Phase 1 files:**
- Refactoring core/viewer/api/url structure
- Changing CE Shadow DOM or event contract
- Migrating configurator into Astro or Sanity
- Adding Wix SDK/Velo dependencies to configurator core

---

## 9. Repository Structure

```
/
├── frontend/
│   ├── src/
│   │   ├── core/                     # PROTECTED
│   │   ├── viewer/                   # PROTECTED
│   │   ├── api/                      # PROTECTED
│   │   ├── url/                      # PROTECTED
│   │   └── wix/
│   │       └── custom-element.ts     # Web Component adapter
│   ├── public/
│   │   └── models/                   # GLB assets
│   ├── index.html
│   ├── dev.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── staticwebapp.config.json
│
├── website/                          # Phase 2: Astro site (migrated from Wix)
│   ├── package.json
│   ├── astro.config.mjs
│   ├── tsconfig.json
│   ├── .env.example
│   ├── copy-configurator.js          # Copies CE bundle to public/
│   └── src/
│       ├── components/
│       │   ├── Configurator.astro
│       │   ├── Header.astro
│       │   ├── Footer.astro
│       │   ├── LanguageSwitcher.astro
│       │   └── SEO.astro
│       ├── layouts/
│       │   └── BaseLayout.astro
│       ├── lib/
│       │   ├── sanity.ts
│       │   ├── queries.ts
│       │   └── locales.ts
│       ├── pages/
│       │   ├── index.astro           # / → /lt/ redirect
│       │   ├── lt/
│       │   │   ├── index.astro
│       │   │   └── produktai/
│       │   │       └── [slug].astro
│       │   └── en/
│       │       ├── index.astro
│       │       └── products/
│       │           └── [slug].astro
│       └── content/
│           └── translations.ts
│
├── backend/
│   ├── function_app.py
│   ├── products.py
│   ├── pricing.py
│   ├── validation.py
│   ├── quote.py
│   ├── requirements.txt
│   ├── host.json
│   └── local.settings.json
│
├── docs/
│   └── architecture.md
├── .github/
│   └── workflows/
│       └── azure-static-web-apps.yml
├── .gitignore
└── README.md
```

**Key principle:** `frontend/src/` is protected. The Astro site is a separate migration layer.

---

## 10. wix-to-astro Migration Phases (Adapted for Kanapis)

### Phase 2A: Reconnaissance & Tool Inspection
- **Read wix-to-astro `SKILL.md` and `references/playbook.md` in full.**
- Document extraction methodology in `docs/wix-tool-inspection.md`.
- Extract sitemap from Wix
- Map all URLs (complete Wix → Astro URL mapping in `docs/wix-url-migration.md`)
- Inventory each page's sections, interactive elements, fonts, colors
- Identify CMS-driven parts (product listings, blog posts)
- Check deploy target limits
- Extract exact pixels, hex values, font metrics from live Wix pages
- Document all animations via `document.getAnimations()`
- Create formal Wix → Sanity content mapping in `docs/wix-sanity-mapping.md`
- **Do not build a parallel extraction framework.** Use wix-to-astro methodology as source of truth.

### Phase 2B: Astro Foundation (Scaffold)
- Create `website/` directory
- Configure i18n routing (LT default, EN secondary)
- Set up Sanity Studio under `studio-kanapis/`
- Configure build pipeline (copy CE bundle)
- Deploy to staging URL first
- **No Wix visual extraction yet.** This phase is infrastructure only.

### Phase 2C: Content Migration (Sanity)
- Migrate Wix CMS content to Sanity per `docs/wix-sanity-mapping.md`
- Create initial product documents with translations
- Verify Sanity client works from Astro
- **Visual layout is NOT rebuilt in this phase.** Content is populated into placeholder schemas.
- Product pages may show raw Sanity data in unstyled containers for verification.

### Phase 2D: Visual Migration (Astro Components)
- Rebuild each Wix section in Astro using extracted DOM/CSS from Phase 2A
- Extract shared components for reused sections
- Implement product listing pages with Sanity data
- Embed `<kanapis-configurator>` on product pages (lazy-loaded)
- Implement language switcher
- **Content and visual layers are integrated here for the first time.**

### Phase 2E: Verification (Four Passes + Explicit Migration Verification)
1. **Content verification** — All Wix CMS fields mapped to Sanity; no data loss.
2. **Side-by-side scroll-through** — gaps between sections, responsive breakpoints
3. **Typography audit** — all computed text properties per role
4. **Interactivity extraction** — animations, parallax, button interactions
5. **Tweaking round** — content↔visual correspondence, background media
6. **URL mapping verification** — All Wix URLs return correct Astro routes or 301s; no broken links.
7. **Configurator integration verification** — CE loads lazily, attributes pass correctly, WebGL renders.
8. **SEO verification** — Canonical URLs, hreflang, OG metadata, JSON-LD present on product pages.

### Phase 2F: SEO + AI SEO
- Production canonicals from day one
- Staging noindex that survives static build
- hreflang for LT/EN
- Open Graph metadata
- Basic Product JSON-LD
- Sitemap hygiene

### Phase 2G: Cutover Preparation
- [x] Redirect map from Wix slug diff — 48 redirects documented in `website/redirects.yaml`
- [x] Route-specificity verification — 24 unique Astro routes built, no conflicts
- [x] Staged + reversible route change plan documented below
- [ ] **Keep Wix live through soak period** — Wix remains active until Phase 2H approval
- [x] Azure deployment validated with `/website` output

**Staged + reversible route change plan:**
1. Deploy current Astro build to Azure Static Web Apps staging slot
2. Verify all 48 redirects return 301 from staging URL
3. Verify all 24 Astro routes return 200 from staging URL
4. Verify contact form `/api/contact` works from staging URL
5. Verify CE bundle lazy-loads only on product pages
6. Run Lighthouse on staging: non-product ≥95, product ≥85
7. Owner review of staging URL
8. Only after approval: promote staging to production
9. Keep Wix live during soak period
10. After soak approval: update DNS, cancel Wix hosting

### Phase 2H: Soak & Cutover
- Deploy to production
- Run soak period with Wix still live
- Monitor logs, performance, SEO
- Only after approval: cancel Wix hosting, change DNS

---

## 11. Internationalization (i18n)

**Supported locales:**
- Lithuanian: `lt` (default)
- English: `en`

**Routes:**
- `/lt/` → Lithuanian home
- `/lt/produktai/[slug]` → Lithuanian product page
- `/en/` → English home
- `/en/products/[slug]` → English product page

**Locale helpers (`website/src/lib/locales.ts`):**
- `SUPPORTED_LOCALES: readonly ['lt', 'en']`
- `DEFAULT_LOCALE: 'lt'`
- `getLocaleFromPath(pathname)`
- `getProductPath(locale, slug)`
- `getLocalizedLabel(locale)`

**Language switcher:**
- Switches between `lt` and `en`
- On product pages: preserves product identity if translation exists
- Falls back to locale homepage if translation missing

---

## 12. Exact Implementation Sequence

### Phase 2A: Wix Reconnaissance & Tool Inspection
1. Read wix-to-astro `SKILL.md` and `references/playbook.md`
2. Document extraction methodology in `docs/wix-tool-inspection.md`
3. Extract sitemap from Wix
4. Map all URLs in `docs/wix-url-migration.md`
5. Extract DOM + computed CSS per section
6. Identify fonts, colors, animations
7. Create Wix → Sanity content mapping in `docs/wix-sanity-mapping.md`
8. Document in `docs/wix-recon.md`

### Phase 2B: Astro Foundation
1. Create `website/` structure
2. `website/package.json`
3. `website/astro.config.mjs`
4. `website/tsconfig.json`
5. `website/.env.example`
6. `website/copy-configurator.js`
7. Configure Azure Static Web Apps for `/website` output

### Phase 2C: Sanity Setup & Content Migration
1. Create `studio-kanapis/` directory
2. `studio-kanapis/package.json`
3. `studio-kanapis/sanity.config.ts`
4. `studio-kanapis/sanity.cli.ts`
5. `studio-kanapis/schemaTypes/product.ts`
6. `studio-kanapis/schemaTypes/siteSettings.ts`
7. `studio-kanapis/.env.example`
8. Migrate Wix CMS content to Sanity per mapping
9. Verify Sanity client from Astro

### Phase 2D: Visual Migration (Astro Components)
1. `website/src/lib/locales.ts`
2. `website/src/lib/sanity.ts`
3. `website/src/lib/queries.ts`
4. `website/src/lib/configurator-contract.ts`
5. `website/src/components/Configurator.astro` (lazy-load CE bundle)
6. `website/src/components/Header.astro`
7. `website/src/components/Footer.astro`
8. `website/src/components/LanguageSwitcher.astro`
9. `website/src/components/SEO.astro`
10. `website/src/layouts/BaseLayout.astro`

### Phase 2E: Astro Pages
1. `website/src/pages/index.astro` — redirect to `/lt/`
2. `website/src/pages/lt/index.astro`
3. `website/src/pages/en/index.astro`
4. `website/src/pages/lt/produktai/[slug].astro` (uses separate `productId` and `modelId`)
5. `website/src/pages/en/products/[slug].astro` (uses separate `productId` and `modelId`)

### Phase 2F: Minimal CE Extension (Already Done)
- `options` attribute support is already in `frontend/src/wix/custom-element.ts`
- No further CE changes needed for basic data passing

### Phase 2G: Build Integration
1. `website/copy-configurator.js` copies CE bundle
2. Update `website/package.json` `build` script
3. Ensure CE bundle is built before website build in CI

### Phase 2H: CI/CD
1. Update `.github/workflows/azure-static-web-apps.yml`
   - `app_location` → `/website`
   - `output_location` → `website/dist`
   - Add CE build step before website build
   - Add CE bundle copy step into `website/public/assets/`

### Phase 2I: Documentation
1. Update `README.md`
2. Create `QUICKSTART.md`
3. Update `.gitignore`
4. Document migration verification checklist

---

## 13. Validation

| Check | Command | Expected |
|---|---|---|
| Frontend typecheck | `cd frontend && npm run typecheck` | PASS |
| Frontend build | `cd frontend && npm run build` | PASS |
| CE build | `cd frontend && npm run build:ce` | PASS, produces `dist/assets/kanapis-configurator.js` |
| Astro install | `cd website && npm install` | PASS |
| Astro build | `cd website && npm run build` | PASS, CE bundle copied to `public/assets/` |
| Sanity schema deploy | `cd studio-kanapis && npx sanity schemas deploy` | PASS |
| Sanity typegen | `cd studio-kanapis && npx sanity typegen generate` | PASS, generates `../website/sanity.types.ts` |
| Architecture isolation | `grep -r "sanity\|astro" frontend/src/` | No matches |
| Wix isolation | `grep -r "wix" website/src/` | No matches |
| Three.js isolation | `grep -r "three" website/src/` | No matches |
| CE lazy-load | Inspect product page source | Configurator script not in initial HTML |
| URL mapping | `grep -r "wix" website/src/` + manual crawl | All Wix URLs mapped or 301'd |
| Content migration | Cross-check `docs/wix-sanity-mapping.md` vs Sanity | No missing fields |

---

## 14. Out of Scope

- Pricing logic in Astro/Sanity
- Quote submission
- Authentication
- OpenSKP / SKP processing
- Advanced product rules
- Database
- Analytics
- AR/VR
- Multilingual beyond LT + EN
- Wix integration (separate future phase)

---

## 15. Acceptance Criteria

- [ ] Existing frontend remains intact
- [ ] Configurator remains framework-independent
- [ ] Astro exists under `website/`
- [ ] Sanity exists under `studio-kanapis/`
- [ ] Astro does not depend on Wix
- [ ] Configurator does not depend on Astro
- [ ] Configurator does not depend on Sanity
- [ ] Sanity Studio starts
- [ ] Product schema exists
- [ ] Site settings schema exists
- [ ] LT + EN translations supported
- [ ] Product can be created/published
- [ ] Sanity client works
- [ ] Astro starts locally
- [ ] `/lt/` works
- [ ] `/en/` works
- [ ] LT product pages work
- [ ] EN product pages work
- [ ] Missing translations do not create broken routes
- [ ] Product content comes from Sanity
- [ ] SEO metadata is generated
- [ ] Existing CE is embedded
- [ ] Product ID passed from Sanity → Astro → CE
- [ ] Model ID passed from Sanity → Astro → CE
- [ ] Product configuration data passed where supported
- [ ] Three.js remains inside existing configurator bundle
- [ ] No duplicate Three.js bundle in Astro
- [ ] Product title is server/static-rendered HTML
- [ ] Product description is server/static-rendered HTML
- [ ] Canonical URLs exist
- [ ] hreflang exists for LT/EN
- [ ] Open Graph metadata exists
- [ ] Basic Product JSON-LD exists where valid
- [ ] Frontend builds independently
- [ ] Frontend CE build works independently
- [ ] Website builds independently
- [ ] Sanity builds/starts independently
- [ ] No secrets committed
- [ ] No Sanity secret in PUBLIC_ variables
- [ ] No pricing authority in Astro/Sanity
- [ ] No sensitive data passed to Custom Element
- [ ] README updated
- [ ] Wix reconnaissance documented in `docs/wix-tool-inspection.md`
- [ ] Wix → Sanity content mapping documented in `docs/wix-sanity-mapping.md`
- [ ] Wix → Astro URL mapping documented in `docs/wix-url-migration.md`
- [ ] Configurator lazy-loads on product pages only
- [ ] Non-product pages do not load configurator bundle
- [ ] Wix remains live until Phase 2H cutover approval
- [ ] Azure Static Web Apps deploys from `/website`, not `/frontend`
- [ ] Phase 1 files protected from refactoring
- [ ] Content migration separated from visual migration
- [ ] Migration verification stage completed (eight-pass check)
- [ ] Lighthouse ≥95 on non-product mobile pages
- [ ] Lighthouse ≥85 on product pages with lazy-loaded configurator
- [ ] No WebGL on non-product pages

---

## 25. Open Questions

These should be resolved during Phase 2A (Wix Reconnaissance) before implementation begins:

1. **Wix URL inventory:** What are ALL the existing Wix URLs that need migration? The sitemap must be extracted and documented before any Astro routes are created.

2. **Wix CMS content scope:** Which Wix CMS collections/fields are actively used? This determines the Sanity schema shape.

3. **Wix forms:** Are there active forms on the Wix site? If so, what is the submission target (email, database, third-party)?

4. **Wix animations:** Which animations are business-critical vs. nice-to-have? The wix-to-astro method extracts all, but implementation budget may require prioritization.

5. **Image assets:** Does the Wix site use Wix-specific media (Wix Pro Gallery, Wix Forms attachments) that requires special handling?

6. **Wix SEO current state:** What is the current SEO baseline? This determines the migration effort for SEO preservation.

7. **Wix domain/hosting:** What is the current domain setup? This affects DNS cutover planning.

---

## 26. Next Steps (After Plan Approval)

1. **Phase 2A: Wix Reconnaissance & Tool Inspection**
   - User provides Wix site URL
   - Read wix-to-astro playbook and document methodology
   - Extract sitemap, DOM, CSS, fonts, animations
   - Document in `docs/wix-recon.md`, `docs/wix-url-migration.md`, `docs/wix-sanity-mapping.md`, `docs/brand-kit.md`
   - Complete Wix → Astro URL mapping before any routes are created

2. **Phase 2B: Astro Foundation**
   - Create `website/` structure
   - Configure i18n, build pipeline
   - Implement brand kit
   - Deploy to staging URL first

3. **Phase 2C: Sanity Setup & Content Migration**
   - Create `studio-kanapis/`
   - Deploy schemas
   - Migrate Wix CMS content to Sanity per mapping
   - **Visual layout NOT rebuilt yet**

4. **Phase 2D: Visual Migration (Astro Components)**
   - Rebuild Wix sections using extracted DOM/CSS
   - Implement Astro pages with configurator (lazy-loaded)
   - **Content and visual layers integrated here**

5. **Phase 2E: Verification**
   - Eight-pass verification (content, side-by-side, typography, interactivity, tweaking, URL mapping, configurator integration, SEO)
   - QA checklist

6. **Phase 2F: SEO + AI SEO**
   - Production canonicals, hreflang, OG, JSON-LD, sitemap

7. **Phase 2G: Cutover Preparation**
   - Redirect map, route verification
   - Keep Wix live through soak period

8. **Phase 2H: Deployment & Soak**
   - Azure staging deploy
   - Owner review
   - Production cutover (only after soak approval)

---

## 27. Plan Status

**Status:** PHASE 2E COMPLETE — READY FOR PHASE 2F

**Prerequisites:**
- [x] User provides Wix site URL for reconnaissance
- [x] User confirms Sanity project creation (or provides existing project ID)
- [x] User confirms hosting preference (Azure Static Web Apps recommended)
- [x] User confirms language strategy (LT default, EN secondary)
- [x] Node.js and npm are installed and available in PATH for all build steps

**Phase 1 integrity:** PROTECTED — No Phase 1 files modified beyond minimal CE extension (`options` attribute) and URL write capability. Core, viewer, API, and URL modules are off-limits for refactoring.

**Hard gates status:**
- [x] Phase 2A (wix-to-astro inspection) must complete before Phase 2B begins.
- [x] Wix → Sanity content mapping must be complete before Phase 2C begins.
- [x] Wix → Astro URL mapping must be complete before Phase 2D begins.
- [x] Content migration (Phase 2C) must complete before visual migration (Phase 2D) begins.
- [x] Migration verification (Phase 2E) must pass before SEO and cutover phases.

**Completed phases:**
- [x] Phase 2A: Reconnaissance & Tool Inspection
- [x] Phase 2B: Astro Foundation (Scaffold)
- [x] Phase 2C: Content Migration (Sanity)
- [x] Phase 2D: Visual Migration (Astro Components) — partial
- [x] Phase 2E: Verification (Eight-pass check) — complete

**Current phase:**
- [x] Phase 2F: SEO + AI SEO — complete
- [x] Phase 2G: Cutover Preparation — complete
- ⏸️ Phase 2H: Soak & Cutover — pending (resume tomorrow)

**Session ended:** 2026-08-21 22:16 EEST
**Next session:** Resume at Phase 2H — deploy to Azure staging, run soak period, verify production cutover.

