# NASA Space Apps Challenge Jordan 2026 — Design System

This file is the visual source of truth for the project. Official NASA Space Apps brand guidance overrides every local preference.

## Atmosphere

Scientific, exploratory, energetic, premium, official, international, and youth-facing. The experience should feel like a field guide to a global mission: precise enough to trust, cinematic enough to remember, and clear enough to register without hesitation.

The visual rhythm is built from deep space, orbital geometry, full-scale photography, disciplined typography, and sharp editorial transitions. It is not cyberpunk, a game interface, a corporate NASA site, or a generic hackathon template.

## Color system

```css
--blue-yonder: #2e96f5;
--neon-blue: #0960e1;
--electric-blue: #0042a6;
--deep-blue: #07173f;
--rocket-red: #e43700;
--martian-red: #8e1100;
--neon-yellow: #eafe07;
--white: #ffffff;
```

- Deep Blue is the dominant atmosphere and default dark surface.
- Electric Blue is the active field and may grade gently from top-left into Deep Blue at about 45 degrees.
- Blue Yonder and Neon Blue identify links, focus, and scientific detail.
- Neon Yellow is a scarce signal: primary actions, orbit nodes, and a small number of labels. Never use it as a large background.
- Rocket Red is reserved for the official logo and rare warnings. Avoid red page surfaces.
- White creates editorial breathing room and trustworthy form surfaces.
- Body text must meet at least 4.5:1 contrast.

## Typography

- Display/headings: Fira Sans, weights 700 and 900.
- Body/interface: Overpass, weights 400, 600, and 700; italic only when semantically useful.
- No novelty sci-fi typefaces.
- Hero display scales with `clamp()` and caps before wrapping becomes theatrical rather than readable.
- Uppercase labels use modest tracking; body copy never uses wide tracking.
- **Display tracking comes from `--tracking-display`** and is never hardcoded per heading. It is -0.012em below 768px, -0.02em to 1100px, and -0.025em above — looser on small screens, because the same em value is optically tighter there.
  *Amended 30 August 2026:* this file previously said nothing about display tracking, and eight headings had each picked their own value between -0.04em and -0.07em. At hero sizes that read as touching letters. A new display heading uses the token.
- Keep line lengths between 48 and 72 characters for reading copy.

## Layout

- Maximum content width: 1440px; reading width: 760px.
- Outer gutters: 24px mobile, 48px tablet, 72px desktop.
- Section spacing: 88px mobile, 144–184px desktop.
- Use a 12-column desktop grid and a 4-column mobile grid.
- Prefer asymmetric placement, split fields, oversized type, and one strong image over repeated card grids.
- Borders are straight or minimally rounded. Default radius is 0; form controls may use 4px.

## Components

- Buttons are rectangular, high-contrast, minimum 44px tall, with an arrow/trajectory response. Primary is Neon Yellow on Deep Blue; secondary is transparent with a visible border.
- Navigation is compact and legible. The mobile menu is a real button with expanded state and a full-width panel.
- Labels use Fira Sans Bold or Overpass Bold and a short rule/node; avoid pill-shaped chips.
- Editorial panels use borders, spacing, or color fields—not shadows and floating rounded containers.
- Form controls use white surfaces, Deep Blue text, visible labels, persistent help text, and explicit error text.
- Focus rings use Neon Yellow on dark and Electric Blue on light.
- Photos remain recognizable and documentary. Use strong `object-position` crops, thin coordinate lines, and restrained masks.

## Motion

- Standard reveal: 480–720ms, cubic-bezier(0.16, 1, 0.3, 1).
- Micro-interactions: 160–240ms.
- Animate only transform, opacity, and SVG stroke properties.
- Hero copy resolves in under one second. The Journey is a scroll-scrubbed flight path with six accessible waypoints, not a static curve underneath labels. Images use restrained entrance/translation.
- No bounce, cursor trails, scroll hijacking, constant floating, or per-letter spectacle.
- `prefers-reduced-motion: reduce` disables canvas movement, reveals content immediately, removes smooth scrolling, and cancels decorative transitions.

## Starfield

