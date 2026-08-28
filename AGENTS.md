# Agent instructions

Before editing UI, read `DESIGN.md` and treat it as the visual source of truth.

## Scope

- This repository is the standalone NASA Space Apps Challenge Jordan 2026 website.
- Do not modify `C:\MENA ORG\mena website`; it is read-only reference material.
- Keep 2026 content on `/` and `/register`; keep 2025 content only on `/2025`.
- Never invent venues, schedules, sponsors, prizes, mentors, judges, biographies, or challenge statements.
- Never imply that MENA or a Local Lead is NASA, or that local registration replaces official NASA registration.

## Engineering

- Use server components by default. Add `"use client"` only for interaction.
- Keep event facts in `src/content/event.ts`.
- Validate registration on both client and server with the shared Zod schema.
- Preserve the storage abstraction: PostgreSQL when configured, SQLite for local development.
- Do not add another animation library without a documented need.
- Every motion feature must respect `prefers-reduced-motion`.
- Keep secrets server-only and never copy environment files from another project.

## Definition of done

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, and the relevant Playwright checks. Inspect desktop and mobile renders, the registration states, reduced motion, console output, and direct route navigation.


<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
