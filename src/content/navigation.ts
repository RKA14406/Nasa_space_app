/** Five primary destinations; detailed links remain in the footer. */

export const nav = [
  { label: "HOME", href: "/" },
  { label: "THE EVENT", href: "/event/" },
  { label: "ABOUT", href: "/about/" },
  { label: "2025", href: "/2025/" },
  { label: "HELP", href: "/help/" }
] as const;

export const registerAction = { label: "REGISTER NOW", href: "/register/" } as const;

export const footer = {
  title: ["NASA Space Apps Challenge", "Amman & Aqaba 2026"],
  organizer: "Organized by MENA ORG",
  links: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about/" },
    { label: "The Event", href: "/event/" },
    { label: "Locations", href: "/event/#locations" },
    { label: "Challenges", href: "/event/#challenges" },
    { label: "Registration", href: "/register/" },
    { label: "2025 Experience", href: "/2025/" },
    { label: "Gallery", href: "/2025/#gallery" },
    { label: "FAQ", href: "/help/#faq" },
    { label: "Contact", href: "/help/#contact" }
  ],
  legalLinks: [
    { label: "Privacy", href: "/privacy/" },
    { label: "Terms", href: "/terms/" }
  ],
  copyright: "© 2026 NASA Space Apps Challenge – Amman & Aqaba"
} as const;
