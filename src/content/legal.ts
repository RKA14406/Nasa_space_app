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

export const termsUpdated = "30 August 2026";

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
        "Registering on this website reserves your place at the Amman or Aqaba local event. It is not your NASA Space Apps registration.",
        "To take part, submit a project, or be considered in global judging, you must also register on the official NASA Space Apps platform. We cannot register you there, cannot complete that registration on your behalf, and cannot recover a place in the global competition for anyone who registers only here."
      ]
    },
    {
      heading: "Registration and places",
      body: [
        "You must choose Amman or Aqaba when you register, and your place is for that city. Places are limited. Where a city reaches its limit, registration for it closes and later submissions are declined.",
        "One registration per person per city. If you need to change your city, cancel, or correct your details, email contact@menaorg.com.",
        "Registration closes on the date announced on this website. Eligibility requirements for the local event are announced on this website; where a requirement applies, meeting it is your responsibility."
      ]
    },
    {
      heading: "The information you give us",
      body: [
        "The registration form collects your name, email address, phone number, country and city, your university, school or organization, your current position, the skills you select, your team details if you have them, any experience and links you choose to share, and your answer to the motivation question.",
        "We use it to run the event: to confirm your place, to organize teams and logistics, and to contact you about the event you registered for. Consent to event-related communication is asked separately and may be declined without affecting your registration.",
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

export const privacyUpdated = "30 August 2026";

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
        "Your name, email address and phone number. Your country, city, and the university, school or organization you belong to, and your current position or occupation. The city you want to attend. Whether you have taken part before and whether this is your first hackathon. The skills you select. Whether you have a team, its name if so, and whether you would like to be matched with one. Anything you choose to write about previous hackathons or relevant experience, and any LinkedIn or portfolio links you add. Your answer to the motivation question. Your three consent choices.",
        "The optional fields are optional in the ordinary sense: leave them blank and your registration is unaffected."
      ]
    },
    {
      heading: "Why we collect it",
      body: [
        "To run the event: to confirm your place in the city you chose, to plan capacity and logistics, to help form teams, and to contact you about the event you registered for.",
        "Consent to event-related communication is asked separately from the terms and the privacy policy, and you can decline it and still register.",
        "We do not sell your information, and we do not use it for advertising."
      ]
    },
    {
      heading: "What we deliberately do not store",
      body: [
        "We do not store your IP address. To stop the form being abused we keep a one-way cryptographic digest instead, which cannot be turned back into an address.",
        "Where we log that an email was sent, we store a digest of the recipient rather than the address itself, so those logs are not a contact list.",
        "The form contains a hidden field used to catch automated submissions. Whatever is placed in it is discarded and never stored.",
        "We do not collect identity documents, payment details or any special category of personal data, and you should never send them to us."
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
        "You can ask what we hold about you, ask us to correct it, ask us to delete it, or withdraw your consent to event communications at any time. Withdrawing communication consent does not cancel your registration.",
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
