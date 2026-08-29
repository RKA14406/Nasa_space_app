/**
 * Event facts.
 *
 * DATES — November 13–14, 2026. Confirmed by the local organizer (MENA ORG) on
 * 28 August 2026. The official 2026 page cited in ASSET_SOURCES.md, checked on
 * 27 August 2026, said November 14–15. The organizer's dates supersede it: this
 * is a deliberate override, not an error. Do not "correct" it back without a
 * newer confirmation from the organizer. See docs/CONTENT_SPEC.md §0.1.
 */

export const officialLinks = {
  global: "https://www.spaceappschallenge.org/",
  register: "https://www.spaceappschallenge.org/2026/",
  amman: "https://www.spaceappschallenge.org/2026/local-events/amman/",
  localEvents: "https://www.spaceappschallenge.org/2026/local-events/",
  about: "https://www.spaceappschallenge.org/about/",
  participantTerms: "https://www.spaceappschallenge.org/legal/",
  resources: "https://www.spaceappschallenge.org/resources/"
} as const;

export const event = {
  name: "NASA Space Apps Challenge Jordan 2026",
  theme: "The Next Frontier",
  dates: "November 13–14, 2026",
  datesShort: "13—14 NOV 2026",
  cities: ["Amman", "Aqaba"] as const,
  statement: "Two Cities. One Global Challenge."
} as const;

export const timeline = [
  { date: "AUG 26", title: "Registration opens", detail: "Global registration for the 2026 challenge opens.", featured: false },
  { date: "SEP 17", title: "Summaries + team formation", detail: "Challenge summaries arrive and participants can begin forming teams.", featured: false },
  { date: "OCT 28", title: "Challenge statements", detail: "Full challenge statements and supporting data are released.", featured: false },
  { date: "NOV 13—14", title: "Space Apps weekend", detail: "Jordan joins the two-day global hackathon in Amman and Aqaba.", featured: true },
  { date: "DEC", title: "Global review", detail: "Global nominees, finalists, and honorable mentions are announced.", featured: false },
  { date: "JAN 2027", title: "Global winners", detail: "The 2026 Global Winners are announced.", featured: false }
] as const;

export const leads = [
  {
    name: "Eng. Wessam Sweiss",
    role: "Amman Local Lead",
    city: "Amman",
    image: "/images/leads/wessam-sweiss.webp",
    imageAlt: "Eng. Wessam Sweiss speaking at an event against a star-filled backdrop",
    imagePosition: "50% 45%"
  },
  {
    name: "Kamal Dia",
    role: "Aqaba Local Lead",
    city: "Aqaba",
    image: "/images/leads/kamal-dia.webp",
    imageAlt: "Kamal Dia in a dark suit, standing with arms crossed",
    imagePosition: "50% 35%"
  }
] as const;

export const participantProfiles = [
  "Students",
  "Young professionals",
  "Developers",
  "Engineers",
  "Designers",
  "Creatives",
  "Researchers",
  "Scientists",
  "Entrepreneurs",
  "Innovators"
] as const;

export const participationSteps = [
  { number: "01", title: "Explore Jordan", detail: "Meet the Amman and Aqaba Local Leads and follow the 2026 journey." },
  // Step 02 links to this site's own form. It used to be the step that sent
  // people to the official platform, so the link target moved with the meaning.
  { number: "02", title: "Register locally", detail: "Complete the Amman or Aqaba registration form on this site.", href: "/register/", external: false },
  // Official NASA registration is a SEPARATE MANDATORY step, not a formality.
  // It moved out of 02 when local registration became the first action; it must
  // never be dropped from this list. See docs/CONTENT_SPEC.md §6.
  { number: "03", title: "Register officially", detail: "Create or confirm your account on the official NASA Space Apps platform. Local registration does not replace it.", href: officialLinks.register, external: true },
  { number: "04", title: "Build your team", detail: "Create or join a team and explore the released challenge statements." },
  { number: "05", title: "Create + submit", detail: "Participate on November 13–14 and submit through the official Space Apps system." }
] as const;

export const archive2025 = {
  title: "NASA Space Apps Challenge Amman 2025",
  winners: [
    { place: "01", team: "OxN3m3sis", image: "/images/2025/2025-first-place.webp" },
    { place: "02", team: "Antares", image: "/images/2025/2025-second-place.webp" },
    { place: "03", team: "XO Team", image: "/images/2025/2025-third-place.webp" }
  ]
} as const;
