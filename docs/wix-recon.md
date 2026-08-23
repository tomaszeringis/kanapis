# Wix Site Reconnaissance

**Site:** https://www.kanapis.com/  
**Date:** 2026-08-21  
**Status:** Phase 2A deliverable — preliminary; requires browser automation for complete extraction.

---

## 1. Site Overview

| Property | Value |
|---|---|
| Platform | Wix (Thunderbolt renderer, version 1.17815.0) |
| Site Revision | 4 |
| Branch ID | `f623b1a7-9aa5-41b2-86c0-f4066ff52020` |
| Default Language | English (`en-us`) |
| SSL | HTTPS enforced |
| CDN | `static.wixstatic.com` (media), `static.parastorage.com` (scripts/CSS) |
| Multilingual | Wix multilingual enabled (`siteFeatures: ["translations"]`) |

**Site type:** General e-commerce store with specialized configurator products (pergolas, blinds, profiles).

---

## 2. URL Inventory

### Sitemaps
- `sitemap.xml` — index (3 sub-sitemaps)
- `pages-sitemap.xml` — 21 static pages
- `store-products-sitemap.xml` — 19 product pages
- `store-categories-sitemap.xml` — 15 category pages

**Total URLs:** ~55 (excluding potential hidden Wix pages)

**Full mapping documented in:** `docs/wix-url-migration.md`

---

## 3. Technology Stack

### Wix-Specific
- **Renderer:** Wix Thunderbolt (`thunderboltVersion: 1.17815.0`)
- **CSS:** Wix-authored minified CSS with CSS custom properties
- **JS:** Wix-authored bundles with security hardening (`overrideGlobals`, `handleAccessTokens`)
- **Fonts:** Wix font library (Arial/Helvetica base; actual fonts need `getComputedStyle` verification)
- **Media:** Wix CDN (`static.wixstatic.com`) with image transforms (`/v1/fill/`, `/v1/fit/`)

### Performance Characteristics
- Heavy JS bundles (minified, ~100KB+ each)
- CSS-in-JS via Wix runtime
- Image lazy-loading via Wix assets loader
- SSR disabled (`ssrIndicator: false`, `ssrOnly: false`)

---

## 4. Section Inventory

### Homepage Sections (from HTML structure)
1. **Header/Nav** — `#SITE_HEADER` with Wix navigation
2. **Hero/Banner** — Above-the-fold promotional content
3. **Product Grid** — Featured products (gallery/mesh layout)
4. **Category Links** — Category navigation
5. **Footer** — `#SITE_FOOTER` with links and info

### Product Page Sections
1. **Product Images** — Gallery with multiple angles
2. **Product Info** — Title, price, description, options
3. **Add to Cart** — Wix Stores buy button
4. **Related Products** — Recommendations

### Category Pages
1. **Category Header** — Title and description
2. **Product Grid** — Filtered product listing
3. **Pagination** — Wix Stores pagination

---

## 5. CMS-Driven Parts

### Wix Store (Products)
- 19 products in sitemap
- Products have: name, description, price, images, variants, inventory
- Variants include: materials, colors, sizes
- **Data to migrate:** Name, description, images, configuration options
- **Data NOT to migrate:** Price, inventory, cart logic (backend-owned)

### Wix Categories
- 15 categories in sitemap
- Static category pages with product filters
- **Migration approach:** Astro routes with Sanity product filtering, or static pages

### Wix Forms
- No forms detected in sitemap
- **Action:** Verify with owner if contact form exists

---

## 6. Interactive Elements

### Known from CSS/HTML
1. **Navigation dropdowns** — Wix nav menu with hover states
2. **Product cards** — Hover effects (transform, shadow)
3. **Image gallery** — Wix Pro Gallery or similar
4. **Buy button** — Wix Stores add-to-cart interaction
5. **Mobile menu** — Hamburger menu on mobile

