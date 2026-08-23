# Plan: Evaluate headless-migration vs Our Architecture

## Summary
`itayshmool/headless-migration` solves a **different problem** than our Phase 2 migration. It copies content from an existing Wix site into a **new headless Wix site** (Wix → Wix). It does not produce Astro code, Sanity content, or anything compatible with our stack. It is not suitable for our migration path.

## Findings

### 1. Problem it solves
Migrates content (media, CMS collections, blog posts) from a **source Wix site** to a **target Wix headless site** using the Wix CLI and Wix Management/REST APIs. The target remains a Wix site — just configured for headless CMS use.

### 2. What it migrates
- **Wix page structure**: No — explicitly out of scope ("site design/pages" not migrated)
- **Wix CMS content**: Yes — custom (NATIVE) collections + items, with image remapping
- **Wix media/images**: Yes — Media Manager files + content-referenced images
- **Wix URLs/slugs**: Partial — blog slugs preserved; CMS item IDs remapped; no site-level URL routing
- **Wix SEO metadata**: No — out of scope per SPEC ("SEO parity... manual follow-ups")
- **Wix forms**: No — lead/form collections left private and not ported
- **Wix multilingual content**: No — no i18n handling
- **Wix styling/design**: No — explicitly out of scope

### 3. Inputs required
- **Live Wix site IDs** (source + target)
- **Wix CLI login** (`npx @wix/cli login`) with ownership of both sites
- **Target must be fresh/empty Wix site**
- Admin tokens from Wix CLI per site
- No browser automation, no exported data files

### 4. Output: Astro code?
**No.** Output is content written into a Wix headless site via Wix APIs. Zero frontend code is produced.

### 5. Output: Sanity-compatible content?
**No.** Output is Wix CMS collections inside a Wix site. Not JSON, not Sanity schema, not portable text.

### 6. Adaptability to our stack
| Our Component | Compatibility |
|---------------|---------------|
| Astro `website/` | **Incompatible** — tool writes to Wix, not Astro files |
| Sanity `studio-kanapis/` | **Incompatible** — no Sanity output format |
| Phase 1 configurator | **Incompatible** — CE bundle is unrelated |
| Azure Functions backend | **Incompatible** — contact forms are Wix forms, not our API |

### 7. Dependencies introduced
- **Wix SDK/CLI**: Yes — requires `npx @wix/cli` and Wix Management API
- **React**: No
- **Next.js**: No
- **Another CMS**: No — target is Wix CMS
- **Another hosting platform**: No — target stays on Wix hosting
- **Firebase**: No
- **Database dependencies**: No — uses Wix APIs only

### 8. Modifies source Wix site?
**No** — source is read-only. But it requires a **second Wix site** (target) to be created.

### 9. One-time Wix → Astro/Sanity suitability?
**No.** This tool is for Wix → Wix headless, not Wix → Astro/Sanity. It cannot replace any part of our Phase 2 architecture.

### 10. Safe alongside existing wix-to-astro methodology?
**No interaction.** `wix-to-astro` is a Claude Code skill for pixel-faithful DOM extraction + Astro rebuild. `headless-migration` is a Node script for Wix API-based content transfer between Wix sites. They address different targets (Astro vs Wix headless) and use different inputs (live DOM vs Wix APIs).

## Comparison Table

| Tool capability | headless-migration | wix-to-astro | Our existing implementation |
|-----------------|-------------------|--------------|---------------------------|
| **Target frontend** | Wix headless (still Wix) | Astro on Cloudflare Workers | Astro on Azure Static Web Apps |
| **Target CMS** | Wix CMS | None (static Astro) | Sanity |
| **Produces Astro code** | No | Yes (agent rebuilds) | Yes |
| **Produces Sanity content** | No | No | Yes |
| **Content migration** | Wix CMS + blog via API | None (manual rebuild) | Sanity GROQ queries |
| **Media migration** | Wix Media Manager → Wix target | None (manual) | Sanity image pipeline |
| **URL/slug preservation** | Partial (blog slugs) | Via recon + redirect map | Via redirects.yaml + Astro routes |
| **SEO metadata** | No | Yes (playbook) | Yes (JSON-LD, hreflang, canonical) |
| **Multilingual** | No | Via Astro i18n | Yes (Astro i18n + Sanity translations) |
| **Design/styling** | No | Yes (pixel-faithful DOM extraction) | Custom brand kit |
| **Forms** | Wix forms (not migrated) | Manual rebuild | Azure Functions + reCAPTCHA |
| **Input required** | Two Wix site IDs + Wix CLI | Live Wix URL + browser tools | Sanity project + configurator |
| **Source Wix modified** | No | No | No (Wix remains live) |
| **Dependencies** | Wix CLI + Wix APIs | Node, wrangler, ffmpeg, Python, browser tool | Astro, Sanity, Azure Functions |
| **Cloud provider** | Wix | Cloudflare Workers | Azure Static Web Apps |
| **One-time migration** | Yes (Wix → Wix) | Yes (Wix → Astro) | Already completed |
| **Suitable for our project** | **No** | **Reference only** | **Our chosen path** |

## Recommendation

**D. Do not use `headless-migration`.**

This tool solves a problem we do not have. We have already committed to Wix → Astro/Sanity/Azure. The tool writes to a Wix headless site, produces no Astro files, no Sanity content, and requires creating and owning a second Wix site.

**If needed, use `wix-to-astro` only as reference** for:
- DOM/CSS extraction techniques for fidelity verification
- SEO verification patterns (Lighthouse, staging noindex)
- Animation/interactivity extraction from live pages

Our existing Phase 2 architecture is the correct path. No external migration tooling is required.
