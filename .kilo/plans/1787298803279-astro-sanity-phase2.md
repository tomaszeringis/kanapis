# Phase 2: Astro + Sanity Integration Plan

## Context
- **Existing Phase 1 is intact.** The configurator core (`frontend/src/core/`), viewer (`frontend/src/viewer/`), API (`frontend/src/api/`), URL state (`frontend/src/url/`), and Wix CE adapter (`frontend/src/wix/custom-element.ts`) are protected.
- **Custom Element attributes:** `product-id`, `model-id`, `display-name`, `config` (JSON for width/depth/height).
- **CE events:** `modelLoaded`, `configurationChanged`, `configuratorError`.
- **Bundle output:** `frontend/dist/assets/kanapis-configurator.js` (IIFE).
- **CI:** Azure Static Web Apps deploys from `/frontend` + `/backend`.

## Key Decisions

### 1. CE Attribute Extension
**Decision:** Extend the CE minimally to accept an `options` JSON attribute.
**Rationale:** Sanity stores `configurationOptions` (materials, colors, roofTypes). The Astro integration must pass this data. The CE currently ignores unknown attributes, so without extension the data is lost. Minimal change: add `options` to `VALID_ATTRIBUTES`, parse it in `attributeChangedCallback`, and store it on the element for future core/viewer consumption. No core changes required.

### 2. Sanity Schema Shape
**Decision:** Use a `product` document with an embedded `translations[]` array.
**Rationale:** Simpler than separate translation documents. Each translation has `language`, `title`, `shortDescription`, `description`, `slug`. Keeps MVP clean.

### 3. Astro Routing
**Decision:** Static generation with `getStaticPaths()`.
**Rationale:** SEO-friendly, no runtime SSR needed, matches "prefer static generation" requirement.

### 4. Locale Strategy
**Decision:** Lithuanian (`lt`) is default. Routes:
- `/lt/` → home
- `/lt/produktai/[slug]` → product
- `/en/` → home  
- `/en/products/[slug]` → product
**Rationale:** Matches prompt exactly. No complex i18n framework needed.

### 5. Configurator Bundle Loading
**Decision:** Copy CE bundle into `website/public/assets/` during build. Use `PUBLIC_CONFIGURATOR_URL` env var for dev override.
**Rationale:** Keeps website self-contained. Astro doesn't rebuild the configurator.

### 6. CI/CD Impact
**Decision:** Update Azure Static Web Apps workflow to also build `website/`.
**Rationale:** New Astro site must be deployed.

## Implementation Steps

### Step 1: Sanity Studio (`sanity/`)
1. `sanity/package.json` — dependencies: `sanity`
2. `sanity/sanity.config.ts` — project config, schema types
3. `sanity/sanity.cli.ts` — CLI config
4. `sanity/schemaTypes/product.ts` — product schema with translations, heroImage, configurationDefaults, configurationOptions
5. `sanity/schemaTypes/siteSettings.ts` — simple site settings
6. `sanity/.env.example` — `SANITY_PROJECT_ID`, `SANITY_DATASET`

### Step 2: Astro Website (`website/`)
1. `website/package.json` — dependencies: `astro`, `@sanity/client`
2. `website/astro.config.mjs` — basic config
3. `website/tsconfig.json`
4. `website/.env.example` — `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET`, `PUBLIC_CONFIGURATOR_URL`
5. `website/src/lib/locales.ts` — locale types, helpers, labels
6. `website/src/lib/sanity.ts` — `createSanityClient()` using env vars
7. `website/src/lib/queries.ts` — `getProducts(locale)`, `getProductBySlug(locale, slug)`, `getSiteSettings(locale)`
8. `website/src/lib/configurator-contract.ts` — application-level `Product` type (independent from Sanity schema)
9. `website/src/components/Configurator.astro` — loads CE bundle, renders `<kanapis-configurator>` with attributes
10. `website/src/components/Header.astro` — nav + language switcher
11. `website/src/components/Footer.astro`
12. `website/src/components/LanguageSwitcher.astro` — LT↔EN with product-aware fallback
13. `website/src/components/SEO.astro` — title, meta, canonical, OG, hreflang
14. `website/src/layouts/BaseLayout.astro` — shell with SEO
15. `website/src/pages/index.astro` — `/` redirect to `/lt/`
16. `website/src/pages/lt/index.astro` — LT home with product listing
17. `website/src/pages/en/index.astro` — EN home with product listing
18. `website/src/pages/lt/produktai/[slug].astro` — LT product page with configurator
19. `website/src/pages/en/products/[slug].astro` — EN product page with configurator

### Step 3: Minimal CE Extension (`frontend/src/wix/custom-element.ts`)
1. Add `options` to `VALID_ATTRIBUTES`
2. Add `options` case in `attributeChangedCallback` (parse JSON, store on element)
3. Add `private options: Record<string, unknown> = {}`
4. No core/viewer changes needed

### Step 4: Build Integration
1. Add npm script to root or `website/package.json` to copy `frontend/dist/assets/kanapis-configurator.js` → `website/public/assets/`
2. Ensure `website/build` copies bundle before Astro build

### Step 5: Documentation
1. Update `README.md` with Phase 2 architecture, dev commands, env vars, routes
2. Update `.gitignore` for `website/.env`, `website/.env.local`, `sanity/.env`

## Validation

| Check | Command | Expected |
|---|---|---|
| Frontend typecheck | `cd frontend && npm run typecheck` | PASS |
| Frontend build | `cd frontend && npm run build` | PASS |
| CE build | `cd frontend && npm run build:ce` | PASS, produces `dist/assets/kanapis-configurator.js` |
| Astro install | `cd website && npm install` | PASS |
| Astro build | `cd website && npm run build` | PASS |
| Sanity schema loads | `cd sanity && npm run dev` | Studio starts, product schema visible |
| Architecture isolation | `grep -r "sanity\|astro" frontend/src/` | No matches |
| Wix isolation | `grep -r "wix" website/src/` | No matches |

## Open Questions / Risks
- **CE extension scope:** Only `options` attribute added. If materials/colors need actual 3D application later, core/viewer will need updates — deferred.
- **Slug uniqueness:** Sanity slug field handles per-document uniqueness. Cross-document same-slug-in-same-locale risk is low for MVP.
- **Image handling:** Sanity image URLs used directly. No custom image pipeline.
