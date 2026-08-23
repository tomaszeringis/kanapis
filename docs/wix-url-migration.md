# Wix URL Migration Map

**Source:** Wix sitemaps extracted 2026-08-21  
**Wix site:** https://www.kanapis.com/  
**Status:** Phase 2A deliverable — must be complete before Astro routes are created.

---

## Sitemap Structure

Wix exposes three sitemaps:
- `https://www.kanapis.com/sitemap.xml` — index
- `https://www.kanapis.com/pages-sitemap.xml` — static pages (lastmod 2025-08-29)
- `https://www.kanapis.com/store-products-sitemap.xml` — product pages (lastmod 2026-08-18)
- `https://www.kanapis.com/store-categories-sitemap.xml` — category pages (lastmod 2022-12-11)

---

## Static Pages (pages-sitemap.xml)

| Wix URL | Astro URL | Type | Status |
|---|---|---|---|
| `/` | `/lt/` | Home | 301 redirect (default locale) |
| `/lawn-and-gardening` | `/lt/kategorijos/vejos-ir-sodas` | Category | 301 redirect |
| `/deals-and-offers` | `/lt/akcijos` | Category | 301 redirect |
| `/services` | `/lt/paslaugos` | Service | 301 redirect |
| `/contact-6` | `/lt/kontaktai` | Contact | 301 redirect |
| `/lighting-and-electrical` | `/lt/kategorijos/apsvietimas-ir-elektra` | Category | 301 redirect |
| `/building-supplies` | `/lt/kategorijos/statybinės-medžiagos` | Category | 301 redirect |
| `/paint-supplies` | `/lt/kategorijos/dažų-prietaisai` | Category | 301 redirect |
| `/pergola` | `/lt/produktai/pergola` | Product landing | Direct map |
| `/storage-and-organization` | `/lt/kategorijos/sandėliavimas` | Category | 301 redirect |
| `/services-7` | `/lt/paslaugos` | Service | 301 redirect (deduplicate) |
| `/about-us` | `/lt/apie-mus` | About | 301 redirect |
| `/terms-and-conditions` | `/lt/terms-and-conditions` | Legal | 301 redirect |
| `/diy-project-and-ideas` | `/lt/idejos-ir-projektai` | Blog/Content | 301 redirect |
| `/shop` | `/lt/parduotuvė` | Shop | 301 redirect |
| `/power-tools` | `/lt/kategorijos/elektros-prietaisai` | Category | 301 redirect |
| `/shipping-and-returns` | `/lt/atsijungimas-ir-grąžinimas` | Shipping | 301 redirect |
| `/shop-1` | `/lt/parduotuvė` | Shop | 301 redirect (deduplicate) |
| `/help-center` | `/lt/pagalba` | Help | 301 redirect |
| `/home-and-decor` | `/lt/kategorijos/namų-dekoras` | Category | 301 redirect |
| `/shed-panels` | `/lt/produktai/namų-dekoras` | Category | 301 redirect |

---

## Product Pages (store-products-sitemap.xml)

**Total products:** 19 (from sitemap)  
**Configurator-relevant products (pergolas, blinds, profiles):**

