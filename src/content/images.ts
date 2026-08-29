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
 * `src: null` means "awaiting the Drive". Set it, write real `alt`, done.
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
    id: "home-hero",
    route: "/",
    purpose: "Hero image or video",
    width: 2560,
    height: 1440,
    mobile: { width: 1080, height: 1350 },
    src: null,
    alt: null,
    notes: "The single strongest asset on the site. The organizer's key visual was tried here and removed; it needs a hero image or video that works without its own baked-in type."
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
    width: 1000,
    height: 1250,
    src: "/images/leads/wessam-sweiss.webp",
    alt: "Eng. Wessam Sweiss speaking at an event against a star-filled backdrop",
    notes: "Brief asks for the background removed."
  },
  {
    id: "about-lead-aqaba",
    route: "/about/",
    purpose: "Kamal Dia portrait",
    width: 1000,
    height: 1250,
    src: "/images/leads/kamal-dia.webp",
    alt: "Kamal Dia in a dark suit, standing with arms crossed",
    notes: "Brief asks for the background removed."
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
  { id: "2025-stats-band", route: "/2025/", purpose: "Band behind the four stats", width: 2400, height: 1600, src: "/images/event/stats-band.webp", alt: "A crowd of participants gathered in the venue" },
  {
    id: "gallery-item",
    route: "/gallery/",
    purpose: "Grid item, repeated",
    width: 1600,
    height: 1067,
    src: null,
    alt: null,
    notes: "Photographs are used UNCROPPED, so the grid mixes landscape and portrait. Dimensions here are the landscape case; portraits are taller."
  },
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
