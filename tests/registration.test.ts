import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { RegistrationRequestV1 } from "@/contracts/registration.v1";
import { SKILL_OPTIONS } from "@/contracts/registration.v1";
import {
  applyConditionalRules,
  countries,
  emptyForm,
  skillLabels,
  stepForField,
  toPayload,
  toggleSkill,
  validateStep,
  type FormState
} from "@/lib/registration-form";
import { messages, parseRetryAfter, RETRY_AFTER_FALLBACK_SECONDS, toResult } from "@/lib/registration-client";

const fixture = JSON.parse(readFileSync("fixtures/registration.valid.json", "utf8")) as RegistrationRequestV1;

/** A complete, valid form state — the starting point for the negative cases. */
const filled: FormState = {
  ...emptyForm,
  fullName: "Layla Haddad",
  email: "layla.haddad@example.com",
  phone: "+962790000000",
  country: "JO",
  city: "Amman",
  organization: "University of Jordan",
  occupation: "Computer Engineering student",
  localEvent: "amman",
  participatedBefore: false,
  firstHackathon: true,
  skills: ["programming", "data-science"],
  hasTeam: false,
  wantsTeamMatch: true,
  relevantExperience: "Built a CubeSat telemetry dashboard for a university project.",
  linkedinUrl: "https://www.linkedin.com/in/example",
  motivation:
    "I want to use NASA's open data to work on water scarcity in Jordan, and to learn from people outside my own field over a focused two days.",
  consentTerms: true,
  consentPrivacy: true,
  consentCommunication: false
};

describe("the contract mirror", () => {
  it("is byte-identical to the backend copy", () => {
    // Recorded hash of nasa-backend/src/contracts/registration.v1.ts. The file
    // is copied verbatim between repositories; editing this one alone would
    // silently desynchronise the two, and the failure would only appear in
    // production as a rejected payload. If this fails, either re-copy the file
    // or -- if the contract genuinely changed -- update both repositories and
    // this hash together.
    const bytes = readFileSync("src/contracts/registration.v1.ts");
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(
      "4e950b5bcbc887eecc81118e57d684a3fc560ef844d6f456123d0570a7eb6baf"
    );
  });

  it("labels every skill slug the contract defines, and invents none", () => {
    expect(Object.keys(skillLabels).sort()).toEqual([...SKILL_OPTIONS].sort());
  });
});

describe("the submitted object satisfies RegistrationRequestV1", () => {
  it("builds a payload with exactly the fixture's keys", () => {
    const payload = toPayload(filled);
    expect(Object.keys(payload).sort()).toEqual(Object.keys(fixture).sort());
  });

  it("matches the fixture field for field", () => {
    // The fixture is a hand-written valid payload; the form must produce the
    // same shape from the equivalent answers.
    expect(toPayload(filled)).toEqual(fixture);
  });

  it("sends the three hardcoded fields that have no UI", () => {
    const payload = toPayload(filled);
    expect(payload.ageGroup).toBe("adult");
    expect(payload.guardianAcknowledged).toBe(false);
    expect(payload.nasaStatus).toBe("unsure");
  });

  it("sends an empty honeypot", () => {
    expect(toPayload(filled).website).toBe("");
  });

  it("trims before sending, because the server's bounds are measured after trim", () => {
    const payload = toPayload({ ...filled, fullName: "  Layla Haddad  ", city: " Amman " });
    expect(payload.fullName).toBe("Layla Haddad");
    expect(payload.city).toBe("Amman");
  });

  it("offers only real ISO 3166-1 alpha-2 codes", () => {
    // The server only checks the shape, so an invented code would pass
    // validation and land in the database as data nobody can filter on.
    for (const entry of countries) expect(entry.code).toMatch(/^[A-Z]{2}$/);
    expect(countries.map((entry) => entry.code)).not.toContain("OT");
    expect(countries[0].code).toBe("JO");
  });
});

describe("the two biconditionals the backend enforces in both directions", () => {
  it("clears skillsOther when 'other' is deselected", () => {
    let state = toggleSkill(filled, "other");
    state = { ...state, skillsOther: "Astrophotography" };
    expect(state.skillsOther).toBe("Astrophotography");

    state = toggleSkill(state, "other");
    // Hiding the field is not enough. A stale value reaches the wire and the
    // server rejects it -- on a field the participant can no longer see.
    expect(state.skills).not.toContain("other");
    expect(state.skillsOther).toBe("");
  });

  it("clears teamName when hasTeam becomes false", () => {
    const withTeam = applyConditionalRules({ ...filled, hasTeam: true, teamName: "Antares" });
    expect(withTeam.teamName).toBe("Antares");

    const withoutTeam = applyConditionalRules({ ...withTeam, hasTeam: false });
    expect(withoutTeam.teamName).toBe("");
  });

  it("clears wantsTeamMatch when a team is declared", () => {
    const state = applyConditionalRules({ ...filled, hasTeam: true, wantsTeamMatch: true });
    expect(state.wantsTeamMatch).toBe(false);
  });

  it("never lets a stale value reach the payload, even if the state kept one", () => {
    // Defence in depth: toPayload re-applies the rules, so a future edit that
    // forgets to clear on toggle still cannot produce a rejected submission.
    const stale = { ...filled, hasTeam: false, teamName: "Antares", skillsOther: "Astrophotography" };
    const payload = toPayload(stale);
    expect(payload.teamName).toBe("");
    expect(payload.skillsOther).toBe("");
  });
});

