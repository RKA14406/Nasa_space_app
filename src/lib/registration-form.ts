import { SKILL_OPTIONS, type LocalEvent, type RegistrationRequestV1, type Skill } from "@/contracts/registration.v1";

/**
 * Form state and validation, kept out of the component so it can be tested
 * without a DOM.
 *
 * The bounds here mirror the contract. They exist for the participant's benefit
 * — catching a typo before a round trip — and are NEVER a substitute for the
 * server's validation, which runs again on everything and is the only check
 * that counts.
 */

export interface FormState {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  organization: string;
  occupation: string;
  localEvent: LocalEvent | "";
  participatedBefore: boolean | null;
  firstHackathon: boolean | null;
  skills: Skill[];
  skillsOther: string;
  hasTeam: boolean | null;
  teamName: string;
  wantsTeamMatch: boolean;
  hackathonExperience: string;
  relevantExperience: string;
  linkedinUrl: string;
  portfolioUrl: string;
  motivation: string;
  consentTerms: boolean;
  consentPrivacy: boolean;
  consentCommunication: boolean;
  website: string;
}

export const emptyForm: FormState = {
  fullName: "",
  email: "",
  phone: "",
  country: "JO",
  city: "",
  organization: "",
  occupation: "",
  localEvent: "",
  participatedBefore: null,
  firstHackathon: null,
  skills: [],
  skillsOther: "",
  hasTeam: null,
  teamName: "",
  wantsTeamMatch: false,
  hackathonExperience: "",
  relevantExperience: "",
  linkedinUrl: "",
  portfolioUrl: "",
  motivation: "",
  consentTerms: false,
  consentPrivacy: false,
  consentCommunication: false,
  website: ""
};

/** Client-facing labels for the contract's skill slugs. Order is the client's. */
export const skillLabels: Record<Skill, string> = {
  programming: "Programming / Development",
  "data-science": "Data Science",
  "ai-ml": "AI / Machine Learning",
  engineering: "Engineering",
  "science-research": "Science / Research",
  "ui-ux": "UI/UX Design",
  "graphic-design": "Graphic Design",
  "media-video": "Media / Video",
  business: "Business / Entrepreneurship",
  "project-management": "Project Management",
  storytelling: "Storytelling / Communication",
  other: "Other"
};

export const MOTIVATION_MIN = 50;
export const MOTIVATION_MAX = 2000;

export const steps = [
  { id: 1, title: "Personal information", fields: ["fullName", "email", "phone", "country", "city", "organization", "occupation"] },
  { id: 2, title: "Location", fields: ["localEvent"] },
  { id: 3, title: "Participation", fields: ["participatedBefore", "firstHackathon"] },
  { id: 4, title: "Skills", fields: ["skills", "skillsOther"] },
  { id: 5, title: "Team", fields: ["hasTeam", "teamName", "wantsTeamMatch"] },
  { id: 6, title: "Experience", fields: ["hackathonExperience", "relevantExperience", "linkedinUrl", "portfolioUrl"] },
  { id: 7, title: "Motivation", fields: ["motivation"] },
  { id: 8, title: "Consent", fields: ["consentTerms", "consentPrivacy", "consentCommunication"] }
] as const;

export type StepId = (typeof steps)[number]["id"];

/** Which step a server-reported field belongs to, so a 400 can jump to it. */
export function stepForField(field: string): StepId {
  const step = steps.find((candidate) => (candidate.fields as readonly string[]).includes(field));
  return step?.id ?? 1;
}

/**
 * The two conditional fields the backend enforces in BOTH directions — in Zod
 * and again in a database CHECK constraint. A stale value is rejected, so the
 * form must clear it the moment its condition stops holding, not merely hide it.
 *
 * Hiding without clearing is the bug this function exists to prevent: the field
 * disappears from the screen, the participant believes it is gone, and the
 * submission fails on a value they can no longer see.
 */
export function applyConditionalRules(state: FormState): FormState {
  const next = { ...state };
  if (!next.skills.includes("other")) next.skillsOther = "";
  if (next.hasTeam !== true) next.teamName = "";
  if (next.hasTeam === true) next.wantsTeamMatch = false;
  return next;
}

