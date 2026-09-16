import type { TeamRegistrationRequestV2, TeamMemberV2 } from "@/contracts/registration.v2";

export type MemberState = Omit<TeamMemberV2, "under18"> & { under18: boolean | null };
export type TeamFormState = Omit<TeamRegistrationRequestV2,
  "contactEmail" | "leadFullName" | "leadEmail" | "leadPhone" |
  "officialRegistered" | "localEvent" | "participationMode" | "members" | "memberPermission" | "affiliated" |
  "registeringFromSchool" | "priorSpaceAppsYear" | "mediaConsent" | "agreesConduct" | "consentPrivacy"> & {
  officialRegistered: boolean;
  localEvent: TeamRegistrationRequestV2["localEvent"] | "";
  participationMode: TeamRegistrationRequestV2["participationMode"] | "";
  members: MemberState[];
  memberPermission: boolean;
  affiliated: boolean | null;
  registeringFromSchool: boolean | null;
  priorSpaceAppsYear: TeamRegistrationRequestV2["priorSpaceAppsYear"] | "";
  mediaConsent: boolean | null;
  agreesConduct: boolean;
  consentPrivacy: boolean;
};

export const blankMember = (): MemberState => ({ fullName: "", email: "", phone: "", under18: null });

export function emptyTeamForm(location?: "amman" | "aqaba"): TeamFormState {
  return {
    officialRegistered: false, localEvent: location ?? "",
    participationMode: location === "amman" ? "amman-in-person" : "",
    teamName: "", members: Array.from({ length: 4 }, blankMember), memberPermission: false,
    affiliated: null, organizationType: "", organizationName: "", registeringFromSchool: null,
    adultShepherd: null, guardianConsentConfirmed: false, nationality: "",
    city: "", organization: "", fieldOfStudy: "", occupation: "", profileUrl: "",
    previousProjects: "", priorSpaceAppsYear: "", agreesConduct: false, emergencyContact: null,
    mediaConsent: null, healthOrAccessNeeds: "", additionalNotes: "", consentPrivacy: false,
    website: ""
  };
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[+0-9()\-\s]{7,32}$/;

export function validateTeamStep(step: number, state: TeamFormState): Record<string, string> {
  const errors: Record<string, string> = {};
  const required = (key: keyof TeamFormState, label: string) => {
    if (typeof state[key] === "string" && !(state[key] as string).trim()) errors[key] = `Enter ${label}.`;
  };
  if (step === 1) {
    if (!state.officialRegistered) errors.officialRegistered = "Complete official NASA registration before continuing.";
    if (!state.localEvent) errors.localEvent = "Choose Amman or Aqaba.";
    if (!state.participationMode || (state.localEvent === "amman" && state.participationMode !== "amman-in-person")) {
      errors.participationMode = "Choose an available participation mode.";
    }
  }
  if (step === 2) {
    if (!state.memberPermission) errors.memberPermission = "Confirm permission from each team member.";
    required("teamName", "the team name used on the official NASA site");
    if (state.members.length < 4 || state.members.length > 6) errors.members = "A team must have 4 to 6 members.";
    for (const [index, member] of state.members.entries()) {
      if (!member.fullName.trim() || !emailPattern.test(member.email.trim()) || !phonePattern.test(member.phone.trim())) {
        errors.members = `Complete the name, email and phone for team member ${index + 1}.`;
        break;
      }
    }
    if (new Set(state.members.map(member => member.email.trim().toLowerCase())).size !== state.members.length) {
      errors.members = "Use a different email address for each member.";
    }
  }
  if (step === 3) {
    if (state.affiliated === null) errors.affiliated = "Choose yes or no.";
    if (state.affiliated) {
      required("organizationType", "the organization type");
      required("organizationName", "the organization name");
    }
    if (state.registeringFromSchool === null) errors.registeringFromSchool = "Choose yes or no.";
    if (state.members.some(member => member.under18 === null)) errors.members = "Choose an age group for each member.";
    if (state.members.some(member => member.under18) &&
      (!state.adultShepherd?.fullName.trim() || !emailPattern.test(state.adultShepherd.email.trim()) || !phonePattern.test(state.adultShepherd.phone.trim()))) {
      errors.adultShepherd = "Enter the adult shepherd's name, email and phone.";
    }
    if (state.members.some(member => member.under18) && state.adultShepherd &&
      !state.members.some(member => member.email.trim().toLowerCase() === state.adultShepherd?.email.trim().toLowerCase() && member.under18 === false)) {
      errors.adultShepherd = "The adult shepherd must be listed as an adult team member.";
    }
    if (state.members.some(member => member.under18) && !state.guardianConsentConfirmed) {
      errors.guardianConsentConfirmed = "Confirm signed guardian consent for under-18 members.";
    }
  }
  if (step === 4) {
    for (const [key, label] of [
      ["nationality", "your nationality"], ["city", "your city"], ["organization", "your school, workplace or organization"],
      ["fieldOfStudy", "your field of study or academic background"], ["occupation", "your occupation"]
    ] as const) required(key, label);
    if (state.profileUrl) {
      try { if (new URL(state.profileUrl).protocol !== "https:") errors.profileUrl = "Use a full https:// link."; }
      catch { errors.profileUrl = "Use a full https:// link."; }
    }
  }
  if (step === 5 && !state.priorSpaceAppsYear) errors.priorSpaceAppsYear = "Choose an answer.";
  if (step === 6) {
    if (!state.agreesConduct) errors.agreesConduct = "Agree to the event rules to continue.";
    if (state.mediaConsent === null) errors.mediaConsent = "Choose yes or no.";
    if (!state.consentPrivacy) errors.consentPrivacy = "Accept the privacy notice to continue.";
    if (state.emergencyContact &&
      (!state.emergencyContact.fullName.trim() || !state.emergencyContact.relationship.trim() || !phonePattern.test(state.emergencyContact.phone.trim()))) {
      errors.emergencyContact = "Complete the emergency contact or leave it blank.";
    }
  }
  return errors;
}

export function toTeamPayload(state: TeamFormState): TeamRegistrationRequestV2 {
  const lead = state.members[0];
  return {
    ...state,
    contactEmail: lead.email.trim().toLowerCase(),
    officialRegistered: true,
    localEvent: state.localEvent as TeamRegistrationRequestV2["localEvent"],
    participationMode: state.participationMode as TeamRegistrationRequestV2["participationMode"],
    teamName: state.teamName.trim(),
    members: state.members.map(member => ({
      fullName: member.fullName.trim(), email: member.email.trim().toLowerCase(),
      phone: member.phone.trim(), under18: member.under18 === true
    })),
    memberPermission: true,
    affiliated: state.affiliated === true,
    organizationType: state.affiliated ? state.organizationType : "",
    organizationName: state.affiliated ? state.organizationName.trim() : "",
    registeringFromSchool: state.registeringFromSchool === true,
    adultShepherd: state.members.some(member => member.under18) ? state.adultShepherd : null,
    guardianConsentConfirmed: state.members.some(member => member.under18) ? state.guardianConsentConfirmed : false,
    leadFullName: lead.fullName.trim(), leadEmail: lead.email.trim().toLowerCase(),
    leadPhone: lead.phone.trim(), nationality: state.nationality.trim(), city: state.city.trim(),
    organization: state.organization.trim(), fieldOfStudy: state.fieldOfStudy.trim(), occupation: state.occupation.trim(),
    profileUrl: state.profileUrl.trim(), previousProjects: state.previousProjects.trim(),
    priorSpaceAppsYear: state.priorSpaceAppsYear as TeamRegistrationRequestV2["priorSpaceAppsYear"],
    agreesConduct: true, mediaConsent: state.mediaConsent === true,
    healthOrAccessNeeds: state.healthOrAccessNeeds.trim(), additionalNotes: state.additionalNotes.trim(),
    consentPrivacy: true, website: state.website
  };
}
