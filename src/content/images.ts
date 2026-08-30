/**
 * IMAGE SLOTS — CONTENT_SPEC §5.
 *
 * The client's asset Drive is not accessible, so most slots have no file yet.
 * That blocks final visuals; it does not block layout. Every slot carries its
 * final dimensions, so a placeholder occupies exactly the space the photograph
 * will, and swapping one in is a file drop with no reflow.
 *
 * No stock imagery and no generated images — no generated people, no invented
 * venues, no fabricated event photography. See ASSET_SOURCES.md and DESIGN.md.
 *
 * Every slot now has a photograph. A slot with no suitable image is REMOVED
 * rather than left as a placeholder: an empty box on a live page is worse than
 * a section that simply is not there.
 *
 * The homepage hero band was removed for exactly that reason. The only artwork
 * available for it carries the event name, dates and cities as baked-in type,
 * and the <h1> directly above already renders all three as live text -- so it
 * printed everything twice. Restore the band only with an image that has no
 * type of its own.
 *
 * Photographs are used UNCROPPED. Each slot's width/height is the real size of
 * the file it points at, not a target the image is squeezed into, so aspect
 * ratios vary between slots and the layout follows the photograph rather than
 * the other way round.
 */

export interface ImageSlot {
  id: string;
  route: string;
  purpose: string;
  width: number;
  height: number;
  /** Path under public/, or null while awaiting the asset Drive. */
  src: string | null;
  /** Describes the photograph. Written when the photograph arrives, not before. */
  alt: string | null;
  /** Mobile crop, where the desktop ratio does not survive the narrow viewport. */
  mobile?: { width: number; height: number };
  notes?: string;
}

