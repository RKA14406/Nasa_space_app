import type {
  RegistrationErrorCode,
  RegistrationRequestV1,
  RegistrationResponseV1,
  RegistrationSuccessV1
} from "@/contracts/registration.v1";

/**
 * The one place the registration form talks to the backend.
 *
 * NEXT_PUBLIC_API_BASE_URL is baked in at BUILD time and is public — every
 * NEXT_PUBLIC_* value is compiled into a bundle anyone can read, so nothing
 * secret goes near it. Changing it requires a rebuild, not a config change.
 */
export const apiBaseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/$/, "");

export const CONTACT_EMAIL = "contact@menaorg.com";

/** What the form needs to show the participant. One shape per outcome. */
export type SubmitResult =
  | { kind: "success"; data: RegistrationSuccessV1["data"] }
  | { kind: "validation"; fields: Record<string, string[]>; message: string }
  | { kind: "duplicate"; message: string }
  | { kind: "capacity"; message: string }
  | { kind: "rateLimited"; retryAfterSeconds: number; message: string }
  | { kind: "closed"; message: string }
  | { kind: "server"; requestId?: string; message: string }
  | { kind: "network"; message: string };

/**
 * Distinct copy per outcome. A generic "something went wrong" is a defect: the
 * participant cannot tell "you are already registered" from "the server broke",
 * and the two need completely different actions from them.
 *
 * Every failure that the participant cannot fix themselves names the contact
 * address, because the alternative is that they give up silently.
 */
export const messages = {
  duplicate: `You are already registered for this city. If you think that is wrong, or you need to change your registration, email ${CONTACT_EMAIL}.`,
  capacityWithAlternative: (other: "Amman" | "Aqaba") =>
    `This city is now full. There is still space in ${other} — you can go back and choose it, or email ${CONTACT_EMAIL} to ask about a waiting list.`,
  capacityBoth: `Both cities are now full. Email ${CONTACT_EMAIL} to ask about a waiting list.`,
  closed: "Registration is not open at the moment. Please check back, or follow the announcements for the Amman and Aqaba local events.",
  rateLimited: (seconds: number) =>
    `Too many attempts from this connection. You can try again in ${seconds} second${seconds === 1 ? "" : "s"}.`,
  server: (requestId?: string) =>
    requestId
      ? `Something went wrong on our side, and your registration was not saved. Please try again. If it keeps happening, email ${CONTACT_EMAIL} and quote reference ${requestId}.`
      : `Something went wrong on our side, and your registration was not saved. Please try again. If it keeps happening, email ${CONTACT_EMAIL}.`,
  network: `We could not reach the registration service, so your registration was not saved. Check your connection and try again — if it keeps happening, email ${CONTACT_EMAIL}.`,
  validation: "Some answers need fixing before you can submit. They are marked below.",
  notConfigured: `Registration is temporarily unavailable. Please email ${CONTACT_EMAIL}.`
} as const;

/**
 * Used when the real wait cannot be determined. Two different situations reach
 * it and only one is a server problem:
 *
 *  1. The response genuinely carries no Retry-After.
 *  2. It carries one, and the BROWSER will not let us read it. Retry-After is
 *     not a CORS-safelisted response header, so a cross-origin response must
 *     name it in Access-Control-Expose-Headers or `headers.get` returns null
 *     with no error of any kind. The backend did not send that header until
 *     P5-D, which is why every rate limit used to wait exactly this long.
 *
 * Neither case may fall back to 0: counting down from zero invites the
 * participant to hammer an endpoint that is already rate limiting them.
 */
export const RETRY_AFTER_FALLBACK_SECONDS = 60;

/**
 * Retry-After is seconds or an HTTP date. Reads the real value whenever one is
 * readable, and falls back only when it is not.
 */
export function parseRetryAfter(header: string | null, now = Date.now()): number {
  if (!header) return RETRY_AFTER_FALLBACK_SECONDS;
  const seconds = Number(header);
  if (Number.isFinite(seconds) && seconds >= 0) return Math.ceil(seconds);
  const date = Date.parse(header);
  if (Number.isNaN(date)) return RETRY_AFTER_FALLBACK_SECONDS;
  return Math.max(0, Math.ceil((date - now) / 1000));
}

/** Maps a parsed response onto the outcome the form renders. */
export function toResult(
  status: number,
  body: RegistrationResponseV1 | null,
  headers: { retryAfter: string | null },
  submittedCity: "amman" | "aqaba"
): SubmitResult {
  if (status === 201 && body && body.ok) {
    // Read json.data.id, NOT json.id. The envelope is { ok, data: { id, ... } }
    // and reading the wrong one silently yields undefined rather than throwing.
    return { kind: "success", data: body.data };
  }

  const error = body && !body.ok ? body.error : undefined;
  const code = error?.code as RegistrationErrorCode | undefined;

  if (status === 400 || code === "VALIDATION_ERROR") {
    return { kind: "validation", fields: error?.fields ?? {}, message: messages.validation };
  }
  if (code === "DUPLICATE_REGISTRATION") {
    return { kind: "duplicate", message: messages.duplicate };
  }
  if (code === "CAPACITY_FULL") {
    // Suggest the other city, which is only useful if it is not also full. We
    // cannot know that from this response, so the wording offers it as a
    // possibility rather than a promise.
    const other = submittedCity === "amman" ? "Aqaba" : "Amman";
    return { kind: "capacity", message: messages.capacityWithAlternative(other) };
  }
  if (status === 429 || code === "RATE_LIMITED") {
    const seconds = parseRetryAfter(headers.retryAfter);
    return { kind: "rateLimited", retryAfterSeconds: seconds, message: messages.rateLimited(seconds) };
  }
  if (status === 503 || code === "REGISTRATION_CLOSED") {
    return { kind: "closed", message: messages.closed };
  }

  // ORIGIN_REJECTED, PAYLOAD_TOO_LARGE and UNSUPPORTED_MEDIA_TYPE mean this
  // client is misconfigured or misbehaving, not that the participant did
  // anything wrong. They fall through here, which still names the contact
  // address rather than blaming the form's user.
  return { kind: "server", requestId: error?.requestId, message: messages.server(error?.requestId) };
}

export async function submitRegistration(
  payload: RegistrationRequestV1,
  signal?: AbortSignal
): Promise<SubmitResult> {
  if (!apiBaseUrl) {
    return { kind: "server", message: messages.notConfigured };
  }

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}/api/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      // NO credentials. The endpoint is cookie-less and never sends
      // Access-Control-Allow-Credentials, so credentials: "include" would fail
      // CORS outright. This is not an oversight; do not "fix" it.
      signal
    });
  } catch {
    // A failed fetch must never leave a spinner running with no explanation.
    return { kind: "network", message: messages.network };
  }

  let body: RegistrationResponseV1 | null = null;
  try {
    body = (await response.json()) as RegistrationResponseV1;
  } catch {
    body = null;
  }

  return toResult(
    response.status,
    body,
    { retryAfter: response.headers.get("Retry-After") },
    payload.localEvent
  );
}
