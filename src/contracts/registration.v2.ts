/** Team registration for the 2026 local event. Keep this file byte-identical in both repositories. */
export type TeamLocation = "amman" | "aqaba";
export type ParticipationMode = "amman-in-person" | "aqaba-remote";
export type OrganizationType = "university" | "company" | "school" | "nonprofit" | "other";
export type PriorSpaceAppsYear = "2025" | "2024" | "none";

export interface TeamMemberV2 {
  fullName: string;
  email: string;
  phone: string;
  under18: boolean;
}

export interface TeamRegistrationRequestV2 {
  contactEmail: string;
  officialRegistered: true;
  localEvent: TeamLocation;
  participationMode: ParticipationMode;
  teamName: string;
  members: TeamMemberV2[];
  memberPermission: true;
  affiliated: boolean;
  organizationType: OrganizationType | "";
  organizationName: string;
  registeringFromSchool: boolean;
  adultShepherd: { fullName: string; email: string; phone: string } | null;
  guardianConsentConfirmed: boolean;
  leadFullName: string;
  leadEmail: string;
  leadPhone: string;
  nationality: string;
  city: string;
  organization: string;
  fieldOfStudy: string;
  occupation: string;
  profileUrl: string;
  previousProjects: string;
  priorSpaceAppsYear: PriorSpaceAppsYear;
  agreesConduct: true;
  emergencyContact: { fullName: string; relationship: string; phone: string } | null;
  mediaConsent: boolean;
  healthOrAccessNeeds: string;
  additionalNotes: string;
  consentPrivacy: true;
  website: string;
  turnstileToken?: string;
}

export interface TeamRegistrationSuccessV2 {
  ok: true;
  data: { id: string; localEvent: TeamLocation; createdAt: string };
}

export interface TeamRegistrationErrorV2 {
  ok: false;
  error: {
    code: "VALIDATION_ERROR" | "DUPLICATE_REGISTRATION" | "RATE_LIMITED" |
      "ORIGIN_REJECTED" | "PAYLOAD_TOO_LARGE" | "UNSUPPORTED_MEDIA_TYPE" |
      "REGISTRATION_CLOSED" | "CAPACITY_FULL" | "INTERNAL_ERROR";
    message: string;
    fields?: Record<string, string[]>;
    requestId?: string;
  };
}

export type TeamRegistrationResponseV2 = TeamRegistrationSuccessV2 | TeamRegistrationErrorV2;