### Requires Browser Automation
- Button hover/active/focus states
- Dropdown animation timing
- Gallery carousel behavior
- Scroll-triggered reveals
- Any parallax effects

---

## 7. Animations

### Measured via `document.getAnimations()`

| Count | Duration | Properties | From → To | Type |
|---|---|---|---|---|
| 1x | 1000ms | transform | undefined → undefined | Reveal/transition |
| 1x | 500ms | transform, opacity | 1 → 1 | Identity artifact (ignore) |
| 1x | 500ms | transform, opacity | 0 → 1 | Fade-in reveal |

**Dominant pattern:** Single fade-in reveal on page load (500ms, opacity 0→1, transform).

### Parallax Check
- **Has Parallax:** Yes (1 element detected)
- **Method:** Scroll-linked movement test (300px scroll delta)
- **Background Fixed:** 0 elements
- **Finding:** One element moves at a different rate than page scroll. Likely a scroll-linked `transform` via JS listener, not CSS `background-attachment: fixed`. Requires further investigation.

### Button Interactions
- Buttons use CSS `transition: all` for hover/active states
- No `:hover`/`:active`/`:focus-visible` styles captured at rest (expected — these require interactive state)
- Must implement button baseline per wix-to-astro playbook

### View Transitions
- Wix uses view transitions (`slide-horizontal`, `slide-vertical`, `out-in`)
- `prefers-reduced-motion` media query respected

---

## 8. Fonts

### Preliminary (from CSS)
- Base: `Arial, Helvetica, sans-serif`
- Wix font library loaded but not all used

### Requires Verification
- Actual rendered font families via `getComputedStyle`
- Font file download and `fontTools` name table inspection
- Font weights and styles in use

---

## 9. Colors

### Preliminary (from CSS variables)
- Wix uses runtime-injected CSS custom properties
- Variables visible: `--color_11` through `--color_65`, `--font_2` through `--font_10`

### Requires Verification
- Actual hex values via `getComputedStyle`
- Color roles: primary text, secondary text, accent, background, button states

---

## 10. Deploy Target

### Current
- Wix hosting (proprietary)
- CDN: Wix static media + Parastorage

### Target (Phase 2)
- Azure Static Web Apps
- Static site (`output: 'static'`)
- API: Azure Functions (Python)
- CDN: Azure edge network

### Limits to Check
- Azure Static Web Apps asset size limit (check current limit)
- Three.js bundle size impact on product pages
- Image optimization strategy (sharp at build time)

---

## 11. SEO Current State

### From HTML
- `<meta name="generator" content="Wix.com Website Builder"/>`
- No visible canonical tags (Wix handles dynamically)
- No visible hreflang tags (Wix multilingual handles dynamically)
- Open Graph: Not visible in served HTML (likely injected by Wix runtime)

### Action Items
- Extract current meta titles/descriptions from Wix
- Document current URL structure for redirect mapping
- Verify Wix SEO settings in editor

---

## 12. Open Questions

1. **Wix Editor access:** Needed for full CMS field extraction
2. **Wix Forms:** Does contact form exist? Where does it submit?
3. **Wix Blog:** No blog in sitemap, but confirm with owner
4. **Wix Multilingual:** Are there EN versions of all pages?
5. **Wix Apps:** Any third-party apps (chat, reviews, etc.)?
6. **Image assets:** Can we download full-resolution originals from Wix CDN?
7. **Configurator products:** Which products exactly need the 3D configurator?
8. **GLB models:** Do 3D models exist for all configurator products?

---

## 13. Next Actions (Phase 2A Completion)

1. **Install Playwright** for browser automation
2. **Run extraction scripts** against homepage and key product pages
3. **Document brand kit** with measured values
4. **Complete URL mapping** with EN variants
5. **Finalize content mapping** with Wix CMS field verification
6. **Submit findings** for owner review before Phase 2B begins

**Phase 2B (Astro Foundation) cannot begin until this document is complete and verified.**
