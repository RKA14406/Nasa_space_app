import { createHash } from "node:crypto";
// Retained source only: the GitHub Pages edition has no API route or local submissions.
import { NextResponse, type NextRequest } from "next/server";
import { getRegistrationStore, DuplicateRegistrationError } from "@/lib/db";
import { registrationSchema } from "@/lib/registration-schema";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 20_000;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_ATTEMPTS = 5;

function requestHash(request: NextRequest) {
  const identifier =
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local-development";
  const salt = process.env.RATE_LIMIT_SALT || "spaceapps-jordan-local-development";
  return createHash("sha256").update(`${salt}:${identifier}`).digest("hex");
}

function isAllowedOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const originUrl = new URL(origin);
    if (process.env.ALLOWED_ORIGIN) {
      return originUrl.origin === new URL(process.env.ALLOWED_ORIGIN).origin;
    }

    const host = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host");
    const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || request.nextUrl.protocol.replace(":", "");
    return Boolean(host) && originUrl.host === host && originUrl.protocol === `${protocol}:`;
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ message: "This request did not come from an allowed origin." }, { status: 403 });
  }
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({ message: "Expected a JSON request." }, { status: 415 });
  }
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ message: "The submission is too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    const reader = request.body?.getReader();
    if (!reader) throw new SyntaxError("Missing request body");
    const decoder = new TextDecoder();
    let rawBody = "";
    let receivedBytes = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        receivedBytes += value.byteLength;
        if (receivedBytes > MAX_BODY_BYTES) {
          await reader.cancel();
          return NextResponse.json({ message: "The submission is too large." }, { status: 413 });
        }
        rawBody += decoder.decode(value, { stream: true });
      }
      rawBody += decoder.decode();
    } finally {
      reader.releaseLock();
    }
    body = JSON.parse(rawBody) as unknown;
  } catch {
    return NextResponse.json({ message: "The submission could not be read." }, { status: 400 });
  }

  const parsed = registrationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "Review the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  if (parsed.data.website) {
    return NextResponse.json({ ok: true, localRegistrationRecorded: true }, { status: 201 });
  }

  const hash = requestHash(request);
  try {
    const store = await getRegistrationStore();
    if (!(await store.reserveRateLimit(hash, RATE_LIMIT_WINDOW_MS, RATE_LIMIT_ATTEMPTS))) {
      return NextResponse.json({ message: "Too many attempts. Please try again in a few minutes." }, { status: 429 });
    }
    const registration = await store.create(parsed.data, hash);
    return NextResponse.json(
      {
        ok: true,
        localRegistrationRecorded: true,
        officialNasaRegistrationVerified: false,
        registrationId: registration.id
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof DuplicateRegistrationError) {
      return NextResponse.json({ message: error.message, duplicate: true }, { status: 409 });
    }
    console.error("Registration persistence failed", error instanceof Error ? error.name : "UnknownError");
    return NextResponse.json({ message: "Registration could not be recorded. Please try again later." }, { status: 500 });
  }
}
