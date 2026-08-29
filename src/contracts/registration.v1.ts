/**
 * REGISTRATION CONTRACT v1
 * Mirrored byte-for-byte in the other repository. Do not edit one without the other.
 * Breaking changes require a version bump and a coordinated deploy: backend first, frontend second.
 *
 * AMENDED 2026-08-28 — v1 was amended in place rather than superseded by a v2.
 * The field list grew from 11 fields to 23 following the finalized client brief.
 * This is permissible ONLY because no frontend has ever shipped a form against
 * v1: there is no deployed consumer to break. Once the form is live, this file
 * is frozen and any breaking change ships as registration.v2.ts behind
 * POST /api/v2/register. See docs/DECISIONS.md D9.
 *
 * Dependency-free by design: no imports, so it can be copied verbatim between
 * repositories with no build coupling.
 */

export const SKILL_OPTIONS = [
  "programming",
  "data-science",
  "ai-ml",
  "engineering",
  "science-research",
  "ui-ux",
  "graphic-design",
  "media-video",
  "business",
  "project-management",
  "storytelling",
  "other"
] as const;

export type Skill = (typeof SKILL_OPTIONS)[number];
export type LocalEvent = "amman" | "aqaba";
export type AgeGroup = "adult" | "minor";
export type NasaStatus = "complete" | "not-yet" | "unsure";

/**
 * The request body of POST /api/register.
 *
 * Conditional rules the server enforces, in both directions:
 *  - `skillsOther` is non-empty if and only if `skills` includes "other"
 *  - `teamName` is non-empty if and only if `hasTeam` is true
 *  - `guardianAcknowledged` must be true when `ageGroup` is "minor"
 *  - `wantsTeamMatch` is coerced to false when `hasTeam` is true
 */
export interface RegistrationRequestV1 {
  // Step 1 — personal
  fullName: string;              // 2–120 after trim
  email: string;                 // valid email, <= 254, normalized to trimmed lowercase
  phone: string;                 // required, <= 32, normalized to digits + single leading "+"
  country: string;               // ISO 3166-1 alpha-2, uppercase. Defaults to "JO"
  city: string;                  // <= 80
  organization: string;          // <= 160
  occupation: string;            // <= 120

  // Step 2 — location
  localEvent: LocalEvent;
  ageGroup: AgeGroup;

  // Step 3 — participation history
  participatedBefore: boolean;
  firstHackathon: boolean;

  // Step 4 — skills
  skills: Skill[];               // 1–12 items, deduped server-side
  skillsOther: string;           // <= 200

  // Step 5 — team
  hasTeam: boolean;
  teamName: string;              // <= 120
  wantsTeamMatch: boolean;

  // Step 6 — experience (all optional; send "" rather than omitting)
  hackathonExperience: string;   // <= 1000
  relevantExperience: string;    // <= 1000
  linkedinUrl: string;           // <= 200, https only if non-empty
  portfolioUrl: string;          // <= 200, https only if non-empty

  // Step 7 — motivation
  motivation: string;            // 50–2000 after trim

  nasaStatus: NasaStatus;
  guardianAcknowledged: boolean;

  // Step 8 — three independent acknowledgments.
  // consentCommunication may be false; the other two must be true.
  consentTerms: boolean;
  consentPrivacy: boolean;
  consentCommunication: boolean;

  /** Honeypot. Must be empty. Never stored. */
  website: string;

  /**
   * Cloudflare Turnstile token. Omit unless the deployment has Turnstile
   * enabled; when it is enabled the server requires it. Never stored.
   */
  turnstileToken?: string;
}

/** 201 response body. Note the envelope: read `json.data.id`, not `json.id`. */
export interface RegistrationSuccessV1 {
  ok: true;
  data: {
    id: string;
    localEvent: LocalEvent;
    createdAt: string;
  };
}

export type RegistrationErrorCode =
  | "VALIDATION_ERROR"
  | "DUPLICATE_REGISTRATION"
  | "RATE_LIMITED"
  | "ORIGIN_REJECTED"
  | "PAYLOAD_TOO_LARGE"
  | "UNSUPPORTED_MEDIA_TYPE"
  | "REGISTRATION_CLOSED"
  | "CAPACITY_FULL"
  | "INTERNAL_ERROR";

export interface RegistrationErrorV1 {
  ok: false;
  error: {
    code: RegistrationErrorCode;
    message: string;
    fields?: Record<string, string[]>;
    requestId?: string;
  };
}

export type RegistrationResponseV1 = RegistrationSuccessV1 | RegistrationErrorV1;
