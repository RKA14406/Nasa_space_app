/**
 * TERMS & CONDITIONS — DRAFT, NOT LEGALLY REVIEWED.
 *
 * Written at the client's instruction to replace the placeholder. It is
 * standard participation wording grounded in what this site actually does: the
 * fields the form collects (src/contracts/registration.v1.ts), the separate and
 * mandatory NASA registration (CONTENT_SPEC §6), and the two-city event.
 *
 * IT HAS NOT BEEN SEEN BY A LAWYER. `legal-terms` stays in the placeholder
 * registry as a launch blocker for that reason: the page is no longer empty,
 * but the review it needs has not happened. Jordanian consumer and data
 * protection law, and the rules that apply to participants in the EU or UK,
 * have not been checked against this text.
 *
 * Nothing here may contradict the official NASA Space Apps participant terms,
 * which govern the global competition and take precedence over this page.
 */

export const termsUpdated = "16 September 2026";

export const terms = {
  intro:
    "These terms apply to the NASA Space Apps Challenge local event held in Amman and Aqaba, Jordan, organized by MENA ORG. By registering through this website you agree to them. If you do not agree, please do not register.",

  sections: [
    {
      heading: "Who organizes this event",
      body: [
        "MENA ORG is the local organizer of the NASA Space Apps Challenge in Jordan. MENA ORG is an independent organization. It is not NASA, is not part of NASA, and does not speak for NASA or for any Space Agency Partner.",
        "The NASA Space Apps Challenge is a global programme. Your participation in it is governed by the official participant terms published by NASA Space Apps, which take precedence over this page wherever the two differ."
      ]
    },
    {
      heading: "Official NASA registration is separate, and required",
      body: [
        "Every team member must register on the official NASA Space Apps platform before the team lead submits this local form. The two registrations are separate.",
        "We cannot register anyone on the official platform or complete that step on a team's behalf."
      ]
    },
    {
      heading: "Registration and places",
      body: [
        "The team lead must choose Amman or Aqaba and submit a team of four to six members. Amman participation is in person. Aqaba teams may participate remotely or attend in person at the Amman event. Overnight accommodation is not provided; teams arrange their own travel and stay.",
        "One team submission per contact email per local event. To change a location or correct team details, email contact@menaorg.com.",
        "Registration closes on the date announced on this website. Eligibility requirements for the local event are announced on this website; where a requirement applies, meeting it is your responsibility."
      ]
    },
    {
      heading: "The information you give us",
      body: [
        "The team lead submits the team name and each member's name, email, phone number and under-18 status, along with organization and education details, the lead's background, participation history, and the declarations shown in the form.",
        "The team lead must have each member's permission to submit their details. Under-18 members need signed guardian consent and a registered adult shepherd on the team for in-person attendance. Optional emergency, health or accessibility information is used only to support participation.",
        "How this information is handled is described in the Privacy Policy."
      ]
    },
    {
      heading: "Conduct at the event",
      body: [
        "Participants are expected to treat each other, mentors, judges, volunteers and venue staff with respect. Harassment, discrimination, intimidation and abuse are not tolerated.",
        "You are expected to follow the instructions of the organizing team and the rules of the venue you attend. The organizers may ask anyone whose conduct is unsafe or seriously disruptive to leave the event.",
        "Bring your own equipment where you can. You are responsible for your own belongings."
      ]
    },
    {
      heading: "Your work",
      body: [
        "You keep ownership of the work you and your team create. Registering for this event transfers no ownership of it to MENA ORG.",
        "Projects submitted to the global competition are governed by the official NASA Space Apps terms, including any requirements those terms place on licensing and publication. Read them before you submit.",
        "We may describe or show projects when reporting on the event — for example on this website, in a recap, or to sponsors — and will credit the team."
      ]
    },
    {
      heading: "Photography and recording",
      body: [
        "The event is photographed and recorded. Images and recordings may be used to report on the event and to promote future editions.",
        "If you do not want to appear, tell a member of the organizing team at the venue or email contact@menaorg.com, and we will do our best to accommodate you."
      ]
    },
    {
      heading: "Changes to the event",
      body: [
        "Dates, venues, schedule, mentors, judges and prizes may change. Where they do, the change is announced on this website.",
        "The event may be postponed, moved, or cancelled for reasons outside our control. Registration is free of charge, so no fee is refundable; costs you incur in order to attend, such as travel or accommodation, are your own."
      ]
    },
    {
      heading: "Limits",
      body: [
        "The event is provided as it is. To the extent the law allows, MENA ORG is not liable for indirect or consequential loss arising from your participation, from changes to the event, or from your use of this website.",
        "Nothing in these terms limits liability where the law does not allow it to be limited."
      ]
    },
    {
      heading: "Governing law",
      body: [
        "These terms are governed by the laws of the Hashemite Kingdom of Jordan, and the courts of Jordan have jurisdiction over any dispute arising from them."
      ]
    },
    {
      heading: "Contact",
      body: [
        "Questions about these terms, or about your registration, go to contact@menaorg.com."
      ]
    }
  ]
} as const;