| Wix URL | Astro URL | Product Name | Configurator? |
|---|---|---|---|
| `/product-page/pergola-classic` | `/lt/produktai/pergola-classic` | Pergola Classic | Yes |
| `/product-page/garden-customized-modern-bioclimatic-motorized-aluminium-glass-pergola` | `/lt/produktai/bioklimatinė-pergola` | Bioclimatic Pergola | Yes |
| `/product-page/t20` | `/lt/produktai/t20` | T20 Profile | No |
| `/product-page/hilda-electric-drill-rotary-variable-speed-400w-mini-drill-6-position-grinding` | `/lt/produktai/hilda-drill` | Hilda Drill | No |
| `/product-page/techage-h-265-5mp-4k-security-poe-ip-camera-human-detection-for-nvr-system` | `/lt/produktai/techage-kamera` | Techage Camera | No |
| `/product-page/anran-5mp-security-camera-wireless-outdoor-for-home-wifi-ptz360-auto-tracking` | `/lt/produktai/anran-kamera` | Anran Camera | No |
| `/product-page/sinusinis-profilis-s-19` | `/lt/produktai/sinusinis-profilis-s-19` | Sinusinis S-19 | No |
| `/product-page/u-form-60-blind` | `/lt/produktai/u-form-60-blind` | U-Form 60 Blind | Yes |
| `/product-page/misecu-super-hd-5mp-4mp-h-265-surveillance-ip-poe-camera-microphone-dome-indoor` | `/lt/produktai/misecu-kamera` | Misecu Camera | No |
| `/product-page/lygi-skarda-arcelormittal-dongbu-steel-dongkuk-steel-santander-marcegaglia` | `/lt/produktai/lygi-skarda` | Lygi Skarda | No |
| `/product-page/u-form-60-blind-holes` | `/lt/produktai/u-form-60-blind-holes` | U-Form 60 Blind Holes | Yes |
| `/product-page/blinds-60-medium` | `/lt/produktai/blinds-60-medium` | Blinds 60 Medium | Yes |
| `/product-page/t45` | `/lt/produktai/t45` | T45 Profile | No |
| `/product-page/romb-40-100-blind` | `/lt/produktai/romb-40-100-blind` | Romb 40-100 Blind | Yes |
| `/product-page/blinds-60-blind` | `/lt/produktai/blinds-60-blind` | Blinds 60 Blind | Yes |
| `/product-page/reolink-smart-security-camera-5mp-poe-outdoor-infrared-night-vision-dome-ip` | `/lt/produktai/reolink-kamera` | Reolink Camera | No |
| `/product-page/solar-lights-outdoor-pir-motion-sensor-cob-solar-led-light-outdoor-waterproof` | `/lt/produktai/atviroje-erovėje-solar` | Solar Lights | No |
| `/product-page/valcuoti-lakštai-klasika` | `/lt/produktai/valcuoti-lakštai` | Valcuoti Lakštai | No |
| `/product-page/solar-light-outdoors-3-heads-remote-control-ip65-waterproof-270-led-3-modes` | `/lt/produktai/3-head-solar` | 3-Head Solar | No |
| `/product-page/arkinis-sinusinis-profilis-ag-s` | `/lt/produktai/arkinis-sinusinis-profilis` | Arkinis Sinusinis | No |
| `/product-page/romb-60-120-blind` | `/lt/produktai/romb-60-120-blind` | Romb 60-120 Blind | Yes |
| `/product-page/t16` | `/lt/produktai/t16` | T16 Profile | No |
| `/product-page/egle-60-blind` | `/lt/produktai/egle-60-blind` | Egle 60 Blind | Yes |
| `/product-page/skalvis-čerpinis-profilis-350-15-mm-1130-mm-blizgi-m` | `/lt/produktai/skalvis-profilis` | Skalvis Profilis | No |
| `/product-page/auska-čerpinis-profilis-350-15-mm-1130-mm-blizgi-m` | `/lt/produktai/auska-profilis` | Auska Profilis | No |
| `/product-page/t11-sienai-ir-pakalimams` | `/lt/produktai/t11-sienai` | T11 Sienai | No |
| `/product-page/egle-60-medium` | `/lt/produktai/egle-60-medium` | Egle 60 Medium | Yes |
| `/product-page/t4-sienai-ir-pakalimams` | `/lt/produktai/t4-sienai` | T4 Sienai | No |

---

## Category Pages (store-categories-sitemap.xml)

| Wix URL | Astro URL | Status |
|---|---|---|
| `/category/featured-power-tools` | `/lt/kategorijos/elektriniai-prietaisai` | 301 redirect |
| `/category/trapeciniai-profiliai` | `/lt/kategorijos/trapeciniai-profiliai` | 301 redirect |
| `/category/featured-lighting-electrical` | `/lt/kategorijos/apsvietimas` | 301 redirect |
| `/category/trending-now` | `/lt/trending` | 301 redirect |
| `/category/hardware` | `/lt/kategorijos/apsauga` | 301 redirect |
| `/category/lighting-electrical` | `/lt/kategorijos/apsvietimas-ir-elektra` | 301 redirect |
| `/category/paint-supplies` | `/lt/kategorijos/dažai` | 301 redirect |
| `/category/all-products` | `/lt/produktai` | 301 redirect |
| `/category/building-supplies` | `/lt/kategorijos/statybinės-medžiagos` | 301 redirect |
| `/category/fences` | `/lt/kategorijos/tvoros` | 301 redirect |
| `/category/lawn-gardening` | `/lt/kategorijos/vejos-ir-sodas` | 301 redirect |
| `/category/power-tools` | `/lt/kategorijos/elektriniai-prietaisai` | 301 redirect |
| `/category/home-decor` | `/lt/kategorijos/namų-dekoras` | 301 redirect |
| `/category/deals-offers` | `/lt/akcijos` | 301 redirect |
| `/category/featured-hardware` | `/lt/kategorija/apsauga` | 301 redirect |

---

## URL Mapping Rules

1. **Slug preservation:** Product slugs from Wix (`product-page/pergola-classic`) are converted to clean slugs (`pergola-classic`) under `/lt/produktai/`.
2. **Deduplication:** URLs like `/shop` and `/shop-1` map to the same Astro route; only one route is created.
3. **Configurator products:** Products with 3D configurators (pergolas, blinds) get dedicated product pages; others use standard product cards.
4. **Missing translations:** EN routes fall back to LT content or 404 if no translation exists.
5. **Redirect implementation:** Use `website/redirects.yaml` (Azure Static Web Apps) or Astro redirects for 301s.

---

## Open Items

- [ ] Verify Wix has language-specific URLs (e.g., `/en/...`) or if all URLs are language-neutral
- [ ] Confirm which products actually need the 3D configurator vs. standard product pages
- [ ] Check for additional URLs not in sitemaps (Wix admin may have hidden pages)
- [ ] Document Wix forms submission targets
