# Wix → Sanity Content Mapping

**Source:** Wix CMS fields inferred from sitemap and product page structure  
**Status:** Phase 2A deliverable — must be complete before Sanity schemas are finalized and content migration begins.

---

## Site Context

Wix site `https://www.kanapis.com/` is a general e-commerce store selling:
- Pergolas and outdoor structures (configurator products)
- Blinds and profiles (configurator products)
- Power tools, security cameras, solar lights, hardware (standard products)
- Building supplies, paint, lighting (categories)

**Configurator scope:** Only pergolas, blinds, and profiles need the 3D configurator. Standard products use standard product pages.

---

## Content Mapping by Type

### 1. Product (Wix Store Product → Sanity `product`)

| Wix Field | Sanity Field | Type | Notes |
|---|---|---|---|
| Product Name | `productId` + `translations[].title` | string | `productId` is stable slug; `title` is display name |
| Product Slug (URL) | `translations[].slug.current` | slug | Derived from Wix URL path |
| Short Description | `translations[].shortDescription` | text | Product summary for cards |
| Full Description | `translations[].description` | array (block) | Rich text product description |
| Product Images | `product.heroImage` + gallery | image | Primary image + optional gallery |
| Price | **NOT migrated** | — | Backend owns pricing; Astro/Sanity is display-only |
| Variants/Options | `product.configurationOptions` | object | Materials, colors, roof types for configurator |
| Default Config | `product.configurationDefaults` | object | Width/depth/height defaults |
| Model ID (GLB) | `product.modelId` | string | 3D model identifier |
| Product ID (stable) | `product.productId` | string | Stable identifier (e.g., `pergola-classic`) |
| SEO Title | **NOT migrated** | — | Use Astro page title from product name |
| SEO Description | **NOT migrated** | — | Use Astro meta from shortDescription |
| Categories | **NOT migrated** | — | Handled via Astro routes, not Sanity |

### 2. Site Settings (Wix Site Settings → Sanity `siteSettings`)

| Wix Field | Sanity Field | Type | Notes |
|---|---|---|---|
| Site Name | `translations[].siteName` | string | Brand name |
| Tagline | `translations[].tagline` | string | Homepage subtitle |
| Contact Info | **NOT migrated** | — | Handled in Astro footer component |
| Navigation | **NOT migrated** | — | Hardcoded in Astro Header component |
| Footer Content | **NOT migrated** | — | Hardcoded in Astro Footer component |

### 3. Translations (Wix Multilingual → Sanity `translation`)

| Wix Field | Sanity Field | Type | Notes |
|---|---|---|---|
| Language | `translations[].language` | string | `lt` or `en` |
| Page Title | `translations[].title` | string | Per-page/product title |
| Page Description | `translations[].shortDescription` | text | Per-page/product summary |

---

## Migration Scope Decision

### What Migrates to Sanity
- Product names, descriptions, images
- Configuration options (materials, colors, roof types)
- Default configuration values
- Site name and tagline
- LT + EN translations

### What Does NOT Migrate to Sanity
- **Prices** — Backend is authoritative; Astro displays prices from API
- **Cart/Checkout** — Out of scope for Phase 2
- **Wix Forms** — Out of scope; evaluate separately
- **Wix Blog** — No blog detected in sitemap
- **Wix Members** — No member area detected
- **Category pages** — Built as Astro routes, not Sanity-driven

---

## Product Classification

### Configurator Products (need 3D configurator)

| Wix URL Slug | Proposed `productId` | Proposed `modelId` | Configurator Options |
|---|---|---|---|
| `pergola-classic` | `pergola-classic` | `pergola-classic-v1` | materials, colors, roofTypes |
| `garden-customized-modern-bioclimatic-motorized-aluminium-glass-pergola` | `bioclimatic-pergola` | `bioclimatic-pergola-v1` | materials, colors, roofTypes |
| `u-form-60-blind` | `u-form-60-blind` | `u-form-60-blind-v1` | materials, colors |
| `u-form-60-blind-holes` | `u-form-60-blind-holes` | `u-form-60-blind-holes-v1` | materials, colors |
| `blinds-60-medium` | `blinds-60-medium` | `blinds-60-medium-v1` | materials, colors |
| `romb-40-100-blind` | `romb-40-100-blind` | `romb-40-100-blind-v1` | materials, colors |
| `blinds-60-blind` | `blinds-60-blind` | `blinds-60-blind-v1` | materials, colors |
| `romb-60-120-blind` | `romb-60-120-blind` | `romb-60-120-blind-v1` | materials, colors |
| `egle-60-blind` | `egle-60-blind` | `egle-60-blind-v1` | materials, colors |
| `egle-60-medium` | `egle-60-medium` | `egle-60-medium-v1` | materials, colors |

### Standard Products (no configurator)

All other products in the sitemap use standard product pages without 3D configurator.

---

## Content Migration Checklist

- [ ] Create Sanity product documents for all configurator products
- [ ] Create Sanity product documents for top 10 standard products (MVP scope)
- [ ] Populate `productId` and `modelId` for each product
- [ ] Upload hero images to Sanity CDN
- [ ] Translate product titles and descriptions to LT and EN
- [ ] Configure `configurationOptions` for configurator products
- [ ] Set `configurationDefaults` (width/depth/height) for configurator products
- [ ] Create `siteSettings` document with site name and tagline
- [ ] Verify all `slug.current` values are URL-safe and unique
- [ ] Cross-check against Wix CMS to ensure no data loss

---

## Data Sources

- Wix sitemaps: `sitemap.xml`, `pages-sitemap.xml`, `store-products-sitemap.xml`, `store-categories-sitemap.xml`
- Wix Store API: `https://www.kanapis.com/_api/v1/dynamicmodel` (may require authentication)
- Wix CMS: Access via Wix Editor (requires owner credentials)

**Note:** Full product data (descriptions, options, images) requires Wix Editor access or Store API authentication. The sitemap provides URL inventory only.