describe("per-step validation mirrors the contract's bounds", () => {
  it("accepts a complete form at every step", () => {
    for (const step of [1, 2, 3, 4, 5, 6, 7, 8] as const) {
      expect(validateStep(step, filled), `step ${step}`).toEqual({});
    }
  });

  it("requires phone — it is not optional", () => {
    expect(validateStep(1, { ...filled, phone: "" })).toHaveProperty("phone");
  });

  it("requires at least one skill", () => {
    expect(validateStep(4, { ...filled, skills: [] })).toHaveProperty("skills");
  });

  it("requires skillsOther only when 'other' is selected", () => {
    expect(validateStep(4, { ...filled, skills: ["other"], skillsOther: "" })).toHaveProperty("skillsOther");
    expect(validateStep(4, { ...filled, skills: ["other"], skillsOther: "Astrophotography" })).toEqual({});
  });

  it("holds the 50-character motivation minimum", () => {
    expect(validateStep(7, { ...filled, motivation: "Space is cool." })).toHaveProperty("motivation");
    expect(validateStep(7, { ...filled, motivation: "x".repeat(50) })).toEqual({});
  });

  it("rejects a non-https profile URL but accepts any host", () => {
    expect(validateStep(6, { ...filled, linkedinUrl: "http://linkedin.com/in/x" })).toHaveProperty("linkedinUrl");
    expect(validateStep(6, { ...filled, linkedinUrl: "not a url" })).toHaveProperty("linkedinUrl");
    expect(validateStep(6, { ...filled, portfolioUrl: "https://example.dev/me" })).toEqual({});
  });

  it("blocks submission without terms or privacy consent", () => {
    expect(validateStep(8, { ...filled, consentTerms: false })).toHaveProperty("consentTerms");
    expect(validateStep(8, { ...filled, consentPrivacy: false })).toHaveProperty("consentPrivacy");
  });

  it("NEVER blocks on consentCommunication, which may be false", () => {
    // The participant is allowed to decline event communications and still
    // register. Validating this field would quietly make it mandatory.
    expect(validateStep(8, { ...filled, consentCommunication: false })).toEqual({});
    expect(toPayload({ ...filled, consentCommunication: false }).consentCommunication).toBe(false);
  });

  it("knows which step to jump to for a server-reported field", () => {
    expect(stepForField("email")).toBe(1);
    expect(stepForField("localEvent")).toBe(2);
    expect(stepForField("skillsOther")).toBe(4);
    expect(stepForField("motivation")).toBe(7);
    expect(stepForField("consentPrivacy")).toBe(8);
    expect(stepForField("somethingNew")).toBe(1);
  });
});

