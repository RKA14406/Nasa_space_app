import { z } from "zod";

const skillOptions = [
  "software",
  "data",
  "engineering",
  "science",
  "design",
  "storytelling",
  "business"
] as const;

export const registrationSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter the participant's full name.").max(100),
    email: z.string().trim().toLowerCase().email("Enter a valid contact email.").max(254),
    phone: z
      .string()
      .trim()
      .max(30)
      .refine((value) => value === "" || /^[+0-9()\-\s]{7,30}$/.test(value), "Enter a valid phone or WhatsApp number."),
    localEvent: z.enum(["amman", "aqaba"], { message: "Choose Amman or Aqaba." }),
    ageGroup: z.enum(["adult", "minor"], { message: "Select the participant's age group." }),
    participantProfile: z.enum(["student", "professional", "other"], { message: "Choose a participant profile." }),
    skills: z.array(z.enum(skillOptions)).min(1, "Choose at least one skill or interest.").max(7),
    teamStatus: z.enum(["have-team", "looking", "open"], { message: "Choose a team status." }),
    nasaStatus: z.enum(["complete", "not-yet", "unsure"], { message: "Choose an official registration status." }),
    guardianAcknowledged: z.boolean(),
    consent: z.literal(true, { message: "Consent is required to record a local registration." }),
    website: z.string().max(200).optional().default("")
  })
  .superRefine((value, context) => {
    if (value.ageGroup === "minor" && !value.guardianAcknowledged) {
      context.addIssue({
        code: "custom",
        path: ["guardianAcknowledged"],
        message: "A parent or legal guardian must confirm the under-18 requirement."
      });
    }
  });

export type RegistrationInput = z.infer<typeof registrationSchema>;
export type RegistrationField = keyof RegistrationInput;
export { skillOptions };