export const imageSlots = [
  {
    id: "logo-spaceapps-amman",
    route: "/locations/",
    purpose: "Official Space Apps locale mark, Amman",
    width: 900,
    height: 959,
    src: "/images/brand/space-apps-amman.webp",
    alt: "NASA Space Apps Challenge Amman",
    notes: "Organizer-supplied official locale mark. Unaltered apart from trimming transparent margin and resizing. Never recoloured or redrawn."
  },
  {
    id: "logo-spaceapps-aqaba",
    route: "/locations/",
    purpose: "Official Space Apps locale mark, Aqaba",
    width: 900,
    height: 917,
    src: "/images/brand/space-apps-aqaba.webp",
    alt: "NASA Space Apps Challenge Aqaba",
    notes: "Organizer-supplied official locale mark. Unaltered apart from trimming and resizing."
  },
  {
    id: "logo-mena",
    route: "/",
    purpose: "MENA ORG mark, organizer lockup",
    width: 900,
    height: 1323,
    src: "/images/brand/mena-mark.webp",
    alt: "MENA ORG",
    notes: "Used only in organizer context, always beside wording naming MENA ORG as the local organizer -- never where it could read as a NASA mark."
  },
  { id: "home-about-teaser", route: "/", purpose: "Section band behind the About teaser", width: 2400, height: 1350, src: "/images/event/about-teaser.webp", alt: "Participants working together at laptops in front of a colourful mural" },
  {
    id: "home-2025-teaser",
    route: "/",
    purpose: "2025 experience teaser",
    width: 1600,
    height: 1067,
    src: "/images/event/2025-teaser.webp",
    alt: "A large group of participants and organizers gathered on stage",
    notes: "2025 material — archival treatment, distinct from 2026."
  },
  {
    id: "about-founder",
    route: "/about/",
    purpose: "Salam Abualhayjaa portrait",
    width: 1200,
    height: 1600,
    src: "/images/organizer/salam-abualhayjaa.webp",
    alt: "Eng. Salam Abualhayjaa, Founder and CEO of MENA ORG",
    notes: "Organizer context only, per DESIGN.md. Brief asks for the background removed."
  },
  {
    id: "about-mena-logo",
    route: "/about/",
    purpose: "Official MENA mark",
    width: 512,
    height: 768,
    src: "/images/organizer/mena-logo-official.png",
    alt: "MENA ORG logo",
    notes: "Official mark, unaltered. Never recoloured or redrawn."
  },
  {
    id: "about-lead-amman",
    route: "/about/",
    purpose: "Wessam Sweiss portrait",
    width: 1200,
    height: 1500,
    src: "/images/leads/wessam-sweiss.webp",
    alt: "Eng. Wessam Sweiss, Amman Local Lead",
    notes: "Re-cropped 30 Aug 2026 from the organizer folder original. Both leads share one 4:5 frame at a matched head-and-shoulders scale with eye lines level -- previously they were declared 1000x1250 while the files were 1500x1800 and 1500x1875, so the boxes and the images disagreed and one rendered taller. The tonal treatment that unifies their very different backgrounds is CSS, not baked in: the photographs stay documentary."
  },
  {
    id: "about-lead-aqaba",
    route: "/about/",
    purpose: "Kamal Dia portrait",
    width: 1200,
    height: 1500,
    src: "/images/leads/kamal-dia.webp",
    alt: "Kamal Dia, Aqaba Local Lead",
    notes: "Re-cropped 30 Aug 2026 from the organizer folder original. Both leads share one 4:5 frame at a matched head-and-shoulders scale with eye lines level -- previously they were declared 1000x1250 while the files were 1500x1800 and 1500x1875, so the boxes and the images disagreed and one rendered taller. The tonal treatment that unifies their very different backgrounds is CSS, not baked in: the photographs stay documentary."
  },
  { id: "event-band-participants", route: "/event/", purpose: "Full-width band, who can participate", width: 2000, height: 1125, src: "/images/event/participants-band.webp", alt: "Two young participants working together at a laptop" },
  { id: "event-band-hackathon", route: "/event/", purpose: "Full-width band, the six steps", width: 2000, height: 1125, src: "/images/event/hackathon-band.webp", alt: "A participant leaning over a laptop showing code, watched by two others" },
  {
    id: "location-card-amman",
    route: "/locations/",
    purpose: "Amman card image",
    width: 1200,
    height: 800,
    src: "/images/event/location-amman.webp",
    alt: "A winning team receiving their award on stage",
    notes: "Must be a real event or venue photograph. No invented city photography."
  },
  {
    id: "location-card-aqaba",
    route: "/locations/",
    purpose: "Aqaba card image",
    width: 1200,
    height: 800,
    src: "/images/event/location-aqaba.webp",
    alt: "Participants seated together in the audience area",
    notes: "Must be a real event or venue photograph. No invented city photography."
  },
  { id: "challenges-shell", route: "/challenges/", purpose: "Quiet background for the coming-soon shell", width: 2000, height: 1333, src: "/images/event/challenges-shell.webp", alt: "Participants seated together in the venue under coloured lighting" },
  { id: "faq-band", route: "/faq/", purpose: "Single supporting image", width: 1800, height: 1200, src: "/images/event/faq-band.webp", alt: "A participant trying a virtual reality headset beside a teammate" },
  { id: "contact-band", route: "/contact/", purpose: "Single supporting image", width: 1800, height: 1200, src: "/images/event/contact-band.webp", alt: "A participant trying a virtual reality headset" }
] as const satisfies readonly ImageSlot[];

export type ImageSlotId = (typeof imageSlots)[number]["id"];

const byId = new Map(imageSlots.map((slot) => [slot.id, slot as ImageSlot]));

export function getImageSlot(id: ImageSlotId): ImageSlot {
  const slot = byId.get(id);
  if (!slot) throw new Error(`Unknown image slot: ${id}`);
  return slot;
}

/** Slots still waiting on the organizer's asset Drive. */
export const awaitingAssets = imageSlots.filter((slot) => slot.src === null);

/**
 * `/register` has no image slot on purpose: DESIGN.md forbids parallax or
 * imagery behind form text. Asserted in tests so nobody adds one absent-mindedly.
 */
export const routesWithoutImages = ["/register/", "/register/confirmation/", "/privacy/", "/terms/"] as const;
