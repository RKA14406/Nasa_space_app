# NASA Space Apps Challenge Jordan 2026

## Overview

The standalone **Amman + Aqaba** website, organized locally by MENA. Includes the connected constellation, scroll-driven Journey, official branding, Local Lead portraits and a separate 2025 archive.

Registration links to the official NASA Space Apps platform. This static website does not collect participant details or run a registration backend.

## Stack

Next.js 16 static export, React 19, TypeScript, CSS, GSAP/SVG and Canvas. Vitest, Playwright and axe provide checks.

## Local development

Use Node.js 24 and npm:

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Production images and fonts are included; no asset download or regeneration is required.

## Environment

No credentials or database are required. See [.env.example](.env.example) for the optional public URL and base-path settings. Production defaults to `/Nasa_space_app`; development defaults to `/`. A custom domain needs an empty base path and its own canonical URL, followed by a rebuild.

## Build and preview

```sh
npm run build
npm start
```

Open [localhost:3000/Nasa_space_app/](http://localhost:3000/Nasa_space_app/). The build generates a complete static site in `out/` and copies its actual homepage to the root `index.html`. Edit `src/`, then rebuild; do not hand-edit generated HTML. The HTML needs the companion assets in `out/`, so preview it through the server rather than opening it with `file://`.

## GitHub Pages

[Live website](https://rka14406.github.io/Nasa_space_app/)

Pushes to `main` run `.github/workflows/pages.yml`: verify, build and deploy `out/` to GitHub Pages. Pages uses **GitHub Actions**, not the repository root as a raw publishing folder. The deployed entry is `index.html`; build caches and QA artifacts are not committed.

## Routes

- `/` — Jordan 2026 homepage and event Journey.
- `/register/` — official registration links and participation guidance.
- `/2025/` — historical Amman archive, separate from 2026.
- `/privacy/` — static-site privacy information.

Production routes are prefixed with `/Nasa_space_app`.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

E2E tests preview the exported site on port 4173 using Microsoft Edge (`npx playwright install msedge` if absent). They check static routes, assets, registration links, accessibility and desktop/mobile motion; no registration records are created.

## Status

This is the frontend-only GitHub Pages edition. The previous registration implementation is retained as inactive source in `src/server/registration-route.ts`, `src/lib/db/` and `src/components/RegistrationForm.tsx`; none is exposed by the static site.

Event facts live in `src/content/event.ts`. Read [DESIGN.md](DESIGN.md), [AGENTS.md](AGENTS.md) and [ASSET_SOURCES.md](ASSET_SOURCES.md) before contributing. Preserve official branding, reduced-motion support and the separation between local and official registration. No open-source license has been assigned; supplied photography and brand assets retain their owners' rights.
