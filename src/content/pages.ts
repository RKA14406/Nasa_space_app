/**
 * PAGE COPY — verbatim from the client brief of 28 August 2026.
 *
 * Every string here is exactly as the client supplied it. Do not paraphrase,
 * correct, tighten or improve it, and do not add copy the client did not write.
 * Anything the client has not approved belongs in placeholders.ts, not here.
 *
 * The mapping from brief section to route is docs/CONTENT_SPEC.md §1.b; the
 * copy itself is §2, and this file is its executable form.
 */

import type { PlaceholderId } from "./placeholders";

export const home = {
  title: ["NASA Space Apps Challenge", "Amman & Aqaba 2026"],
  intro:
    "Join the world's largest annual global hackathon and use NASA's open data to solve real-world challenges on Earth and in space.",
  dates: "13–14 November 2026",
  location: "Amman & Aqaba, Jordan",
  actions: [
    { label: "REGISTER NOW", href: "/register/", variant: "primary" },
    { label: "LEARN MORE", href: "/event/", variant: "secondary" }
  ]
} as const;

export const about = {
  sections: [
    {
      heading: "ABOUT NASA SPACE APPS CHALLENGE",
      body: [
        "NASA Space Apps Challenge is the largest annual global hackathon, bringing together a worldwide community of innovators to use NASA's data and Space Agency Partner data to address real-world challenges on Earth and in space."
      ]
    },
    {
      heading: "NASA SPACE APPS IN JORDAN",
      body: [
        "Following the successful 2025 edition in Jordan, MENA ORG is continuing to host the NASA Space Apps Challenge Local Event in Jordan in 2026, bringing the experience to Amman & Aqaba."
      ]
    },
    {
      heading: "ORGANIZED BY MENA ORG",
      body: [
        "MENA ORG is a women-led organization dedicated to advancing STEM education, space exploration, innovation, and youth development across the region."
      ]
    },
    {
      heading: "OUR ROLE",
      body: [
        "As the local organizer of NASA Space Apps Challenge in Jordan, MENA ORG brings together youth, STEM communities, industry, academia, and the wider innovation ecosystem to create a collaborative environment where ideas can evolve into real-world solutions."
      ]
    }
  ],
  founder: {
    heading: "MEET THE FOUNDER",
    name: "Eng. Salam Abualhayjaa",
    role: "Founder & CEO, MENA ORG",
    bio: "Jordanian astronaut candidate and space systems engineer dedicated to inspiring the next generation of space innovators."
  },
  leadership: {
    heading: "LOCAL LEADERSHIP",
    people: [
      { name: "Eng. Wessam Sweiss", role: "Amman Local Lead" },
      { name: "Kamal Dia", role: "Aqaba Local Lead" }
    ],
    caption: "Leading the local execution of NASA Space Apps Challenge 2026 across Amman and Aqaba."
  }
} as const;

export const eventPage = {
  heading: "NASA SPACE APPS CHALLENGE 2026",
  subheading: "A Two-Day Innovation Experience",
  participantsWillLabel: "Participants will:",
  participantsWill: [
    "Explore NASA's open data and challenge themes",
    "Develop innovative ideas",
    "Build and refine solutions",
    "Receive guidance from mentors and experts",
    "Present their projects to judges",
    "Connect with peers and industry professionals"
  ],
  details: {
    heading: "EVENT DETAILS",
    rows: [
      { label: "Date", value: "13–14 November 2026" },
      { label: "Locations", value: "Amman & Aqaba, Jordan" },
      { label: "Duration", value: "Two-Day Hackathon" }
    ]
  },
  who: {
    heading: "WHO CAN PARTICIPATE?",
    groups: [
      "Students & Young Professionals",
      "Developers & Engineers",
      "Designers & Creatives",
      "Researchers & Scientists",
      "Entrepreneurs & Innovators",
      "Mentors & Industry Experts"
    ],
    closing:
      "Bring your skills, ideas, and curiosity and collaborate with others to create innovative solutions."
  },
  hackathon: {
    heading: "WHAT HAPPENS AT THE HACKATHON?",
    steps: [
      { number: "01", title: "EXPLORE", detail: "Explore NASA's open data and challenge themes." },
      { number: "02", title: "IDEATE", detail: "Choose a challenge and develop your idea." },
      { number: "03", title: "BUILD", detail: "Build and refine your solution with your team." },
      { number: "04", title: "COLLABORATE", detail: "Work with people from different backgrounds and skill sets." },
      { number: "05", title: "GET MENTORED", detail: "Receive guidance from mentors and experts." },
      { number: "06", title: "PRESENT", detail: "Present your final project to the judges." }
    ]
  },
  agendaPlaceholder: "agenda" satisfies PlaceholderId
} as const;

