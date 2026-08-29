# NASA Space Apps Challenge Jordan 2026

## Overview

The standalone **Amman + Aqaba** website, organized locally by MENA. Includes the connected constellation, scroll-driven Journey, official branding, Local Lead portraits and a separate 2025 archive.

Registration is a multi-step form on `/register` that posts to the separately deployed `nasa-backend` API. The site itself remains a static export — no SSR, no API routes, no database — but it **does** collect participant details, and the privacy and terms pages are being rewritten to say so. Official NASA Space Apps registration remains a separate mandatory step.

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

No credentials or database are required, and there are no secrets: every `NEXT_PUBLIC_*` value is compiled into a bundle anyone can read. `NEXT_PUBLIC_API_BASE_URL` points at the registration backend and is baked in at **build** time — changing it needs a rebuild, not a config change. See [.env.example](.env.example). The site is served from the domain root on Vercel, so there is no base path; a custom domain needs only its own `NEXT_PUBLIC_SITE_URL`, followed by a redeploy.

## Build and preview

```sh
npm run build
npm start
```

Open [localhost:3000](http://localhost:3000). `npm run build && npm start` previews the production build the way Vercel serves it, including the security headers, which `next dev` does not apply.

## Deployment

[Live website](https://spaceapp-front.vercel.app/)

Vercel builds and deploys on push. `.github/workflows/ci.yml` runs lint, typecheck, the unit suite, the build, the e2e suite and `npm audit` — Vercel runs none of those, so CI is what stops a broken commit reaching the deployment.

The site was previously a static export on GitHub Pages. It is no longer: `output: "export"` cannot emit response headers, and the Content-Security-Policy now ships as one (see `next.config.ts`). That is what makes `frame-ancestors` and HSTS possible; a `<meta>` tag ignores both.

## Routes

- `/` — Jordan 2026 homepage and event Journey.
- `/about/` — NASA Space Apps, MENA ORG, the founder and local leadership.
- `/event/` — the two-day experience, details, who can participate, what happens.
- `/locations/` — Amman and Aqaba.
- `/challenges/` — 2026 challenges; a shell until the official statements are released.
- `/2025/` — historical Amman archive, separate from 2026.
- `/gallery/` — event photography.
- `/faq/` — frequently asked questions.
- `/contact/` — MENA ORG contact details.
- `/register/` — the eight-step registration form.
- `/register/confirmation/` — post-submit confirmation, carrying the mandatory official-registration message.
- `/privacy/`, `/terms/` — placeholder pending legal review.

Routes beyond `/`, `/register/`, `/2025/` and `/privacy/` are being built out; see [docs/CONTENT_SPEC.md](docs/CONTENT_SPEC.md).

Routes are served from the domain root. There is no base path.

## Registration

`/register/` posts to the `nasa-backend` API at `{NEXT_PUBLIC_API_BASE_URL}/api/register`. The request is cookie-less and must never set `credentials: "include"` — the endpoint sends no `Access-Control-Allow-Credentials`, so credentials fail CORS.

`src/contracts/registration.v1.ts` is a **byte-identical mirror** of the file in `nasa-backend`. Do not edit one without the other; a test pins its SHA-256 so a one-sided edit fails loudly instead of surfacing in production as a rejected payload.

Form answers are never written to `localStorage`: they are personal data on a shared-device risk profile, and the client has not consented to storing them.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

E2E tests preview the production build on port 4173 using Microsoft Edge (`npx playwright install msedge` if absent). They check static routes, assets, registration links, accessibility and desktop/mobile motion; no registration records are created.

## Status

The site is being rebuilt against the client brief of 28 August 2026: 4 routes to 13, and a real registration form. [docs/CONTENT_SPEC.md](docs/CONTENT_SPEC.md) is the content source of truth and lists what is still blocked on client approval.

The previous registration implementation — `src/server/registration-route.ts`, `src/lib/db/`, `src/lib/registration-schema.ts` and `src/components/RegistrationForm.tsx` — was deleted on 29 August 2026. It was built against a superseded 11-field contract and now lives in the `nasa-backend` repository. Event dates are **13–14 November 2026**, confirmed by the local organizer on 28 August, superseding the 14–15 November shown on the official 2026 page.

Event facts live in `src/content/event.ts`. Read [DESIGN.md](DESIGN.md), [AGENTS.md](AGENTS.md) and [ASSET_SOURCES.md](ASSET_SOURCES.md) before contributing. Preserve official branding, reduced-motion support and the separation between local and official registration. No open-source license has been assigned; supplied photography and brand assets retain their owners' rights.
