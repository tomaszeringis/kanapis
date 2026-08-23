# Plan: Evaluate WixToFirebaseMigration vs Our Architecture

## Summary
`eldado-ai/WixToFirebaseMigration` is a Claude Code skill for migrating Wix sites to **Firebase Hosting** with static HTML/CSS. It produces no Astro code, no Sanity content, and is incompatible with our Azure/Sanity stack. However, its content extraction methodology, SEO checklist, and contact-form backend pattern are valuable references.

## Findings

### 1. Problem it solves
End-to-end migration of a Wix site to self-hosted **Firebase Hosting**. It sequences content extraction, static site rebuild, Firebase deployment, contact form backend (Cloud Functions), reCAPTCHA v3, SEO preparation, DNS cutover, and optional Cloudflare protection.

### 2. What it migrates
- **Wix page structure**: Yes — extracts all URLs from sitemap, generates static HTML pages
- **Wix CMS content**: Partial — extracts rendered text/content via browser automation, not Wix CMS APIs
- **Wix media/images**: Partial — downloads and re-hosts images (referenced in content)
- **Wix URLs/slugs**: Yes — generates 301 redirect map from old Wix URLs to new static paths
- **Wix SEO metadata**: Partial — extracts og:description from initial HTML (truncated); sets canonical URLs, sitemap, robots.txt
- **Wix forms**: Yes — replaces with Firebase Cloud Function contact form backend
- **Wix multilingual content**: No — no i18n handling
- **Wix styling/design**: Yes — replicates current design or fresh rebuild (user's choice)

### 3. Inputs required
- **Live Wix site URL** (for sitemap + Playwright scraping)
- **Wix sitemap.xml** (primary source of truth for page list)
- **Firebase project** (Blaze plan if contact form needed)
- **Firebase CLI** (`npm install -g firebase-tools`)
- **Python 3 + Playwright** (`pip install playwright && playwright install chromium`)
- **reCAPTCHA v3 site/secret keys**
- **SMTP credentials** (Gmail app password or similar)
- No Wix API credentials, no exported Wix data files

### 4. Output: Astro code?
**No.** Output is plain static HTML/CSS with a Python-generated site structure. No Astro components, no Astro config, no build step.

### 5. Output: Sanity-compatible content?
**No.** Output is static HTML files + structured JSON for content. No Sanity schemas, no GROQ queries, no Sanity client integration.

### 6. Adaptability to our stack
| Our Component | Compatibility |
|---------------|---------------|
| Astro `website/` | **Incompatible** — tool generates plain HTML, not Astro `.astro` files |
| Sanity `studio-kanapis/` | **Incompatible** — no Sanity CMS, no schemas, no content types |
| Phase 1 configurator | **Incompatible** — CE bundle is Wix-specific, not part of this skill |
| Azure Functions backend | **Incompatible** — uses Firebase Cloud Functions, not Azure Functions |

### 7. Dependencies introduced
- **Wix SDK/CLI**: No — uses browser automation (Playwright), not Wix APIs
- **React**: No
- **Next.js**: No
- **Another CMS**: No — static HTML output
- **Another hosting platform**: Yes — **Firebase Hosting** (conflicts with Azure Static Web Apps)
- **Firebase**: Yes — Firebase Hosting + Cloud Functions + Secret Manager
- **Database dependencies**: No — static site + email-only contact form

### 8. Modifies source Wix site?
**No** — source is read-only. Uses Playwright to scrape rendered pages.

### 9. One-time Wix → Astro/Sanity suitability?
**No.** This tool migrates to Firebase Hosting static HTML, not to Astro/Sanity. It cannot replace any part of our Phase 2 architecture.

### 10. Safe alongside existing wix-to-astro methodology?
**Partial overlap, but incompatible targets.** Both tools extract content from live Wix pages via browser automation. However:
- `wix-to-astro` rebuilds in **Astro on Cloudflare Workers**
- `WixToFirebaseMigration` rebuilds in **static HTML on Firebase Hosting**
- Our Phase 2 uses **Astro + Sanity + Azure Static Web Apps**

They cannot be used together without major architectural conflicts.

## Comparison Table

| Tool capability | WixToFirebaseMigration | wix-to-astro | Our existing implementation |
|-----------------|------------------------|--------------|---------------------------|
| **Target frontend** | Static HTML/CSS on Firebase | Astro on Cloudflare Workers | Astro on Azure Static Web Apps |
| **Target CMS** | None (static HTML) | None (static Astro) | Sanity |
| **Produces Astro code** | No | Yes (agent rebuilds) | Yes |
| **Produces Sanity content** | No | No | Yes |
| **Content extraction** | Playwright scraping of rendered Wix pages | DOM + CSS extraction per section | Manual Sanity schema + GROQ |
| **Media migration** | Downloads + re-hosts images | Manual | Sanity image pipeline |
| **URL/slug preservation** | Yes (301 redirect map) | Via recon + redirect map | Via redirects.yaml + Astro routes |
| **SEO metadata** | Partial (og:description extracted, canonical, sitemap) | Yes (playbook) | Yes (JSON-LD, hreflang, canonical) |
| **Multilingual** | No | Via Astro i18n | Yes (Astro i18n + Sanity translations) |
| **Design/styling** | Yes (replicate or rebuild) | Yes (pixel-faithful DOM extraction) | Custom brand kit |
| **Forms** | Firebase Cloud Function + reCAPTCHA v3 | Manual rebuild | Azure Functions + reCAPTCHA v3 |
| **Contact form backend** | Firebase Cloud Function (Node.js) | Not included | Azure Functions (Python) |
| **reCAPTCHA** | v3 with score threshold | Not included | v3 with score >= 0.5 |
| **DNS cutover** | Yes (Firebase-specific) | Not included | Azure SWA preview environments |
| **Input required** | Wix URL + Firebase project + Python/Playwright | Live Wix URL + browser tools | Sanity project + configurator |
| **Source Wix modified** | No | No | No (Wix remains live) |
| **Dependencies** | Firebase CLI, Python, Playwright, Node.js | Node, wrangler, ffmpeg, Python, browser tool | Astro, Sanity, Azure Functions |
| **Cloud provider** | Firebase / Google Cloud | Cloudflare Workers | Azure Static Web Apps |
| **Build step** | None (static HTML) | Astro build | Astro build |
| **One-time migration** | Yes (Wix → Firebase) | Yes (Wix → Astro) | Already completed |
| **Suitable for our project** | **No** | **Reference only** | **Our chosen path** |

## Overlapping Patterns Worth Adopting

Despite incompatibility, several patterns from `WixToFirebaseMigration` are superior to our current implementation:

| Pattern | What they do | Our current state | Action |
|---------|--------------|-------------------|--------|
| **Sitemap-first page discovery** | Extract all URLs from `/sitemap.xml` before scraping | We use Sanity GROQ queries + static routes | Reference only — our Sanity approach is correct for our stack |
| **Structured content JSON** | Store extracted content as data, not HTML, enabling template regeneration | Our content lives in Sanity documents | No change needed — Sanity is our structured content store |
| **Honeypot hidden with clip technique** | `clip: rect(0,0,0,0)` not `left:-9999px` (which breaks scroll width) | We use `position: absolute; clip: rect(0,0,0,0)` in ContactForm.astro | Already correct |
| **Three-layer spam defense** | Honeypot + rate limit + reCAPTCHA v3 | We have honeypot + rate limit + reCAPTCHA v3 | Already matches |
| **reCAPTCHA domain registration** | Register all domains (`*.web.app`, real domain, `www`) upfront | We use `RECAPTCHA_SITE_KEY` env var | Reference for staging/production domain setup |
| **Non-ASCII redirect handling** | Write slugs RAW (decoded) in redirect config, not percent-encoded | Our `redirects.yaml` uses decoded Lithuanian slugs | Already correct |
| **Verify redirects with curl** | Test every redirect before cutover | We have redirects in `redirects.yaml` but no automated verification | Consider adding verification step |
| **Canonical URL sweep before cutover** | Replace temporary domain URLs with final domain before DNS move | Our `BaseLayout.astro` uses `Astro.site` for canonicals | Already correct — Astro handles this |
| **Progress reporting format** | Status block at each phase boundary | Our Phase 2H plan has a cutover readiness checklist | Already present |

## Conflicts With Our Architecture

| Conflict | WixToFirebaseMigration | Our stack | Severity |
|----------|------------------------|-----------|----------|
| **Hosting platform** | Firebase Hosting | Azure Static Web Apps | Critical — cannot coexist |
| **Backend runtime** | Firebase Cloud Functions (Node.js) | Azure Functions (Python) | Critical — different platforms |
| **Frontend framework** | Static HTML/CSS (no framework) | Astro | Critical — different build outputs |
| **CMS** | None (static files) | Sanity | Critical — no headless CMS |
| **Configurator** | Not included | Phase 1 CE bundle | Blocking — our differentiator |
| **Deployment** | Firebase CLI + DNS cutover | GitHub Actions + Azure SWA | Critical — different CI/CD |

## Recommendation

**D. Do not use `WixToFirebaseMigration`.**

This skill solves a problem we do not have. We have already committed to Wix → Astro/Sanity/Azure. The tool:
1. Produces static HTML, not Astro code
2. Has no Sanity integration
3. Requires Firebase Hosting + Cloud Functions, conflicting with our Azure stack
4. Does not support multilingual content
5. Does not include our configurator/3D viewer

**Use only as reference for specific patterns:**
- Content extraction methodology (sitemap-first, Playwright rendering)
- SEO verification checklist (canonical sweep, redirect testing, sitemap hygiene)
- Contact form backend architecture (honeypot + rate limit + reCAPTCHA)
- DNS cutover sequencing principles

Our existing Phase 2 architecture is the correct path. No external migration skill replaces our chosen stack.
