# Kanapis Quick Start

Run these commands from the repo root:
`C:\Users\tomas\PycharmProjects\PythonProject`

## 1. Frontend (Configurator)

```powershell
$env:PATH = "C:\Program Files\nodejs;" + $env:PATH
cd C:\Users\tomas\PycharmProjects\PythonProject\frontend
npm install
npm run build:ce
npm run dev
```

Opens at http://localhost:5173

Output: `frontend/dist/assets/kanapis-configurator.js`

## 2. Sanity Studio

In a **new terminal**:

```powershell
$env:PATH = "C:\Program Files\nodejs;" + $env:PATH
cd C:\Users\tomas\PycharmProjects\PythonProject\studio-kanapis
npm install --legacy-peer-deps
npm run dev
```

Opens at http://localhost:3333

## 3. Website (Astro)

In a **new terminal**:

```powershell
$env:PATH = "C:\Program Files\nodejs;" + $env:PATH
cd C:\Users\tomas\PycharmProjects\PythonProject\website
npm install
npm run dev
```

Opens at http://localhost:4321

> The website needs the configurator bundle at `frontend/dist/assets/kanapis-configurator.js`. Run `npm run build:ce` in `frontend/` first, or set `PUBLIC_CONFIGURATOR_URL` in `website/.env` to point at the Vite dev server.

## 3.1. Advisor Audit (read-only)

In a **new terminal**:

```powershell
$env:PATH = "C:\Program Files\nodejs;" + $env:PATH
cd C:\Users\tomas\PycharmProjects\PythonProject\studio-kanapis
node scripts/audit-advisor.js
```

This loads all `advisorFlow` documents and products from Sanity, calculates every answer combination, and reports:
- Zero-match combinations
- Orphan tags (in flows but not products)
- Unrecommendable products
- LT/EN flow parity
- Frontend code pattern checks

Set `SANITY_API_TOKEN` if your dataset requires authentication for read access.

## 4. Backend (Azure Functions)

In a **new terminal**:

```powershell
cd C:\Users\tomas\PycharmProjects\PythonProject\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
func start
```

API available at http://localhost:7071

## Environment Variables

| File | Variable | Value |
|------|----------|-------|
| `C:\Users\tomas\PycharmProjects\PythonProject\website\.env` | `PUBLIC_SANITY_PROJECT_ID` | `5rpf7hcb` |
| `C:\Users\tomas\PycharmProjects\PythonProject\website\.env` | `PUBLIC_SANITY_DATASET` | `production` |
| `C:\Users\tomas\PycharmProjects\PythonProject\studio-kanapis\.env` | `SANITY_PROJECT_ID` | `5rpf7hcb` |
| `C:\Users\tomas\PycharmProjects\PythonProject\studio-kanapis\.env` | `SANITY_DATASET` | `production` |