export function toggleSkill(state: FormState, skill: Skill): FormState {
  const skills = state.skills.includes(skill)
    ? state.skills.filter((value) => value !== skill)
    : [...state.skills, skill];
  return applyConditionalRules({ ...state, skills });
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function httpsUrlError(value: string, label: string): string | null {
  if (!value) return null;
  if (value.length > 200) return `${label} must be 200 characters or fewer.`;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return `${label} must be a full web address, starting with https://`;
  }
  return url.protocol === "https:" ? null : `${label} must start with https://`;
}

/** Per-field errors for one step. An empty object means the step may advance. */
export function validateStep(step: StepId, state: FormState): Record<string, string> {
  const errors: Record<string, string> = {};
  const trimmed = (value: string) => value.trim();

  if (step === 1) {
    const name = trimmed(state.fullName);
    if (name.length < 2 || name.length > 120) errors.fullName = "Enter your full name, between 2 and 120 characters.";
    const email = trimmed(state.email);
    if (!email) errors.email = "Enter your email address.";
    else if (!EMAIL.test(email) || email.length > 254) errors.email = "Enter a valid email address.";
    const phone = trimmed(state.phone);
    if (!phone) errors.phone = "Enter your phone number.";
    else if (phone.length > 32) errors.phone = "Phone number must be 32 characters or fewer.";
    if (!/^[A-Z]{2}$/.test(state.country)) errors.country = "Choose your country.";
    const city = trimmed(state.city);
    if (!city) errors.city = "Enter your city.";
    else if (city.length > 80) errors.city = "City must be 80 characters or fewer.";
    const organization = trimmed(state.organization);
    if (!organization) errors.organization = "Enter your university, school or organization.";
    else if (organization.length > 160) errors.organization = "Must be 160 characters or fewer.";
    const occupation = trimmed(state.occupation);
    if (!occupation) errors.occupation = "Enter your current position or occupation.";
    else if (occupation.length > 120) errors.occupation = "Must be 120 characters or fewer.";
  }

  if (step === 2 && state.localEvent !== "amman" && state.localEvent !== "aqaba") {
    errors.localEvent = "Choose Amman or Aqaba.";
  }

  if (step === 3) {
    if (state.participatedBefore === null) errors.participatedBefore = "Choose yes or no.";
    if (state.firstHackathon === null) errors.firstHackathon = "Choose yes or no.";
  }

  if (step === 4) {
    if (state.skills.length < 1) errors.skills = "Choose at least one skill.";
    if (state.skills.length > SKILL_OPTIONS.length) errors.skills = "Too many skills selected.";
    if (state.skills.includes("other")) {
      const other = trimmed(state.skillsOther);
      if (!other) errors.skillsOther = "Tell us which other skill you bring.";
      else if (other.length > 200) errors.skillsOther = "Must be 200 characters or fewer.";
    }
  }

  if (step === 5) {
    if (state.hasTeam === null) errors.hasTeam = "Choose yes or no.";
    if (state.hasTeam === true) {
      const teamName = trimmed(state.teamName);
      if (!teamName) errors.teamName = "Enter your team name.";
      else if (teamName.length > 120) errors.teamName = "Must be 120 characters or fewer.";
    }
  }

  if (step === 6) {
    if (state.hackathonExperience.length > 1000) errors.hackathonExperience = "Must be 1000 characters or fewer.";
    if (state.relevantExperience.length > 1000) errors.relevantExperience = "Must be 1000 characters or fewer.";
    const linkedin = httpsUrlError(trimmed(state.linkedinUrl), "LinkedIn profile");
    if (linkedin) errors.linkedinUrl = linkedin;
    const portfolio = httpsUrlError(trimmed(state.portfolioUrl), "Portfolio or website");
    if (portfolio) errors.portfolioUrl = portfolio;
  }

  if (step === 7) {
    const motivation = trimmed(state.motivation);
    if (motivation.length < MOTIVATION_MIN) {
      errors.motivation = `Tell us a little more — at least ${MOTIVATION_MIN} characters.`;
    } else if (motivation.length > MOTIVATION_MAX) {
      errors.motivation = `Please keep this under ${MOTIVATION_MAX} characters.`;
    }
  }

  if (step === 8) {
    if (!state.consentTerms) errors.consentTerms = "You need to accept the Terms & Conditions to register.";
    if (!state.consentPrivacy) errors.consentPrivacy = "You need to accept the Privacy Policy to register.";
    // consentCommunication is deliberately absent: it is a required FIELD, but
    // it may be false. Declining event communications must not block a
    // registration.
  }

  return errors;
}

