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

No people or event photography are AI-generated. The website does not use invented city or venue photography. The official MENA logo is not a recreated mark or screenshot.

Optimized images are committed. Optional regeneration uses `scripts/optimize-assets.mjs` and privately held originals in the ignored `.research/originals/` directory; originals are not required to install or build the site. Typography is provided by the Fira Sans and Overpass packages, with their respective licenses.

## Content references

Event facts are maintained in `src/content/event.ts`. Official references checked on August 27, 2026:

- [2026 Space Apps Challenge](https://www.spaceappschallenge.org/2026/): theme and official registration. **Not the source of the event dates.** This page showed November 14–15 on 27 August 2026; the local organizer (MENA ORG) confirmed **November 13–14** on 28 August 2026, and the organizer's dates are what the site uses. See `docs/CONTENT_SPEC.md` §0.1.
- [Participant FAQs](https://www.spaceappschallenge.org/resources/participant-faqs/): milestones, team formation and participation requirements.
- [Brand guidance](https://www.spaceappschallenge.org/brand/) and [Local Lead terms](https://www.spaceappschallenge.org/local-lead-terms-and-conditions/): branding and local-organizer boundaries.
- [Participant terms](https://www.spaceappschallenge.org/legal/): official participation requirements.

MENA supplied local-organizer information, Local Lead identities, contact details and archive material. Do not represent local registration as official NASA registration or use 2025 material to describe the 2026 event.
