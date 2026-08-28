# NASA Space Apps Challenge Jordan 2026

## Overview

The standalone Jordan 2026 website for **Amman + Aqaba**, organized locally by MENA. It combines an interactive constellation, a scroll-driven Journey, Local Lead portraits, and local registration. Local registration does not replace registration on the official NASA Space Apps platform.

## Stack

Next.js 16 App Router, React 19, TypeScript, CSS, GSAP/SVG and Canvas. Registration uses shared Zod validation with the existing SQLite/PostgreSQL storage adapters. Tests use Vitest, Playwright and axe.

## Local development

Use Node.js 24 and npm:

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Production images and fonts are included; no asset download or regeneration is required.

## Environment

See [.env.example](.env.example) for optional settings. Local development works without credentials; copy the example to `.env.local` only if needed. Keep real environment files, databases and registration exports private. Set `NEXT_PUBLIC_SITE_URL` to the canonical URL when hosting is connected.

## Build

```sh
npm run build
npm start
```

## Routes

- `/` — Jordan 2026 homepage and event Journey.
- `/register` — local registration and official-registration handoff.
- `/2025` — historical Amman archive, separate from 2026.
- `/privacy` — local registration privacy notice.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

E2E tests use Microsoft Edge (`npx playwright install msedge` if absent). They start a development server unless one is already running on port 3000. For a production check, run `npm start` first. Set `SQLITE_PATH` to the same disposable `.data/` file in both terminals before starting the server and tests; do not test against real registration data.

## Status

This repository contains the standalone Jordan 2026 website source. Website hosting and the custom domain are separate; this is not a GitHub Pages/static-export application.

Event facts live in `src/content/event.ts`. Read [DESIGN.md](DESIGN.md), [AGENTS.md](AGENTS.md) and [ASSET_SOURCES.md](ASSET_SOURCES.md) before contributing. Preserve official branding, reduced-motion support and the separation between local and official registration. No open-source license has been assigned; supplied photography and brand assets retain their owners' rights.