export function validateAll(state: FormState): Record<string, string> {
  return steps.reduce<Record<string, string>>(
    (all, step) => ({ ...all, ...validateStep(step.id, state) }),
    {}
  );
}

/**
 * Builds the request body. The conditional rules are applied once more here, so
 * a stale value cannot reach the wire even if some future edit forgets to clear
 * it on toggle.
 */
export function toPayload(state: FormState): RegistrationRequestV1 {
  const clean = applyConditionalRules(state);
  return {
    fullName: clean.fullName.trim(),
    email: clean.email.trim(),
    phone: clean.phone.trim(),
    country: clean.country,
    city: clean.city.trim(),
    organization: clean.organization.trim(),
    occupation: clean.occupation.trim(),
    localEvent: clean.localEvent as LocalEvent,

    // DELIBERATELY HARDCODED, PENDING CLIENT CONFIRMATION — NOT DEAD CODE.
    // These three are contract fields with no UI: the client has not yet
    // confirmed how under-18 participants are handled, or whether to ask about
    // official NASA registration status here. Until they do, every registration
    // is sent as an adult who has not acknowledged a guardian and whose NASA
    // status is unknown. Do not "tidy" these into literals without a decision,
    // and do not build UI for them without one either.
    ageGroup: "adult",
    guardianAcknowledged: false,
    nasaStatus: "unsure",

    participatedBefore: clean.participatedBefore === true,
    firstHackathon: clean.firstHackathon === true,
    skills: clean.skills,
    skillsOther: clean.skillsOther.trim(),
    hasTeam: clean.hasTeam === true,
    teamName: clean.teamName.trim(),
    wantsTeamMatch: clean.wantsTeamMatch,
    hackathonExperience: clean.hackathonExperience.trim(),
    relevantExperience: clean.relevantExperience.trim(),
    linkedinUrl: clean.linkedinUrl.trim(),
    portfolioUrl: clean.portfolioUrl.trim(),
    motivation: clean.motivation.trim(),
    consentTerms: clean.consentTerms,
    consentPrivacy: clean.consentPrivacy,
    consentCommunication: clean.consentCommunication,
    website: clean.website
  };
}

/**
 * ISO 3166-1 alpha-2, Jordan first and the region next. Every code here is a
 * real assignment: the backend only checks the shape (/^[A-Z]{2}$/), so an
 * invented "Other" code would pass validation and land in the database as
 * meaningless data nobody could filter on.
 */
export const countries = [
  { code: "JO", name: "Jordan" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "BH", name: "Bahrain" },
  { code: "DZ", name: "Algeria" },
  { code: "EG", name: "Egypt" },
  { code: "IQ", name: "Iraq" },
  { code: "KW", name: "Kuwait" },
  { code: "LB", name: "Lebanon" },
  { code: "LY", name: "Libya" },
  { code: "MA", name: "Morocco" },
  { code: "OM", name: "Oman" },
  { code: "PS", name: "Palestine" },
  { code: "QA", name: "Qatar" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "SD", name: "Sudan" },
  { code: "SY", name: "Syria" },
  { code: "TN", name: "Tunisia" },
  { code: "YE", name: "Yemen" },
  { code: "AU", name: "Australia" },
  { code: "CA", name: "Canada" },
  { code: "DE", name: "Germany" },
  { code: "ES", name: "Spain" },
  { code: "FR", name: "France" },
  { code: "GB", name: "United Kingdom" },
  { code: "IN", name: "India" },
  { code: "IT", name: "Italy" },
  { code: "NL", name: "Netherlands" },
  { code: "NG", name: "Nigeria" },
  { code: "PK", name: "Pakistan" },
  { code: "SE", name: "Sweden" },
  { code: "TR", name: "Türkiye" },
  { code: "US", name: "United States" }
] as const;
