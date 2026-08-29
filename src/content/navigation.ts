/**
 * Navigation and footer — client brief §21 and §18. See CONTENT_SPEC §1.c/§1.d.
 *
 * Two things here are deliberate and easy to "tidy" wrongly:
 *  - REGISTER NOW is NOT in `nav`. The client asked for a clear, fixed button,
 *    visually distinct from the nav links, so it is a separate export and stays
 *    visible at every breakpoint including inside the mobile menu.
 *  - `footerLinks` is in the client's own order and is NOT the same list as the
 *    nav: it adds Registration and 2025 Experience. Do not deduplicate them.
 */

export const nav = [
  { label: "HOME", href: "/" },
  { label: "ABOUT", href: "/about/" },
  { label: "THE EVENT", href: "/event/" },
  { label: "LOCATIONS", href: "/locations/" },
  { label: "CHALLENGES", href: "/challenges/" },
  { label: "2025", href: "/2025/" },
  { label: "GALLERY", href: "/gallery/" },
  { label: "FAQ", href: "/faq/" },
  { label: "CONTACT", href: "/contact/" }
] as const;

export const registerAction = { label: "REGISTER NOW", href: "/register/" } as const;

export const footer = {
  title: ["NASA Space Apps Challenge", "Amman & Aqaba 2026"],
  organizer: "Organized by MENA ORG",
  links: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about/" },
    { label: "The Event", href: "/event/" },
    { label: "Locations", href: "/locations/" },
    { label: "Challenges", href: "/challenges/" },
    { label: "Registration", href: "/register/" },
    { label: "2025 Experience", href: "/2025/" },
    { label: "Gallery", href: "/gallery/" },
    { label: "FAQ", href: "/faq/" },
    { label: "Contact", href: "/contact/" }
  ],
  legalLinks: [
    { label: "Privacy", href: "/privacy/" },
    { label: "Terms", href: "/terms/" }
  ],
  copyright: "© 2026 NASA Space Apps Challenge – Amman & Aqaba"
} as const;
