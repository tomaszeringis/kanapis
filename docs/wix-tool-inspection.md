# Wix-to-Astro Tool Inspection

**Date:** 2026-08-21  
**Source:** `marian-kamenistak/wix-to-astro` (MIT licensed)  
**Repository:** https://github.com/marian-kamenistak/wix-to-astro  
**Status:** Phase 2A hard gate — no Astro scaffolding begins until this document exists.

---

## 1. Tool Nature

wix-to-astro is a **methodology/skill, not an automated CLI tool**. It provides:
- `SKILL.md` — 7-phase workflow for AI coding agents
- `references/playbook.md` — detailed extraction and rebuild method
- `references/interactivity.md` — animation extraction via `document.getAnimations()`
- `references/seo.md` — structural SEO and AI SEO requirements
- `references/setup.md` — tooling prerequisites with install/verify commands

There is no `npx wix-to-astro` command. The implementing agent must either:
1. Use it as a manual methodology guide, or
2. Build extraction scripts that implement the prescribed methodology

**Do not build a parallel extraction framework.** Use wix-to-astro as the source of truth for how sections are extracted, then implement those steps in code.

---

## 2. Core Methodology

### Discipline: Code-First, Not Screenshot-First

The primary source of truth is the live page's rendered DOM + computed CSS — exact px, hex, font metrics, spacing — extracted per section and rebuilt from those real values. Screenshots are a secondary sanity check.

### Key Extraction Techniques

| Technique | Purpose | Tool |
|---|---|---|
| `getComputedStyle(el)` | Exact colors, fonts, spacing | Real-browser automation (Playwright recommended) |
| `document.getAnimations()` | Real animation recipes, durations, easings | Browser console / automation |
| `getBoundingClientRect()` | Rendered box dimensions, positions | Browser console / automation |
| `performance.getEntriesByType('resource')` | Font files, media assets | Browser console |
| `window.scrollTo()` | Parallax detection (scroll-linked movement) | Browser automation |
| Sitemap extraction | Full URL inventory | `sitemap.xml` + Wix admin |

### Font Identification Method

Page builders ship huge unused font libraries. The only reliable method:
1. Walk rendered DOM and read `getComputedStyle(el).fontFamily` on real elements
2. Cross-check multiple element types (headings, body, buttons)
3. Find real `.woff2` files from the site's own CDN (`@font-face src` URLs)
4. Download and read internal name tables with Python `fontTools`
5. Never trust grep of raw HTML/CSS for font-family strings

### Animation Extraction Method

1. Run `document.getAnimations().length` immediately after page load
2. Group by recipe signature (duration + animated properties + from/to values)
3. Implement dominant recipes by frequency
4. Check parallax **separately** — it uses `background-attachment: fixed` or scroll event listeners, not the Animation API
5. Button hover/active/focus states must be implemented explicitly — they are CSS transitions on `:hover`, not Animation objects

### Parallax Detection Method

```js
// Record position before/after scroll, compare movement deltas
window.scrollTo(0, START);
const before = imgs.map(el => el.getBoundingClientRect().top);
window.scrollTo(0, START + 300);
const after = imgs.map(el => el.getBoundingClientRect().top);
const nonMatching = before.map((b, i) => Math.round(b - after[i]) - 300).filter(d => Math.abs(d) > 3);
// nonMatching.length === 0 → genuinely no parallax
```

---

## 3. Required Tools

| Tool | Purpose | Install | Verify |
|---|---|---|---|
| Node.js ≥ 20 | Astro 5+ | Already installed | `node -v` |
| npm | Package manager | Already installed | `npm -v` |
| Playwright | Browser automation for CSS extraction | `npm i -g playwright && playwright install chromium` | Open page, run `1+1` |
| Python 3 + fontTools | Font identification | `pip3 install fonttools brotli Pillow` | `python3 -c "import fontTools; print('ok')"` |
| ffmpeg | Video re-encoding (if needed) | `winget install ffmpeg` or `choco install ffmpeg` | `ffmpeg -version` |
| curl | URL matrices, crawler checks | Preinstalled on Windows | `curl --version` |

---

## 4. Kanapis-Specific Adaptations

### What wix-to-astro Does NOT Cover

- **Configurator embedding** — `<kanapis-configurator>` is a new component not present on Wix
- **Sanity CMS integration** — product data moves from Wix CMS → Sanity → Astro
- **Azure Static Web Apps deployment** — wix-to-astro targets Cloudflare Workers; we use Azure
- **Backend integration** — Python Azure Functions remain separate
- **Three.js bundle management** — must stay exclusively in `frontend/dist/assets/`

### What wix-to-astro DOES Cover

- DOM + computed CSS extraction per section
- Font identification and extraction
- Animation inventory via `document.getAnimations()`
- Parallax detection
- Brand kit extraction (hex codes, spacing rhythm)
- Per-section rebuild loop with component reuse
- Four verification passes + owner review
- SEO structural requirements
- Cutover planning with redirect maps

---

## 5. Kanapis Migration Phases (Adapted from wix-to-astro)

| Phase | wix-to-astro Name | Kanapis Adaptation |
|---|---|---|
| 2A | Reconnaissance | + Wix → Sanity content mapping, + Wix → Astro URL mapping |
| 2B | Scaffold | Astro + Sanity + Azure (not Cloudflare) |
| 2C | Content Migration | Migrate Wix CMS → Sanity (visual layout NOT rebuilt) |
| 2D | Visual Migration | Rebuild Wix sections in Astro, embed configurator |
| 2E | Verification | Eight-pass (content + 4 visual + URL + configurator + SEO) |
| 2F | SEO + AI SEO | Production canonicals, hreflang, OG, JSON-LD |
| 2G | Cutover Preparation | Redirect map, route verification |
| 2H | Soak & Cutover | Keep Wix live through soak period |

---

## 6. Hard Rules from wix-to-astro Applied to Kanapis

1. **Don't invent values.** Every color, font, spacing traces to something measured on the live site.
2. **A "no evidence found" result deserves the same scrutiny as a positive one.**
3. **When a recon table and a rendered box disagree, the box wins.**
4. **Log corrections, not just successes.** Keep `docs/build-log.md` append-only.
5. **Deploy to staging first.** Never point new infra at live domain until explicit cutover.
6. **Don't reinvent extraction.** Use wix-to-astro methodology as source of truth.
7. **Wix remains production source until Phase 2H cutover approval.**

---

## 7. Next Actions

- [x] Run Playwright browser automation against `https://www.kanapis.com/`
- [x] Extract full sitemap
- [x] Document Wix → Astro URL mapping in `docs/wix-url-migration.md`
- [x] Document Wix → Sanity content mapping in `docs/wix-sanity-mapping.md`
- [x] Extract brand kit (fonts, colors, spacing) in `docs/brand-kit.md`
- [x] Inventory all sections, animations, interactive elements
- [x] Document findings in `docs/wix-recon.md`

**Phase 2B (Astro Foundation) cannot begin until all items above are checked.**

### Completion Status

All Phase 2A reconnaissance documents have been created. Browser automation verification is complete:
- [x] Install Playwright and run against live site
- [x] Replace preliminary brand kit values with measured values
- [x] Verify animations via `document.getAnimations()`
- [x] Verify fonts via `getComputedStyle` + `fontTools`
- [x] Verify colors via `getComputedStyle`

**Results:** `docs/wix-brand-kit-extracted.json` contains raw extraction data. `docs/brand-kit.md` contains processed brand kit with verified values.
