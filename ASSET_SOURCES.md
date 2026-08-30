# Asset provenance

| Production assets | Source and use |
| --- | --- |
| `public/images/brand/space-apps-color-{white,black}.svg` | Unmodified SVGs from the [official Space Apps brand package](https://www.spaceappschallenge.org/brand/). NASA Space Apps remains the primary event brand. |
| `public/images/brand/space-apps-{amman,aqaba}.webp` | Official local event marks, organizer-supplied (6250×6250 transparent PNG, trimmed of empty margin and bounded to 900px). Unaltered — never recoloured or redrawn. Used on the matching `/locations` card, in the hero, and in the navbar beside the global mark. **Always subordinate to it:** NASA Space Apps remains the primary event brand, and each locale mark contains its own SPACE APPS wordmark, so equal weighting prints that wordmark three times in one lockup. |
| `public/images/organizer/mena-logo-official.png` | Official MENA `Mena-logo-web.png`, copied unaltered from the organizer's existing website assets. Transparent 512×768 source, used in the organizer section and footer. |
| `public/images/leads/wessam-sweiss.webp` | Organizer-supplied Wessam Sweiss portrait, optimized for the Amman Local Lead composition. |
| `public/images/leads/kamal-dia.webp` | Organizer-supplied Kamal Dia portrait, optimized for the Aqaba Local Lead composition. |
| `public/images/organizer/salam-abualhayjaa.webp` | Organizer-supplied Salam Abualhayjaa portrait, used only in local-organizer context. |
| `public/images/2025/*.webp` | Organizer-supplied 2025 event photographs, restricted to the historical `/2025` archive. |

## Organizer photo folder — "NASA SPACE APP (WBSITE)", supplied 30 Aug 2026

Full-resolution originals: 6000×4000 and 5184×2916, straight from the camera rather than extracted from a document. These fill the ten band and card slots that PDF-embedded copies were too soft for, and replace the four gallery photographs taken from the deck.

Attribution is visible in the frames themselves: `IMG_1031` shows the venue screen reading "…PS CHALLENGE 2025 — AMMAN", and `IMG_2032`/`IMG_2033` show prize cheques carrying the NASA Space Apps mark and "Winner Amman". They are the 2025 Amman edition.

| Slot | Output | Source |
| --- | --- | --- |
| `home-about-teaser` | `event/about-teaser.webp` | `IMG_1426 (1).jpg` |
| `home-2025-teaser` | `event/2025-teaser.webp` | `IMG_1630.jpg` |
| `event-band-participants` | `event/participants-band.webp` | `IMG_1466.jpg` |
| `event-band-hackathon` | `event/hackathon-band.webp` | `IMG_1910.jpg` |
| `location-card-amman` | `event/location-amman.webp` | `IMG_1560.jpg` |
| `location-card-aqaba` | `event/location-aqaba.webp` | `IMG_1450.jpg` |
| `challenges-shell` | `event/challenges-shell.webp` | `IMG_1460.jpg` |
| `2025-stats-band` | `event/stats-band.webp` | `IMG_1614.jpg` |
| `faq-band` | `event/faq-band.webp` | `IMG_1401.jpg` |
| `contact-band` | `event/contact-band.webp` | `IMG_1397.jpg` |
| `gallery` ×10 | `gallery/*.webp` | see `src/content/pages.ts` |

**Photographs are used UNCROPPED.** Each is resized to the slot width and keeps its own aspect ratio; every slot's declared width/height is the real size of the file it points at, not a box the image is forced into. Consequences worth knowing before editing:

- Bands are taller than the original 16:9 design intended — a 3:2 photograph at 2400px wide is 1600px tall.
- Four slots changed source rather than being cropped: `event-band-participants`, `location-card-amman`, `challenges-shell` and `faq-band` originally pointed at PORTRAIT photographs, which uncropped would have produced 2000×3000 full-width bands. They now use landscape photographs of the same event. Choosing a landscape photo for a landscape slot is selection; squeezing a portrait one into it would have been cropping.
- The Gallery is a masonry column layout for the same reason: forcing mixed orientations into a common box is cropping by another name.

**Two things a later reader needs to know.**

Every photograph in the folder is from the **2025 Amman** edition. They now appear on 2026 pages (`/event`, `/faq`, `/contact`, `/locations`), which goes beyond DESIGN.md's "2025 imagery is restricted to `/2025`". That was a deliberate instruction, taken on visual fit. Gallery items still carry a visible year label; the bands do not.

**RESOLVED 30 August 2026 — the location cards no longer carry photographs.** The client replaced them with a typographic treatment, which removes the problem below rather than papering over it. The fact still matters: **no Aqaba photography exists in anything supplied**, so if imagery ever returns to those cards, the same trap is waiting.

*The problem, as it stood:* **`location-card-aqaba` was not an Aqaba photograph.** No Aqaba imagery exists in the folder — the card is filled with an audience shot from Amman so the two location cards match visually. The alt text describes only what is in the frame and makes no location claim, but the card is headed AQABA. Replace it as soon as real Aqaba photography exists.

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


## `public/og-image.jpg` — the social share card

The organizer's official key visual, cropped from 5125×2888 to the 1.91:1 share ratio (1200×630, 151 KB). The height came off the empty sky rather than the horizon or the type block, so the logos, the wordmark, the astronaut and the flag all survive.

**This is the one place the artwork's baked-in type is an asset.** A share card is an image: the event name, dates, cities and logos have to be pixels there. On a page they compete with the heading beside them, which is why the homepage hero band was removed.

It is a composite illustration, not documentary photography — it merges an astronaut, Earth, Amman's citadel columns and a waterfront into a place that does not exist. Acceptable as the client's own promotional artwork; it must not be reused anywhere implying a real venue or a real photograph of the event.

No people or event photography are AI-generated. The website does not use invented city or venue photography. The official MENA logo is not a recreated mark or screenshot.

Optimized images are committed. Optional regeneration uses `scripts/optimize-assets.mjs` and privately held originals in the ignored `.research/originals/` directory; originals are not required to install or build the site. Typography is provided by the Fira Sans and Overpass packages, with their respective licenses.

## Content references

Event facts are maintained in `src/content/event.ts`. Official references checked on August 27, 2026:

- [2026 Space Apps Challenge](https://www.spaceappschallenge.org/2026/): theme and official registration. **Not the source of the event dates.** This page showed November 14–15 on 27 August 2026; the local organizer (MENA ORG) confirmed **November 13–14** on 28 August 2026, and the organizer's dates are what the site uses. See `docs/CONTENT_SPEC.md` §0.1.
- [Participant FAQs](https://www.spaceappschallenge.org/resources/participant-faqs/): milestones, team formation and participation requirements.
- [Brand guidance](https://www.spaceappschallenge.org/brand/) and [Local Lead terms](https://www.spaceappschallenge.org/local-lead-terms-and-conditions/): branding and local-organizer boundaries.
- [Participant terms](https://www.spaceappschallenge.org/legal/): official participation requirements.

MENA supplied local-organizer information, Local Lead identities, contact details and archive material. Do not represent local registration as official NASA registration or use 2025 material to describe the 2026 event.
