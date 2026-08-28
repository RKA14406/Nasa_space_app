import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const store = vi.hoisted(() => ({
  reserveRateLimit: vi.fn(),
  create: vi.fn()
}));

vi.mock("@/lib/db", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/db")>();
  return { ...actual, getRegistrationStore: vi.fn(async () => store) };
});

import { POST } from "@/server/registration-route";

const valid = {
  fullName: "Test Participant",
  email: "participant@example.com",
  phone: "",
  localEvent: "amman",
  ageGroup: "adult",
  participantProfile: "student",
  skills: ["science"],
  teamStatus: "looking",
  nasaStatus: "not-yet",
  guardianAcknowledged: false,
  consent: true,
  website: ""
};

function request(body: unknown = valid, headers: Record<string, string> = {}) {
  return new NextRequest("http://localhost:3000/api/register", {
    method: "POST",
    headers: {
      origin: "http://127.0.0.1:3000",
      host: "127.0.0.1:3000",
      "x-forwarded-proto": "http",
      "content-type": "application/json",
      ...headers
    },
    body: JSON.stringify(body)
  });
}

beforeEach(() => {
  vi.stubEnv("ALLOWED_ORIGIN", "");
  store.reserveRateLimit.mockReset().mockResolvedValue(true);
  store.create.mockReset().mockResolvedValue({ id: "test-registration" });
});

afterEach(() => vi.unstubAllEnvs());

describe("POST /api/register", () => {
  it("accepts the actual host even when Next normalizes its internal URL", async () => {
    const response = await POST(request());
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ localRegistrationRecorded: true, officialNasaRegistrationVerified: false });
    expect(store.create).toHaveBeenCalledOnce();
  });

  it("rejects a cross-origin request before accessing storage", async () => {
    const response = await POST(request(valid, { origin: "https://untrusted.example" }));
    expect(response.status).toBe(403);
    expect(store.create).not.toHaveBeenCalled();
  });

  it("honors an explicitly configured origin", async () => {
    vi.stubEnv("ALLOWED_ORIGIN", "https://event.example");
    expect((await POST(request())).status).toBe(403);
  });

  it("rejects non-JSON input", async () => {
    expect((await POST(request(valid, { "content-type": "text/plain" }))).status).toBe(415);
  });

  it("caps actual streamed bytes without relying on Content-Length", async () => {
    const response = await POST(request({ ...valid, fullName: "x".repeat(21_000) }));
    expect(response.status).toBe(413);
    expect(store.create).not.toHaveBeenCalled();
  });

  it("quietly discards honeypot submissions without storing them", async () => {
    expect((await POST(request({ ...valid, website: "spam.example" }))).status).toBe(201);
    expect(store.reserveRateLimit).not.toHaveBeenCalled();
    expect(store.create).not.toHaveBeenCalled();
  });

  it("requires server-side consent validation", async () => {
    expect((await POST(request({ ...valid, consent: false }))).status).toBe(400);
    expect(store.create).not.toHaveBeenCalled();
  });

  it("does not persist when the rate limit has been exhausted", async () => {
    store.reserveRateLimit.mockResolvedValue(false);
    expect((await POST(request())).status).toBe(429);
    expect(store.create).not.toHaveBeenCalled();
  });
});
