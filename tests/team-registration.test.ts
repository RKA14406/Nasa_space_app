import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { emptyTeamForm, toTeamPayload, validateTeamStep } from "@/lib/team-registration-form";

describe("team registration form", () => {
  it("uses the backend's exact v2 contract", () => {
    const bytes = readFileSync("src/contracts/registration.v2.ts");
    expect(createHash("sha256").update(bytes).digest("hex")).toBe("820a5764cbeb79cfb8990765d029565b794e55463a393f27e2078bfcab2e6a43");
  });
  it("preselects Amman mode without assuming official registration", () => {
    const state = emptyTeamForm("amman");
    expect(state.localEvent).toBe("amman");
    expect(state.participationMode).toBe("amman-in-person");
    expect(state.officialRegistered).toBe(false);
    expect(validateTeamStep(1, state).officialRegistered).toBeTruthy();
  });
  it("normalizes addresses and clears conditional organization and shepherd fields", () => {
    const state = emptyTeamForm("aqaba");
    state.members[0] = { fullName: " Team Lead ", email: " LEAD@EXAMPLE.COM ", phone: " +962790000000 ", under18: false };
    state.affiliated = false;
    state.organizationType = "school";
    state.organizationName = "Old school";
    state.adultShepherd = { fullName: "Old adult", email: "old@example.com", phone: "+962790000000" };
    const payload = toTeamPayload(state);
    expect(payload.contactEmail).toBe("lead@example.com");
    expect(payload.leadFullName).toBe("Team Lead");
    expect(payload.leadEmail).toBe(payload.members[0].email);
    expect(payload.leadPhone).toBe(payload.members[0].phone);
    expect(payload.organizationType).toBe("");
    expect(payload.organizationName).toBe("");
    expect(payload.adultShepherd).toBeNull();
  });
});
