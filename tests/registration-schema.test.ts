import { describe, expect, it } from "vitest";
import { registrationSchema } from "@/lib/registration-schema";

const valid = {
  fullName: "Dana Example",
  email: " DANA@EXAMPLE.COM ",
  phone: "+962 79 000 0000",
  localEvent: "amman",
  ageGroup: "adult",
  participantProfile: "student",
  skills: ["science", "design"],
  teamStatus: "looking",
  nasaStatus: "not-yet",
  guardianAcknowledged: false,
  consent: true,
  website: ""
};

describe("registrationSchema", () => {
  it("normalizes email and accepts a minimal valid adult registration", () => {
    const result = registrationSchema.parse(valid);
    expect(result.email).toBe("dana@example.com");
  });

  it("requires guardian acknowledgement for an under-18 participant", () => {
    const result = registrationSchema.safeParse({ ...valid, ageGroup: "minor" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.guardianAcknowledged?.[0]).toMatch(/parent or legal guardian/i);
    }
  });

  it("allows the server to quietly discard a filled honeypot field", () => {
    const result = registrationSchema.safeParse({ ...valid, website: "spam.example" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.website).toBe("spam.example");
  });
});
