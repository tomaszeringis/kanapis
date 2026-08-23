# Phase 2: Astro + Sanity Integration Plan

## Context
- **Existing Phase 1 is intact.** The configurator core (`frontend/src/core/`), viewer (`frontend/src/viewer/`), API (`frontend/src/api/`), URL state (`frontend/src/url/`), and Wix CE adapter (`frontend/src/wix/custom-element.ts`) are protected.
- **Custom Element attributes:** `product-id`, `model-id`, `display-name`, `config` (JSON for width/depth/height), `options` (JSON for materials/colors/roofTypes).
- **CE events:** `modelLoaded`, `configurationChanged`, `configuratorError`.
- **Bundle output:** `frontend/dist/assets/kanapis-configurator.js` (IIFE).
- **CI:** Azure Static Web Apps deploys from `/website` (Astro) + `/backend`.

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
**Rationale:** Matches prompt exactly. Astro's built-in i18n routing is used with `prefixDefaultLocale: true`.

### 5. Configurator Bundle Loading
**Decision:** Copy CE bundle into `website/public/assets/` during build. Use `PUBLIC_CONFIGURATOR_URL` env var for dev override.
**Rationale:** Keeps website self-contained. Astro doesn't rebuild the configurator.

### 6. CI/CD Impact
**Decision:** Update Azure Static Web Apps workflow to build `website/` instead of `frontend/`.
**Rationale:** New Astro site must be deployed.

## Implementation Steps

### Step 1: Sanity Studio (`studio-kanapis/`)
1. `studio-kanapis/package.json` — dependencies: `sanity`, `@sanity/vision`, `react`, `react-dom`, `styled-components`; devDependency: `vite: "8.1.0"`
2. `studio-kanapis/sanity.config.ts` — project config, schema types, plugins
3. `studio-kanapis/sanity.cli.ts` — CLI config with TypeGen settings pointing to `../website/src/**/*`
4. `studio-kanapis/schemaTypes/product.ts` — product schema with translations, heroImage, configurationDefaults, configurationOptions
5. `studio-kanapis/schemaTypes/index.ts` — type exports
6. `studio-kanapis/.env.example` — `SANITY_PROJECT_ID`, `SANITY_DATASET`

**Note:** `vite@8.1.1+` has an upstream `es-module-lexer` regression that breaks schema deploy/build. Workaround: install `@sanity/sdk-react@2.19.0` explicitly.

### Step 2: Astro Website (`website/`)
1. `website/package.json` — dependencies: `astro`, `@sanity/client`, `@sanity/image-url`
2. `website/astro.config.mjs` — i18n routing with `lt` default, `en` secondary, `prefixDefaultLocale: true`
3. `website/tsconfig.json` — strict TypeScript
4. `website/.env` — `PUBLIC_SANITY_PROJECT_ID=5rpf7hcb`, `PUBLIC_SANITY_DATASET=production`, `PUBLIC_SANITY_API_VERSION=2024-01-01`
5. `website/.env.example` — template for env vars
6. `website/src/lib/locales.ts` — locale types, helpers, labels, path resolution
7. `website/src/lib/sanity.ts` — `createSanityClient()` + `urlFor()` using env vars
8. `website/src/lib/queries.ts` — `getProducts(locale)`, `getProductBySlug(locale, slug)`, `getSiteSettings(locale)` with graceful Sanity fallback
9. `website/src/lib/configurator-contract.ts` — application-level `Product` type (independent from Sanity schema)
10. `website/src/components/Configurator.astro` — loads CE bundle, renders `<kanapis-configurator>` with attributes
11. `website/src/components/Header.astro` — nav + language switcher
12. `website/src/components/Footer.astro`
13. `website/src/components/LanguageSwitcher.astro` — LT↔EN with product-aware fallback
14. `website/src/components/SEO.astro` — title, meta, canonical, OG, hreflang
15. `website/src/components/SiteName.astro` — dynamic site name from Sanity
16. `website/src/layouts/BaseLayout.astro` — shell with SEO, hreflang, global styles
17. `website/src/pages/index.astro` — `/` redirect to `/lt/`
18. `website/src/pages/lt/index.astro` — LT home with product listing
19. `website/src/pages/en/index.astro` — EN home with product listing
20. `website/src/pages/lt/produktai/[slug].astro` — LT product page with configurator
21. `website/src/pages/en/products/[slug].astro` — EN product page with configurator

### Step 3: Minimal CE Extension (`frontend/src/wix/custom-element.ts`)
1. Add `options` to `VALID_ATTRIBUTES`
2. Add `options` case in `attributeChangedCallback` (parse JSON, store on element)
3. Add `private options: Record<string, unknown> = {}`
4. Add `parseOptions()` safe-parse helper
5. No core/viewer changes needed

### Step 4: Build Integration
1. `website/copy-configurator.js` — copies `frontend/dist/assets/kanapis-configurator.js` → `website/public/assets/`
2. `website/package.json` — `build` script runs `node copy-configurator.js && astro build`
3. Ensure `website/build` copies bundle before Astro build

### Step 5: CI/CD
1. `.github/workflows/azure-static-web-apps.yml` — added website build step, changed `app_location` from `/frontend` to `/website`

### Step 6: Documentation
1. `README.md` — updated with Phase 2 architecture, dev commands, env vars, routes
2. `QUICKSTART.md` — full Windows paths, Node.js PATH fix, CE bundle build step
3. `.gitignore` — added `website/.env`, `website/.env.local`, `studio-kanapis/.env`, `website/dist/`

## Validation

| Check | Command | Expected |
|---|---|---|
| Frontend typecheck | `cd frontend && npm run typecheck` | PASS |
| Frontend build | `cd frontend && npm run build` | PASS |
| CE build | `cd frontend && npm run build:ce` | PASS, produces `dist/assets/kanapis-configurator.js` |
| Astro install | `cd website && npm install` | PASS |
| Astro build | `cd website && npm run build` | PASS |
| Sanity schema deploy | `cd studio-kanapis && npx sanity schemas deploy` | PASS |
| Sanity typegen | `cd studio-kanapis && npx sanity typegen generate` | PASS, generates `../website/sanity.types.ts` |
| Architecture isolation | `grep -r "sanity\|astro" frontend/src/` | No matches |
| Wix isolation | `grep -r "wix" website/src/` | No matches |

## Open Questions / Risks
- **CE extension scope:** Only `options` attribute added. If materials/colors need actual 3D application later, core/viewer will need updates — deferred.
- **Slug uniqueness:** Sanity slug field handles per-document uniqueness. Cross-document same-slug-in-same-locale risk is low for MVP.
- **Image handling:** Using `@sanity/image-url` for dynamic image URLs. No custom image pipeline.
- **vite regression:** `vite@8.1.1+` breaks Sanity schema deploy/build due to `es-module-lexer` regression. Workaround in place with `@sanity/sdk-react@2.19.0`.
