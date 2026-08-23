# Brand Kit Extraction

**Source:** Live Wix site `https://www.kanapis.com/`  
**Date:** 2026-08-21  
**Viewport:** 1440x900  
**Status:** Phase 2A deliverable — verified with Playwright browser automation and fontTools.

---

## 1. Typography

### Font Families (measured via `getComputedStyle`)

| Role | Font Family | Weights/ Styles Used | Source |
|---|---|---|---|
| Headings (h1, h2, h6) | `oswald-medium, oswald, sans-serif` | 400 (Regular/Medium) | getComputedStyle on rendered headings |
| Body (p, span) | `montserrat, sans-serif` | 400 (Regular) | getComputedStyle on rendered paragraphs |
| Buttons/Inputs | `Helvetica, Arial, sans-serif` | 400 (Regular) | getComputedStyle on rendered buttons |
| Small text (footer) | `Arial, Helvetica, sans-serif` | 400 | getComputedStyle on footer spans |

### Font Files (verified with fontTools)

| Font | File | Internal Name | CDN Source |
|---|---|---|---|
| Montserrat Regular | `docs/wix-assets/fonts/montserrat-regular.woff2` | Montserrat Regular | Wix Parastorage Google Fonts cache |
| Oswald Medium | `docs/wix-assets/fonts/oswald-medium.woff2` | Oswald Medium | Wix Parastorage Google Fonts cache |

**Font identification method (per wix-to-astro playbook):**
1. Walked rendered DOM and read `getComputedStyle(el).fontFamily` on h1, h2, h6, p, span, button, input
2. Cross-checked 4+ element types per role
3. Found real `.woff2` files from `performance.getEntriesByType('resource')`
4. Downloaded and verified with Python `fontTools` name tables
5. Confirmed: no unused Wix font library in rendered output

### Measured Font Metrics

| Selector | Font Size | Line Height | Letter Spacing | Font Weight |
|---|---|---|---|---|
| h1 | 64px | 70.4px | normal | 400 |
| h2 (large) | 64px | 76.8px | normal | 400 |
| h2 (medium) | 40px | 48px | normal | 400 |
| h2 (small) | 32px | 38.4px | normal | 400 |
| h2 (body) | 24px | 28.8px | normal | 400 |
| h6 | 16px | 19.2px | normal | 400 |
| p (large) | 24px | 28.8px | normal | 400 |
| p (body) | 15px | 22.5px | normal | 400 |
| p (small) | 14px | 19.6px | normal | 400 |
| p (x-small) | 13px | 15px | normal | 400 |
| span (button) | 16px | 17px | normal | 400 |
| span (label) | 20px | 30px | normal | 400 |
| span (overline) | 14px | 22.5px | 0.3px | 400 |

**Note:** `font-weight: 400` is used throughout, even for visually bold headings. This is because the actual font files (Oswald Medium, Montserrat Regular) contain the visual weight in the font file itself, not via CSS `font-weight` values.

---

## 2. Colors (measured via `getComputedStyle`)

### Primary Colors

| Role | Hex | RGB | Usage |
|---|---|---|---|
| Primary Text | `#000000` | `rgb(0, 0, 0)` | Body text, headings |
| White Text | `#FFFFFF` | `rgb(255, 255, 255)` | Text on dark backgrounds |
| Accent/Gold | `#FBB615` | `rgb(251, 182, 21)` | Button backgrounds, highlights |
| Link Blue | `#0000EE` | `rgb(0, 0, 238)` | Links, nav items |
| Dark Blue | `#0046AD` | `rgb(0, 70, 173)` | Button backgrounds |
| Input Background | `#F0F0F0` | `rgb(240, 240, 240)` | Form inputs |
| Light Gray | `#E8E6E6` | `rgb(232, 230, 230)` | Section backgrounds |
| Slate Blue | `#4B64AD` | `rgb(75, 100, 173)` | Accent elements |
| Border Gray | `#959595` | `rgb(149, 149, 149)` | Button borders |

### Color Extraction Method
1. Ran `getComputedStyle(el).color` on h1, h2, p, a, button, div, section
2. Ran `getComputedStyle(el).backgroundColor` on same elements
3. Extracted hex values from RGB strings
4. Cross-checked across 4+ element types per role

---

## 3. Spacing (measured via `getComputedStyle` + `getBoundingClientRect`)

### Section Spacing Rhythm