/**
 * PRIVACY POLICY — DRAFT, NOT LEGALLY REVIEWED.
 *
 * Same standing as the terms above: written at the client's instruction, and
 * `legal-privacy` stays a launch blocker until someone qualified signs it off.
 *
 * Every factual claim here was checked against the backend rather than assumed,
 * because a privacy policy that misstates what is stored is worse than none:
 *   - the field list is registrations table (migrations/0001_baseline.sql)
 *   - raw IPs and raw emails are never persisted for rate limiting; only HMAC
 *     digests reach rate_limits.request_hash, admin_sessions.ip_hash and
 *     audit_log.ip_hash (src/lib/rate-limit.ts)
 *   - email_log stores recipient_hash, not the address (§4.2)
 *   - the honeypot field and any Turnstile token are never stored
 *   - the database is Neon Postgres in eu-central-1; the API runs in Vercel fra1
 *
 * ONE THING IS DELIBERATELY VAGUE AND SHOULD NOT STAY THAT WAY: retention. No
 * retention period has been decided and no cleanup job exists, so the policy
 * promises only what can currently be honoured. Fixing that is a client
 * decision plus the /api/cron/cleanup endpoint.
 */

export const privacyUpdated = "16 September 2026";

export const privacy = {
  intro:
    "This policy explains what MENA ORG collects when you register for the NASA Space Apps Challenge local event in Amman or Aqaba, why we collect it, and what you can ask us to do with it.",

  sections: [
    {
      heading: "Who is responsible",
      body: [
        "MENA ORG, the local organizer of the NASA Space Apps Challenge in Jordan, decides what is collected here and why. Contact us at contact@menaorg.com.",
        "MENA ORG is not NASA and does not act for NASA. If you register on the official NASA Space Apps platform, that is a separate organization with its own privacy policy, and this one does not cover it."
      ]
    },
    {
      heading: "What the registration form collects",
      body: [
        "The team lead's contact email, the team name, local event and participation mode, and each member's name, email, phone number and under-18 status. We also collect organization and school information; the lead's nationality, city, education, occupation, optional profile link and project history; and the team's prior Space Apps participation.",
        "The form records agreement to event rules, member permission, guardian-consent confirmation where needed, a photography choice and privacy acceptance. The lead may optionally provide an emergency contact, health or accessibility needs, and additional notes."
      ]
    },
    {
      heading: "Why we collect it",
      body: [
        "To run the event: to assess team registration, plan capacity and attendance, contact the team lead, manage under-18 participation, respond to emergencies, and support any accessibility needs voluntarily shared.",
        "The photography choice is recorded separately and may be declined without blocking a team submission.",
        "We do not sell your information, and we do not use it for advertising."
      ]
    },
    {
      heading: "What we deliberately do not store",
      body: [
        "We do not store your IP address. To stop the form being abused we keep a one-way cryptographic digest instead, which cannot be turned back into an address.",
        "Where we log that an email was sent, we store a digest of the recipient rather than the address itself, so those logs are not a contact list.",
        "The form contains a hidden field used to catch automated submissions. Whatever is placed in it is discarded and never stored.",
        "We do not collect identity documents or payment details. Health or accessibility details are optional; provide only information needed by the local organizers to support attendance."
      ]
    },
    {
      heading: "Where it is kept, and who else can see it",
      body: [
        "Registrations are stored in a Neon PostgreSQL database hosted in the European Union (Frankfurt), and the service that receives the form runs on Vercel in the same region.",
        "The organizing team can see registrations through an administrator area that requires a password and records who looked at what.",
        "Where the event sends confirmation emails, they are delivered by an email provider acting on our instructions. We do not share your information with sponsors or partners as a contact list."
      ]
    },
    {
      heading: "How long we keep it",
      body: [
        "We keep registration information for as long as we need it to run the 2026 event and for a limited period afterwards to report on it, then delete it.",
        "If you want your information removed sooner, email contact@menaorg.com and we will delete it, unless we are required to keep it."
      ]
    },
    {
      heading: "What you can ask for",
      body: [
        "You can ask what we hold about you, ask us to correct it or delete it, or change your photography choice. A team member can contact us directly about information submitted on their behalf.",
        "Email contact@menaorg.com and tell us what you would like. We may ask you to confirm the email address you registered with, so that we do not disclose someone else's information."
      ]
    },
    {
      heading: "This website",
      body: [
        "The website itself sets no advertising or analytics cookies and carries no third-party trackers. Fonts and images are served with the site rather than fetched from another company.",
        "The registration form sends what you enter directly to our own service. Links to the official NASA Space Apps platform and to social media lead to sites with their own policies."
      ]
    },
    {
      heading: "Changes",
      body: [
        "If this policy changes, the updated version appears on this page with a new date."
      ]
    }
  ]
} as const;