- Canvas over Deep Blue with 48–155 particles depending on viewport and pointer capability.
- Palette: mostly white, some Blue Yonder, rare Neon Blue, at most two Neon Yellow points.
- Adapt the read-only MENA `src/components/Starfield.tsx`: eased pointer, proximity displacement/brightness, and distance-based node links. Add sparse idle links; connections are Blue Yonder, never a yellow web.
- Use a spatial grid, bounded neighbour links, delta-time drift, and fine-pointer influence. Mobile uses fewer nodes, shorter connection distance, and no hover simulation.
- DPR capped at 2 (1.5 on mobile). Resize through `ResizeObserver`; stop when offscreen, hidden, or paused; clean all observers/listeners.
- Reduced motion renders a static frame.
- Stars never form a dense galaxy or compete with copy.

## Orbit motif

- A blue orbital track with a thin Neon Yellow explored segment and one small travelling signal. Milestone labels live beside the diagram, never underneath its stroke.
- Use strongly in the hero and journey, then only as a quiet section detail.
- Desktop pairs a sticky orbital diagram with readable milestone chapters. Mobile has its own vertical flight path beside the chapters and a compact six-waypoint navigator; never shrink the desktop orbit. No scroll hijacking or horizontal scrolling.
- Labels stay horizontal and readable. Never place copy directly on the line.

## Photography

- Wessam Sweiss and Kamal Dia are the primary 2026 Local Lead portraits. Salam Abualhayjaa appears only in organizer context.
- Portraits are large, documentary, and never placed in tiny team cards.
- 2025 imagery is restricted to `/2025` and receives an archival treatment distinct from 2026.
- Do not generate people, fake venues, or fake event photography. Do not alter NASA marks.

## Responsive behavior

- 1440/1280: full editorial compositions and sweeping trajectory.
- 1024/768: reduce display scale, keep two-column structures where content remains comfortable.
- 430/390/360: redesign into clear vertical chapters; use the mobile timeline; stack portraits with intentional overlap removed; keep form actions full width.
- No horizontal overflow. Minimum touch target is 44×44px.

## Accessibility

- WCAG 2.2 AA is the baseline.
- Provide skip link, semantic landmarks, ordered headings, visible focus, descriptive alt text, and no hover-only information.
- Errors must be associated with controls and summarized after submit.
- Announce registration status with an `aria-live` region.
- Under-18 instructions must appear immediately when selected.

## Anti-patterns

- No identical card grids, glassmorphism, purple SaaS gradients, floating widgets, neon glows on everything, gradient text, generic blobs, excessive pills, huge random text, 3D planets, or fake dashboards.
- No page-long centered hero pattern repeated section after section.
- No NASA meatball, worm, mission patches, or Space Agency Partner logos without explicit authorization.
- No wording that presents MENA, Salam, Wessam, or Kamal as NASA employees or representatives.

## Visual + interaction overhaul / August 27, 2026

The signature is an exploratory flight path: connected constellation → short hero entrance → a scroll-traced orbital journey → two Jordan locations → documentary people. Keep the official palette and fonts; vary section rhythm, not the brand.

- **Motion budget:** GSAP is the sole added runtime, justified by the shared hero sequence, scroll-scrubbed SVG path/marker, breakpoint cleanup and limited portrait parallax. Load it only in interactive scenes. CSS handles 160–220ms button/nav feedback; WAAPI handles small one-time reveals. No Three.js, Lenis, custom cursor or new animation library.
- **Control:** a visible header control pauses ambient/scroll motion site-wide. The OS reduced-motion preference also produces static graphics and complete content. Color/focus feedback remains. Never hide server-rendered content while waiting for JS.
- **Hero:** preserve THE NEXT / FRONTIER. Use an asymmetric title/intro, sparse node links, thin trajectories, tiny pointer depth (≤12px), and immediate usable CTAs.
- **Journey:** five joined cubic orbital segments, six real dated waypoints, one scroll-linked signal. Links jump to and focus the corresponding chapter; hover/focus coordinates the node, adjacent path segments and chapter text. Mobile route geometry is measured from the actual chapter positions and refreshed on resize. Filled, ringed and dashed markers distinguish explored/current/ahead states. These reflect reading progress, not real-world event completion.
- **Jordan:** one shared light field continues into Local Leads; offset Amman/Aqaba typography is connected by a faint geographic trajectory. City hover/focus traces the connection; local links lead directly to the corresponding portrait. No invented city photographs.
- **Local Leads:** ~~unequal portrait sizes and offset city labels~~ **superseded 30 August 2026 — see "Local Lead portrait parity" below.** Real documentary crops, restrained image movement, useful city-registration links. No employee-card borders or arbitrary numbered photo badges.
- **Organizer:** large unaltered Salam photography in the foreground. All orbital decoration stays behind the entire photo layer, not just behind her face. Organizer label and official MENA mark sit near concise copy. The clean 512×768 official transparent mark from the read-only MENA project replaces the 128×192 preview in visible UI; no recoloring or redrawing.
- **Archive and form:** quieter archive motion and reduced yellow, stable registration fields, no parallax behind form text. Preserve all backend and validation behavior.