| Section Index | Width | Height | Margin Bottom | Notes |
|---|---|---|---|---|
| 0 | 1440 | 74 | 5px | Header area |
| 1 | 1328 | 136 | 14px | Nav/hero spacer |
| 2 | 1440 | 70.5px | 3px | Sub-header |
| 3 | 1440 | 625 | 0 | Hero banner |
| 4 | 1328 | 609 | 16px | Product grid |
| 5 | 1440 | 538 | 0 | Category section |
| 6 | 1328 | 480 | 58px | Category grid |
| 7 | 1440 | 316 | 0 | Feature section |
| 8 | 1328 | 64 | -1px | Spacer/divider |
| 9 | 1330 | 172 | 0 | Footer top |
| 10 | 1330 | 172 | 0 | Footer mid |
| 11 | 1440 | 80 | 1px | Footer spacer |
| 12 | 1440 | 788.7px | 0 | Footer main |

### Container Widths
- Full-width sections: 1440px
- Content containers: 1328px (with 56px side margins on 1440px viewport)

### Button Padding
- Skip to Main Content: `0px 24px`
- Log In: `6px 7px`
- Generic CTA: `0px 20px`

---

## 4. Animations (measured via `document.getAnimations()`)

### Real Animation Recipes

| Count | Duration | Properties | From → To | Type |
|---|---|---|---|---|
| 1x | 1000ms | transform | undefined → undefined | Reveal/transition |
| 1x | 500ms | transform, opacity | 1 → 1 | Identity artifact (ignore) |
| 1x | 500ms | transform, opacity | 0 → 1 | Fade-in reveal |

**Dominant pattern:** Single fade-in reveal on page load (500ms, opacity 0→1, transform).

### Button Interactions
- Buttons use CSS `transition: all` for hover/active states
- No `:hover`/`:active`/`:focus-visible` styles captured at rest (expected — these require interactive state)
- Must implement button baseline per wix-to-astro playbook

---

## 5. Parallax (measured via scroll-linked movement test)

| Property | Value |
|---|---|
| Has Parallax | **Yes** (1 element) |
| Total Elements Checked | 20 |
| Non-matching Count | 1 |
| Background Fixed Count | 0 |
| Scroll Delta Tested | 300px |

**Finding:** One element moves at a different rate than page scroll. Not `background-attachment: fixed` (0 found). Likely a scroll-linked `transform` via JS listener. Requires further investigation to determine if it's business-critical or a minor decorative effect.

---

## 6. Brand Assets

### Logo
- **Asset ID:** `5f7821_dbe904e756494eb1838e93c1fdbdecb1`
- **Favicon:** `https://static.wixstatic.com/media/5f7821_dbe904e756494eb1838e93c1fdbdecb1~mv2.png/v1/fill/w_192,h_192/lg_1,usm_0.66_1.00_0.01/...`
- **Action:** Download full-resolution original via Wix URL trick

### Fonts (Self-Hosted)
- Montserrat Regular — already downloaded to `docs/wix-assets/fonts/`
- Oswald Medium — already downloaded to `docs/wix-assets/fonts/`
- **Action:** Host in `website/public/fonts/` with `font-display: swap`

---

## 7. Verification Checklist

- [x] Fonts identified via `getComputedStyle` (not grep)
- [x] Font files downloaded and verified with `fontTools`
- [x] Colors extracted via `getComputedStyle`
- [x] Spacing measured via `getComputedStyle` + `getBoundingClientRect`
- [x] Animations inventoried via `document.getAnimations()`
- [x] Parallax checked via scroll-linked movement test
- [x] Button states captured at rest
- [x] Resources enumerated via `performance.getEntriesByType('resource')`

---

## 8. Implementation Notes for Astro

### Font Loading Strategy
1. Self-host Montserrat Regular and Oswald Medium in `website/public/fonts/`
2. Use `@font-face` with `font-display: swap`
3. Preload above-the-fold font (Oswald for headings)
4. Do NOT use Google Fonts CDN — use local files for performance and offline resilience

### Color Tokens for Astro
```css
:root {
  --color-text: #000000;
  --color-white: #FFFFFF;
  --color-accent: #FBB615;
  --color-link: #0000EE;
  --color-button-dark: #000000;
  --color-button-blue: #0046AD;
  --color-input-bg: #F0F0F0;
  --color-border: #959595;
  --color-bg-light: #E8E6E6;
}
```

### Animation Strategy
- Implement single fade-in reveal recipe: `opacity 0→1, transform, 500ms`
- Respect `prefers-reduced-motion`
- Investigate the 1 parallax element before implementing

### Button Baseline (non-negotiable per wix-to-astro)
- Implement `:hover`, `:active`, `:focus-visible` states
- Use `transition: all` or specific properties
- Golden accent (`#FBB615`) for primary buttons
- Black (`#000000`) for secondary buttons
