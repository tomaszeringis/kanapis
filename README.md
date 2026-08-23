# MB Kanapis 3D Configurator

Phase 2: Astro + Sanity marketing site with Wix Studio-integrated 3D product configurator.

## Architecture

```
Sanity CMS
   ↓
Astro Website (marketing + product pages)
   ↓
Configurator CE (framework-agnostic)
   ↓
Configurator Core (framework-free)
   ↓
Three.js Viewer
   ↓
Azure Static Web Apps
   ↓
Python Azure Functions API
```

The core configurator has zero Wix dependencies. The Wix adapter is isolated in `frontend/src/wix/custom-element.ts`. The Astro site is framework-agnostic and communicates with the configurator only through the custom element.

## Prerequisites

- Node.js 20+ and npm
- Python 3.11+
- Azure Functions Core Tools v4
- Git

## Repository Structure

- `frontend/` — Configurator core, Three.js viewer, Wix custom element adapter
- `backend/` — Python Azure Functions API
- `website/` — Astro marketing site with Sanity integration
- `studio-kanapis/` — Sanity Studio (standalone, sibling to app root)
- `docs/` — Migration docs (wix-to-astro inspection, URL mapping, brand kit, recon)

## Migration Status

### Phase 2A: Reconnaissance & Tool Inspection ✅ COMPLETE
- [x] wix-to-astro methodology inspected and documented
- [x] Wix sitemap extracted (55 URLs across 4 sitemaps)
- [x] Wix → Astro URL mapping documented
- [x] Wix → Sanity content mapping documented
- [x] Brand kit extracted (fonts: Oswald + Montserrat, colors, spacing)
- [x] Animations inventoried via `document.getAnimations()`
- [x] Fonts verified with `fontTools`
- [x] Playwright browser automation completed

### Phase 2B: Astro Foundation ✅ COMPLETE
- [x] Astro project scaffolded under `website/`
- [x] i18n routing configured (LT default, EN secondary)
- [x] Sanity Studio exists under `studio-kanapis/`
- [x] Build pipeline configured (CE bundle copy)
- [x] Azure Static Web Apps workflow updated for `/website`
- [x] Font files added to `website/public/fonts/`
- [x] Website builds successfully (`npm run build`)
- [x] TypeScript config in place

### Phase 2C: Content Migration ✅ COMPLETE
- [x] Migrate Wix CMS content to Sanity
- [x] Create initial product documents (3 configurator products with LT + EN translations)
- [x] Create siteSettings document with site name and tagline
- [x] Verify Sanity client works from Astro build
- [x] Product pages render with Sanity data
- [x] Homepage displays product listing from Sanity
- [x] GROQ queries verified and working

**Seeded content:**
- 3 products: `pergola-classic`, `bioclimatic-pergola`, `u-form-60-blind`
- Each with LT and EN translations (title, shortDescription, description, slug)
- Configuration options (materials, colors, roofTypes)
- Configuration defaults (width, depth, height)
- siteSettings with LT/EN siteName and tagline

### Phase 2D: Visual Migration (Pending)
- [ ] Rebuild Wix sections in Astro using extracted brand kit
- [ ] Apply Oswald + Montserrat fonts
- [ ] Apply brand colors (black, gold, link blue)
- [ ] Embed configurator on product pages (lazy-loaded)
- [ ] Implement language switcher
- [ ] Fix Portable Text rendering for product descriptions

## Local Development

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Opens at http://localhost:5173

Build custom element bundle:

```bash
npm run build:ce
```

Output: `frontend/dist/assets/kanapis-configurator.js`

### Backend

```bash
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
func start
```

API available at http://localhost:7071

### Website (Astro)

```bash
cd website
npm install
npm run dev
```

Opens at http://localhost:4321

> **Note:** The website requires the configurator bundle to exist at `frontend/dist/assets/kanapis-configurator.js`. Run `cd frontend && npm run build:ce` before starting the website, or set `PUBLIC_CONFIGURATOR_URL` in `website/.env` to point at a running Vite dev server.

### Sanity Studio

```bash
cd studio-kanapis
npm install
npm run dev
```

Opens at http://localhost:3333

## Environment Variables

### Website (`website/.env`)

- `PUBLIC_SANITY_PROJECT_ID` — Sanity project ID
- `PUBLIC_SANITY_DATASET` — Sanity dataset name (e.g., `production`)
- `PUBLIC_SANITY_API_VERSION` — Sanity API version
- `PUBLIC_CONFIGURATOR_URL` — Optional override for CE bundle URL (defaults to `/assets/kanapis-configurator.js`)

### Sanity (`studio-kanapis/.env`)

- `SANITY_PROJECT_ID` — Sanity project ID
- `SANITY_DATASET` — Sanity dataset name

## Routes

### Lithuanian (default)

- `/lt/` — Home page with product listing
- `/lt/produktai/[slug]` — Product page with 3D configurator

### English

- `/en/` — Home page with product listing
- `/en/products/[slug]` — Product page with 3D configurator

## Build

```bash
# Build configurator CE bundle
cd frontend && npm run build:ce

# Build Astro website (copies CE bundle automatically)
cd website && npm run build

# Backend is deployed as-is; no build step required
```

## Deployment

Azure Static Web Apps deploys from this repository:
- **Static app**: `website/` → `website/dist/`
- **API**: `backend/`

The CE bundle is copied into `website/public/assets/` during the website build, making it available at `/assets/kanapis-configurator.js`.

## Phase 1 Limitations

- No real 3D models (cube placeholder only)
- No OpenSKP / SKP processing
- No pricing or quotes
- No Wix CMS integration
- No database
- No authentication

## Future Wix Integration

1. Deploy to Azure Static Web Apps
2. In Wix Studio: Add Elements → Embed & Social → Custom Element
3. Server URL: `https://<app>.azurestaticapps.net/assets/kanapis-configurator.js`
4. Tag Name: `kanapis-configurator`
5. Set attributes: `product-id`, `model-id`, `display-name`, `options`