export const locations = {
  heading: "CHOOSE YOUR LOCATION",
  cards: [
    {
      city: "AMMAN",
      localEvent: "amman",
      lead: { name: "Eng. Wessam Sweiss", role: "Amman Local Lead" },
      location: "Amman, Jordan",
      venuePlaceholder: "venue-amman" satisfies PlaceholderId,
      mapPlaceholder: "address-amman" satisfies PlaceholderId
    },
    {
      city: "AQABA",
      localEvent: "aqaba",
      lead: { name: "Kamal Dia", role: "Aqaba Local Lead" },
      location: "Aqaba, Jordan",
      venuePlaceholder: "venue-aqaba" satisfies PlaceholderId,
      mapPlaceholder: "address-aqaba" satisfies PlaceholderId
    }
  ],
  registerLabel: "Register"
} as const;

/**
 * NO 2025 CHALLENGES. The brief is explicit. This page is a shell awaiting the
 * official 2026 statements and must read as "coming soon", never as broken.
 * `cards` stays empty until the statements are released; the shape below is the
 * structure the client specified for when they are.
 */
export const challenges = {
  heading: "2026 CHALLENGES",
  placeholder: "challenges-2026" satisfies PlaceholderId,
  cardFields: ["Challenge Title", "Short Description", "VIEW CHALLENGE →"],
  optionalCardFields: ["Challenge ID", "Challenge category/theme", "Official NASA challenge link"],
  cards: [] as readonly { id: string; title: string; description: string; href: string }[]
} as const;

export const experience2025 = {
  heading: "OUR 2025 EXPERIENCE",
  intro:
    "The 2025 edition established NASA Space Apps in Jordan as a platform connecting young talent with space, technology, innovation, and real-world problem solving.",
  stats: [
    { value: "249", label: "Participants" },
    { value: "3", label: "Winning Teams" },
    { value: "2", label: "Locations", detail: "Amman & Aqaba" },
    { value: "48", label: "Hours" }
  ]
} as const;

export const gallery = {
  heading: "GALLERY",
  subjects: [
    "NASA Space Apps 2025",
    "Participants",
    "Teams",
    "Projects",
    "Mentors",
    "Judges",
    "Event moments",
    "Amman",
    "Aqaba"
  ],
  placeholder: "gallery-images" satisfies PlaceholderId,

  /**
   * Photographs confirmed as NASA Space Apps 2025, from the partnership deck's
   * page headed "NASA Space Apps Challenge 2025".
   *
   * DESIGN.md restricts 2025 imagery to /2025. The brief's §13 lists "NASA
   * Space Apps 2025" as a Gallery subject, and the brief is newer, so it wins —
   * but the archival marking travels with each photo so nothing here can be
   * mistaken for the 2026 event that has not happened yet.
   */
  items: [
    { src: "/images/gallery/team-photo.webp", alt: "The organizing team gathered together on stage", year: "2025" },
    { src: "/images/gallery/winners.webp", alt: "A winning team receiving their award on stage", year: "2025" },
    { src: "/images/gallery/prize.webp", alt: "A team holding an oversized winner's cheque", year: "2025" },
    { src: "/images/gallery/collaboration.webp", alt: "Participants gathered around a laptop, working through a problem together", year: "2025" },
    { src: "/images/gallery/building.webp", alt: "A participant working at a laptop during the hackathon", year: "2025" },
    { src: "/images/gallery/young-builders.webp", alt: "Two young participants working together at a laptop", year: "2025" },
    { src: "/images/gallery/vr.webp", alt: "A participant trying a virtual reality headset", year: "2025" },
    { src: "/images/gallery/audience.webp", alt: "Participants seated together watching a presentation", year: "2025" },
    { src: "/images/gallery/discussion.webp", alt: "Three participants standing and talking", year: "2025" },
    { src: "/images/gallery/participants-pair.webp", alt: "Two participants side by side under coloured lighting", year: "2025" }
  ]
} as const;

