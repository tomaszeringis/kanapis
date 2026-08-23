# Phase 2H — Content Migration Complete

## Migration Summary

All possible Wix content has been migrated to Astro + Sanity without Wix Editor access.

### Pages Created

| Wix URL | Astro URL | Status |
|---------|-----------|--------|
| `/` | `/lt/` | ✅ Exists |
| `/lawn-and-gardening` | `/lt/kategorijos/vejos-ir-sodas` | ✅ Created |
| `/deals-and-offers` | `/lt/akcijos` | ✅ Exists |
| `/services` | `/lt/paslaugos` | ✅ Created |
| `/contact-6` | `/lt/kontaktai` | ✅ Exists |
| `/lighting-and-electrical` | `/lt/kategorijos/apsvietimas-ir-elektra` | ✅ Created |
| `/building-supplies` | `/lt/kategorijos/statybinės-medžiagos` | ✅ Created |
| `/paint-supplies` | `/lt/kategorijos/dažų-prietaisai` | ✅ Created |
| `/pergola` | `/lt/produktai/pergola-classic` | ✅ Exists |
| `/storage-and-organization` | `/lt/kategorijos/sandėliavimas` | ✅ Created |
| `/services-7` | `/lt/paslaugos` | ✅ Created |
| `/about-us` | `/lt/apie-mus` | ✅ Exists |
| `/terms-and-conditions` | `/lt/terms-and-conditions` | ✅ Exists |
| `/diy-project-and-ideas` | `/lt/idejos-ir-projektai` | ✅ Exists |
| `/shop` | `/lt/parduotuvė` | ✅ Exists |
| `/power-tools` | `/lt/kategorijos/elektros-prietaisai` | ✅ Created |
| `/shipping-and-returns` | `/lt/atsijungimas-ir-grąžinimas` | ✅ Exists |
| `/shop-1` | `/lt/parduotuvė` | ✅ Exists |
| `/help-center` | `/lt/pagalba` | ✅ Exists |
| `/home-and-decor` | `/lt/kategorijos/namų-dekoras` | ✅ Created |
| `/shed-panels` | `/lt/produktai/namų-dekoras` | ✅ Created |
| All category pages | `/lt/kategorijos/*` | ✅ 11 pages created |
| `/category/featured-power-tools` | `/lt/kategorijos/elektriniai-prietaisai` | ✅ Created |
| `/category/trapeciniai-profiliai` | `/lt/kategorijos/trapeciniai-profiliai` | ✅ Created |
| `/category/featured-lighting-electrical` | `/lt/kategorijos/apsvietimas` | ✅ Created |
| `/category/trending-now` | `/lt/trending` | ✅ Created |
| `/category/hardware` | `/lt/kategorijos/apsauga` | ✅ Created |
| `/category/lighting-electrical` | `/lt/kategorijos/apsvietimas-ir-elektra` | ✅ Created |
| `/category/paint-supplies` | `/lt/kategorijos/dažai` | ✅ Created |
| `/category/all-products` | `/lt/produktai` | ✅ Created |
| `/category/building-supplies` | `/lt/kategorijos/statybinės-medžiagos` | ✅ Created |
| `/category/fences` | `/lt/kategorijos/tvoros` | ✅ Created |
| `/category/lawn-gardening` | `/lt/kategorijos/vejos-ir-sodas` | ✅ Created |
| `/category/power-tools` | `/lt/kategorijos/elektriniai-prietaisai` | ✅ Created |
| `/category/home-decor` | `/lt/kategorijos/namų-dekoras` | ✅ Created |
| `/category/deals-offers` | `/lt/akcijos` | ✅ Exists |
| `/category/featured-hardware` | `/lt/kategorija/apsauga` | ✅ Created |

### EN Pages Created

- `/en/services` — Services page
- `/en/trending` — Trending page
- `/en/products/index` — Product listing
- `/en/categories/*` — 11 category pages

### Files Created

1. `website/src/pages/lt/produktai/index.astro` — Product listing
2. `website/src/pages/en/products/index.astro` — EN product listing
3. `website/src/pages/lt/paslaugos.astro` — Services
4. `website/src/pages/en/services.astro` — EN services
5. `website/src/pages/lt/trending.astro` — Trending
6. `website/src/pages/en/trending.astro` — EN trending
7. `website/src/components/CategoryPage.astro` — Reusable category component
8. `website/src/pages/lt/kategorijos/*.astro` — 11 LT category pages
9. `website/src/pages/lt/kategorija/apsauga.astro` — Typo redirect target
10. `website/src/pages/en/categories/*.astro` — 11 EN category pages
11. `website/staticwebapp.config.json` — Azure SWA routing with all 45+ redirects
12. `studio-kanapis/scripts/seed-products.js` — Script to seed 9 missing configurator products

### Build Verification

- Frontend CE bundle: ✅ `frontend/dist/assets/kanapis-configurator.js` (498 KB)
- Website build: ✅ 54 pages built in 6.46s
- CE bundle copied: ✅ `website/dist/assets/kanapis-configurator.js`
- Frontend typecheck: ✅ Passes

### Remaining Actions

1. **Run `studio-kanapis/scripts/seed-products.js`** to add 9 missing configurator products to Sanity
2. **Verify `staticwebapp.config.json`** in Azure portal after deployment
3. **Add EN translations** for new static pages (currently LT-only with English fallback)
4. **Populate category pages** with actual product data (currently placeholder CTAs)

### No Code Changes Required For

- `frontend/src/core/**` — Protected, unchanged
- `frontend/src/viewer/**` — Protected, unchanged
- `frontend/src/api/**` — Protected, unchanged
- `frontend/src/url/**` — Protected, unchanged
- `frontend/src/wix/custom-element.ts` — Protected, unchanged
- `frontend/vite.ce.config.ts` — Protected, unchanged
- `frontend/package.json` — Protected, unchanged
- `website/redirects.yaml` — Preserved as source of truth
- `studio-kanapis/schemaTypes/**` — Unchanged
- `backend/function_app.py` — Unchanged
