# Asset provenance

| Production assets | Source and use |
| --- | --- |
| `public/images/brand/space-apps-color-{white,black}.svg` | Unmodified SVGs from the [official Space Apps brand package](https://www.spaceappschallenge.org/brand/). NASA Space Apps remains the primary event brand. |
| `public/images/organizer/mena-logo-official.png` | Official MENA `Mena-logo-web.png`, copied unaltered from the organizer's existing website assets. Transparent 512×768 source, used in the organizer section and footer. |
| `public/images/leads/wessam-sweiss.webp` | Organizer-supplied Wessam Sweiss portrait, optimized for the Amman Local Lead composition. |
| `public/images/leads/kamal-dia.webp` | Organizer-supplied Kamal Dia portrait, optimized for the Aqaba Local Lead composition. |
| `public/images/organizer/salam-abualhayjaa.webp` | Organizer-supplied Salam Abualhayjaa portrait, used only in local-organizer context. |
| `public/images/hero/space-apps-jordan-2026.webp` | Organizer-supplied official key visual for 2026, received 29 Aug 2026. Source PNG 5125×2888 (18.1 MB), shipped as 2560×1440 WebP (234 KB) via `scripts/optimize-assets.mjs`. A composite illustration, not documentary photography: it merges an astronaut, Earth, Amman's citadel columns and a waterfront into a scene that is not a real place. That is acceptable because it is the client's own promotional artwork and is presented as such — it must not be used anywhere that implies a real venue or a real photograph of the event. |
| `public/images/2025/*.webp` | Organizer-supplied 2025 event photographs, restricted to the historical `/2025` archive. |

## Photographs from the partnership deck — a provenance split

`_Partnership Proposal - NASA Space Apps Challenge 2026.pdf` (organizer-supplied, 29 Aug 2026) embeds 13 unique photographs. **Four are usable and seven are not, and the difference is not visible in the images themselves** — which is exactly why it is written down here rather than left to whoever opens the file next.

**Usable — page 7 of the deck is headed "NASA Space Apps Challenge 2025", so everything on it is attributable to the 2025 edition:**

| File | Deck source |
| --- | --- |
| `public/images/2025/2025-vr-demo.webp` | `img-007-085` |
| `public/images/2025/2025-participants.webp` | `img-007-082` |
| `public/images/2025/2025-audience.webp` | `img-007-095` |
| `public/images/2025/2025-portrait-moment.webp` | `img-007-091` |

The VR photograph also appears on page 2 at lower quality; the page 7 copy is the one used, and its presence there is what settles its provenance.

**NOT usable as Space Apps photography.** The deck's other photographs sit under the headings "ABOUT NASA SPACE APPS", "MENA ORG" and "OUR ROLE" — pages about the organization, not about the event. They include a MENA ORG team photograph beneath the MENA sign and a group shot in front of a sponsor board (Arab Bank, Zain, ZINC, Ministry of Digital Economy). **Nothing in the deck states these are NASA Space Apps events, and MENA ORG runs others.** Using them here would present another organization's event as this one. They have deliberately not been extracted into `public/`.

If the organizer confirms any of them *is* Space Apps, they become usable — the blocker is the missing attribution, not the photographs.

**Resolution ceiling.** These are PDF-embedded and therefore already recompressed, capping at 1800×1200. That is enough for gallery items (1600×1200) and the `/2025` archive. It is **not** enough for the full-width bands (`home-about-teaser` 2400×900, `event-band-*` 2000×900, `2025-stats-band` 2400×800), which stay placeholders until the originals arrive from the asset Drive.

**Where 2025 photographs may appear.** `DESIGN.md` restricts 2025 imagery to `/2025`. The client brief §13 lists "NASA Space Apps 2025" as a Gallery subject, and the brief is newer, so the Gallery may carry them — but each one renders with a visible year label. The 2026 event has not happened, and an unlabelled photograph on a 2026 site reads as a picture of it.


No people or event photography are AI-generated. The website does not use invented city or venue photography. The official MENA logo is not a recreated mark or screenshot.

Optimized images are committed. Optional regeneration uses `scripts/optimize-assets.mjs` and privately held originals in the ignored `.research/originals/` directory; originals are not required to install or build the site. Typography is provided by the Fira Sans and Overpass packages, with their respective licenses.

## Content references

Event facts are maintained in `src/content/event.ts`. Official references checked on August 27, 2026:

- [2026 Space Apps Challenge](https://www.spaceappschallenge.org/2026/): theme and official registration. **Not the source of the event dates.** This page showed November 14–15 on 27 August 2026; the local organizer (MENA ORG) confirmed **November 13–14** on 28 August 2026, and the organizer's dates are what the site uses. See `docs/CONTENT_SPEC.md` §0.1.
- [Participant FAQs](https://www.spaceappschallenge.org/resources/participant-faqs/): milestones, team formation and participation requirements.
- [Brand guidance](https://www.spaceappschallenge.org/brand/) and [Local Lead terms](https://www.spaceappschallenge.org/local-lead-terms-and-conditions/): branding and local-organizer boundaries.
- [Participant terms](https://www.spaceappschallenge.org/legal/): official participation requirements.

MENA supplied local-organizer information, Local Lead identities, contact details and archive material. Do not represent local registration as official NASA registration or use 2025 material to describe the 2026 event.