describe("every response gets its own words", () => {
  const ok = (extra: object = {}) => ({
    ok: true as const,
    data: { id: "reg_123", localEvent: "amman" as const, createdAt: "2026-08-29T10:00:00.000Z", ...extra }
  });
  const fail = (code: string, extra: object = {}) => ({
    ok: false as const,
    error: { code: code as never, message: "server text", ...extra }
  });
  const noHeaders = { retryAfter: null };

  /** Narrows away the success case so the failure copy can be read. */
  const failureText = (result: ReturnType<typeof toResult>) => {
    if (result.kind === "success") throw new Error("expected a failure result");
    return result.message;
  };

  it("reads json.data.id on 201, not json.id", () => {
    const result = toResult(201, ok(), noHeaders, "amman");
    expect(result.kind).toBe("success");
    // Reading json.id would yield undefined silently rather than throwing,
    // which is why this asserts the value and not merely the shape.
    expect(result.kind === "success" && result.data.id).toBe("reg_123");
  });

  it("returns the per-field map on 400", () => {
    const result = toResult(400, fail("VALIDATION_ERROR", { fields: { email: ["Enter a valid email."] } }), noHeaders, "amman");
    expect(result).toMatchObject({ kind: "validation", fields: { email: ["Enter a valid email."] } });
  });

  it("offers the contact address on a duplicate", () => {
    const result = toResult(409, fail("DUPLICATE_REGISTRATION"), noHeaders, "amman");
    expect(result.kind).toBe("duplicate");
    expect(failureText(result)).toContain("contact@menaorg.com");
    expect(failureText(result)).toMatch(/already registered/i);
  });

  it("suggests the other city when one is full", () => {
    expect(failureText(toResult(409, fail("CAPACITY_FULL"), noHeaders, "amman"))).toContain("Aqaba");
    expect(failureText(toResult(409, fail("CAPACITY_FULL"), noHeaders, "aqaba"))).toContain("Amman");
  });

  it("respects Retry-After on 429", () => {
    const result = toResult(429, fail("RATE_LIMITED"), { retryAfter: "42" }, "amman");
    expect(result).toMatchObject({ kind: "rateLimited", retryAfterSeconds: 42 });
    expect(failureText(result)).toContain("42 seconds");
  });

  it("says registration is closed on 503", () => {
    expect(toResult(503, fail("REGISTRATION_CLOSED"), noHeaders, "amman").kind).toBe("closed");
  });

  it("surfaces requestId on 500 so it can be quoted", () => {
    const result = toResult(500, fail("INTERNAL_ERROR", { requestId: "req_abc123" }), noHeaders, "amman");
    expect(result).toMatchObject({ kind: "server", requestId: "req_abc123" });
    expect(failureText(result)).toContain("req_abc123");
  });

  it("names the contact address on a network failure", () => {
    expect(messages.network).toContain("contact@menaorg.com");
    expect(messages.network).toMatch(/not saved/i);
  });

  it("gives eight distinct messages — a shared one would be the defect", () => {
    const texts = [
      failureText(toResult(400, fail("VALIDATION_ERROR"), noHeaders, "amman")),
      failureText(toResult(409, fail("DUPLICATE_REGISTRATION"), noHeaders, "amman")),
      failureText(toResult(409, fail("CAPACITY_FULL"), noHeaders, "amman")),
      failureText(toResult(429, fail("RATE_LIMITED"), { retryAfter: "30" }, "amman")),
      failureText(toResult(503, fail("REGISTRATION_CLOSED"), noHeaders, "amman")),
      failureText(toResult(500, fail("INTERNAL_ERROR"), noHeaders, "amman")),
      messages.network,
      messages.notConfigured
    ];
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("treats the three client-fault codes as a server problem, not the user's", () => {
    for (const code of ["ORIGIN_REJECTED", "PAYLOAD_TOO_LARGE", "UNSUPPORTED_MEDIA_TYPE"]) {
      const result = toResult(403, fail(code), noHeaders, "amman");
      expect(result.kind, code).toBe("server");
      expect(failureText(result), code).toContain("contact@menaorg.com");
    }
  });
});

describe("Retry-After parsing", () => {
  it("reads a delta in seconds", () => {
    expect(parseRetryAfter("120")).toBe(120);
  });

  it("reads an HTTP date", () => {
    const now = Date.parse("2026-08-29T10:00:00.000Z");
    expect(parseRetryAfter("Sat, 29 Aug 2026 10:00:30 GMT", now)).toBe(30);
  });

  it("falls back rather than to 0 when the header is missing or unparseable", () => {
    // Counting down from zero would invite the participant to hammer an
    // endpoint that is already rate limiting them.
    expect(parseRetryAfter(null)).toBe(RETRY_AFTER_FALLBACK_SECONDS);
    expect(parseRetryAfter("soon")).toBe(RETRY_AFTER_FALLBACK_SECONDS);
    expect(RETRY_AFTER_FALLBACK_SECONDS).toBeGreaterThan(0);
  });

  it("prefers the real value over the fallback whenever one is readable", () => {
    // The two paths, side by side. `null` is what headers.get returns when the
    // server sets Retry-After but does not expose it cross-origin (P5-D) --
    // indistinguishable, from here, from a response that never had one.
    expect(parseRetryAfter("3")).toBe(3);
    expect(parseRetryAfter(null)).toBe(RETRY_AFTER_FALLBACK_SECONDS);
    expect(parseRetryAfter("3")).not.toBe(RETRY_AFTER_FALLBACK_SECONDS);
  });

  it("uses the real value in the message the participant reads", () => {
    const exposed = toResult(429, { ok: false, error: { code: "RATE_LIMITED" as never, message: "x" } }, { retryAfter: "3" }, "amman");
    const hidden = toResult(429, { ok: false, error: { code: "RATE_LIMITED" as never, message: "x" } }, { retryAfter: null }, "amman");
    expect(exposed).toMatchObject({ kind: "rateLimited", retryAfterSeconds: 3 });
    expect(hidden).toMatchObject({ kind: "rateLimited", retryAfterSeconds: RETRY_AFTER_FALLBACK_SECONDS });
  });
});
