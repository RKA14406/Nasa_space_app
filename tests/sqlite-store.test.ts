import { describe, expect, it } from "vitest";
import { createSqliteStore } from "@/lib/db/sqlite";
import { DuplicateRegistrationError } from "@/lib/db/types";

const input = {
  fullName: "Dana Example",
  email: "dana@example.com",
  phone: "",
  localEvent: "amman" as const,
  ageGroup: "adult" as const,
  participantProfile: "student" as const,
  skills: ["science" as const],
  teamStatus: "looking" as const,
  nasaStatus: "not-yet" as const,
  guardianAcknowledged: false,
  consent: true as const,
  website: ""
};

describe("SQLite registration store", () => {
  it("persists and lists a local registration", async () => {
    const store = createSqliteStore(":memory:");
    const created = await store.create(input, "request-hash");
    const rows = await store.list();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ id: created.id, email: "dana@example.com", localEvent: "amman" });
  });

  it("rejects duplicate email and city pairs", async () => {
    const store = createSqliteStore(":memory:");
    await store.create(input, "request-hash");
    await expect(store.create(input, "request-hash")).rejects.toBeInstanceOf(DuplicateRegistrationError);
  });

  it("applies a persistent rate limit per request hash", async () => {
    const store = createSqliteStore(":memory:");
    expect(await store.reserveRateLimit("same", 60_000, 2)).toBe(true);
    expect(await store.reserveRateLimit("same", 60_000, 2)).toBe(true);
    expect(await store.reserveRateLimit("same", 60_000, 2)).toBe(false);
  });
});