/**
 * The brief supplied the ten questions and none of the answers. Every answer is
 * a placeholder; three of them additionally depend on facts nobody has yet.
 */
export const faq = {
  heading: "FREQUENTLY ASKED QUESTIONS",
  entries: [
    { question: "What is NASA Space Apps Challenge?", answer: "faq-answers" },
    { question: "Who can participate?", answer: "eligibility-local" },
    { question: "Do I need coding experience?", answer: "faq-answers" },
    { question: "Can I participate without a team?", answer: "faq-answers" },
    { question: "Can I choose between Amman and Aqaba?", answer: "faq-answers" },
    { question: "What happens during the hackathon?", answer: "faq-answers" },
    { question: "Where will the event take place?", answer: "venue-amman" },
    { question: "How do I register?", answer: "faq-answers" },
    { question: "What are the challenges?", answer: "challenges-2026" },
    { question: "How are projects judged?", answer: "judging-criteria" }
  ] satisfies readonly { question: string; answer: PlaceholderId }[]
} as const;

export const contact = {
  heading: "CONTACT US",
  organization: "MENA ORG",
  phone: "+962 790607949",
  email: "contact@menaorg.com",
  social: [
    { network: "Instagram", handle: "@NASA_SpaceApps_Amman", href: null },
    { network: "LinkedIn", handle: "Official NASA Space Apps Amman / MENA LinkedIn", href: null }
  ]
} as const;

export const registerPage = {
  heading: "REGISTER NOW",
  selectLocation: {
    heading: "SELECT YOUR LOCATION",
    options: [
      { label: "AMMAN", value: "amman" },
      { label: "AQABA", value: "aqaba" }
    ]
  },
  formHeading: "REGISTRATION FORM",
  deadlinePlaceholder: "registration-deadline" satisfies PlaceholderId
} as const;

export const confirmation = {
  heading: "REGISTRATION RECEIVED",
  thanks: "Thank you for registering for NASA Space Apps Challenge Amman & Aqaba 2026.",
  selectedLocationLabel: "Selected Location:",
  submitted:
    "Your registration has been successfully submitted. Further information will be shared with you by email."
} as const;

/**
 * The single most important block of copy on the site. See CONTENT_SPEC §6.
 *
 * Local registration does NOT replace official NASA registration. The top risk
 * in this project is people who register here and never complete the global
 * registration, so this is displayed prominently on the confirmation page —
 * not below the fold, not as a footnote — and the backend's confirmation email
 * carries the same message. The two must not drift apart.
 *
 * Never delete this. It moved here from /register; it does not get to move
 * again without an equally prominent home.
 */
export const officialRegistrationNotice = {
  heading: "One more required step",
  body: [
    "Registering here reserves your place at the Amman or Aqaba local event. It is not your NASA Space Apps registration.",
    "You must also register on the official NASA Space Apps platform to take part, submit a project, and be eligible for global judging."
  ],
  actionLabel: "Register on the official NASA Space Apps platform",
  emailParityNote:
    "This same message is sent in the confirmation email. Change one and you must change the other."
} as const;