Visual acceptance: inspect 1440×900, 1920×1080, 390×844, 430×932, and 768×1024; verify motion, keyboard/tap states, paused and reduced motion. Judge the rendered composition and interactions, not only screenshots or passing tests.

## GitHub Pages edition / August 28, 2026

The public delivery is now frontend-only. Preserve the complete visual and motion system. Replace local form collection with an editorial registration handoff to the official Space Apps platform, with clear Amman/Aqaba links and guardian guidance. Do not present an inactive form or simulated submission success. Homepage CTAs and privacy copy must describe the static experience accurately. The prior form/storage implementation remains inactive source, not a deployed requirement.

## Registration form edition / August 29, 2026

The client brief of 28 August supersedes the "GitHub Pages edition" note above on one point only: the registration handoff becomes a real multi-step form on `/register`, posting to the separately deployed backend. Everything else in that note stands, and the whole visual and motion system above is preserved unchanged.

- **Scope:** the site grows from 4 routes to 13. `docs/CONTENT_SPEC.md` is the content source of truth; this file remains the visual one.
- **Location first:** `/register` opens with an explicit Amman/Aqaba **card selector**, not a dropdown, before the form begins. The choice is carried into the submitted data.
- **Form surfaces:** white surfaces, Deep Blue text, visible labels, persistent help text, explicit error text, 4px radius — as already specified under Components. No parallax or imagery behind form text. A visible step/progress indicator; submit disabled while in flight.
- **Every failure gets its own words.** A generic "something went wrong" is a defect. Errors are associated with their controls, summarized after submit, and announced through the `aria-live` region.
- **Placeholders are a visual component**, not a comment: unapproved content renders in a treatment that cannot be mistaken for confirmed information. The `/event/#challenges` section is a deliberate "coming soon" shell and must not read as broken.
- **Images run across every section**, not only the Gallery, per the brief. Until the organizer's asset Drive is accessible, every slot uses a placeholder at its final dimensions so layout is real. No stock imagery and no generated images — the Photography rules above are unchanged.

## Hero hierarchy / August 30, 2026

The hero `h1` is one continuous title in two parts: **"NASA Space Apps Challenge" is the headline and the largest element**, with "Amman & Aqaba 2026" beneath it at 0.6em in Neon Yellow. Both stay inside the `h1` — the cities are a `<strong>`, not a demoted `h2`, because semantically it is a single title.

This reverses the earlier arrangement, where the yellow cities line was the largest element and dominated the competition name. Client instruction.

The base size dropped from `clamp(5rem, 11.2vw, 10.4rem)` to `clamp(2.6rem, 6.2vw, 5.6rem)`: the promoted line is 24 characters where the old one was 18, so the same size would have wrapped into three lines at every breakpoint. An e2e test asserts the name stays at least 1.3× the subtitle at 390, 768 and 1440.

## Local Lead portrait parity / August 30, 2026

**Client override of the "unequal portrait sizes" rule above.** Reviewed on the live site, the two leads read as unrelated images: different frame sizes, and backgrounds from different worlds — a dark green stage and a light grey studio.

Both portraits now share **one 4:5 frame** in both the homepage Local Leads section and the `/about` Local Leadership section, at a matched head-and-shoulders scale with eye lines roughly level. The crops are baked into the files and recorded in `scripts/optimize-assets.mjs`, re-derived from the organizer's folder originals rather than re-cropped from the smaller webp versions.

**The tonal treatment is CSS, not baked in:** a `saturate(0.78) contrast(1.04)` pass plus a deep-blue gradient scrim in multiply, applied **identically** to both. It stops short of a duotone so skin stays natural, which is what line 60 asks for — *"photos remain recognizable and documentary… restrained masks."*

**Neither subject is cut out and neither background is replaced.** These are photographs of real people: an even tonal pass is a design decision, a fabricated background is misrepresentation.

**A residual difference remains and cannot be fixed here.** One scene is dark and one is bright; matching frames and treatment brings them into the same visual world but cannot equalise the light. Closing that gap needs a portrait of Wessam shot against a comparable background, not more processing.
