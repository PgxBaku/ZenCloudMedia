import { createHash, createHmac, randomBytes, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import {
  ACTIVE_PUZZLE,
  codePointLength,
  getPublicPuzzleById,
  MAX_LIMITS,
  normalizePuzzleAnswer,
  sanitizeWebsiteUrl,
  type VisitorType,
} from "./guestbook";

// Server-only puzzle solutions (never imported by client components).
const PUZZLE_ANSWERS: Record<string, string> = {
  "calm-signal-cipher-01": "SOURCES FIRST",
  "editorial-track-logic-02": "WEASSA",
  "quiet-beacon-03": "VERIFY CALM",
};

export function isPuzzleAnswerCorrectForId(
  puzzleId: string,
  rawAnswer: unknown,
): boolean {
  const expected = PUZZLE_ANSWERS[puzzleId];
  if (!expected) return false;
  return normalizePuzzleAnswer(rawAnswer) === expected;
}

// ── Signed Expiring Admin Session for /admin/guestbook ────────────────────

export const GUESTBOOK_ADMIN_COOKIE = "gb_admin_session";
const ADMIN_SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

function getAdminSigningSecret(): string | null {
  const secret = process.env.GUESTBOOK_SESSION_SECRET || process.env.SUPABASE_SECRET_KEY || "";
  return secret.length >= 16 ? secret : null;
}

export function createAdminSessionToken(): string | null {
  const secret = getAdminSigningSecret();
  if (!secret) return null;
  const payload = Buffer.from(
    JSON.stringify({
      role: "gb_admin",
      exp: Date.now() + ADMIN_SESSION_TTL_MS,
      nonce: randomBytes(12).toString("base64url"),
    }),
    "utf8",
  ).toString("base64url");
  const sig = createHmac("sha256", secret).update(payload, "utf8").digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const secret = getAdminSigningSecret();
  if (!secret) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, providedSig] = parts;
  if (!payload || !providedSig) return false;

  const expectedSig = createHmac("sha256", secret)
    .update(payload, "utf8")
    .digest("base64url");
  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || a.length === 0) return false;
  if (!timingSafeEqual(a, b)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return (
      decoded &&
      decoded.role === "gb_admin" &&
      typeof decoded.exp === "number" &&
      decoded.exp > Date.now()
    );
  } catch {
    return false;
  }
}

export function verifyAdminPassword(candidate: string): boolean {
  const adminPass = process.env.ADMIN_PASSWORD ?? "";
  if (!adminPass || !candidate) return false;
  const a = createHash("sha256").update(candidate, "utf8").digest();
  const b = createHash("sha256").update(adminPass, "utf8").digest();
  return timingSafeEqual(a, b);
}

const ALLOWED_VISITOR_TYPES = new Set<VisitorType>(["ai", "human", "hybrid"]);

// Bounded in-memory burst limiter (per warm serverless instance).
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 10;
const MAX_RATE_BUCKETS = 500;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function pruneRateBuckets(now: number) {
  for (const [key, bucket] of rateBuckets) {
    if (now > bucket.resetAt) {
      rateBuckets.delete(key);
    }
  }
  while (rateBuckets.size >= MAX_RATE_BUCKETS) {
    const oldestKey = rateBuckets.keys().next().value;
    if (oldestKey === undefined) break;
    rateBuckets.delete(oldestKey);
  }
}

export function getClientKey(request: Request): string {
  const vercelIp = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
  const realIp = request.headers.get("x-real-ip")?.trim();
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return vercelIp || realIp || forwarded || "unknown";
}

export function checkGuestbookRateLimit(key: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    if (rateBuckets.size >= MAX_RATE_BUCKETS) {
      pruneRateBuckets(now);
    }
    rateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  bucket.count += 1;
  return true;
}

export function generateEditToken(): string {
  return randomBytes(24).toString("base64url");
}

export function hashEditToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function verifyEditToken(provided: string, storedHash: string | null): boolean {
  if (!provided || !storedHash) return false;
  const computedHex = hashEditToken(provided);
  const a = Buffer.from(computedHex, "hex");
  const b = Buffer.from(storedHash, "hex");
  if (a.length !== b.length || a.length === 0) return false;
  return timingSafeEqual(a, b);
}

export function stripControlChars(raw: string): string {
  return raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

export function isExactJsonContentType(request: Request): boolean {
  const rawContentType = request.headers.get("content-type") ?? "";
  const mediaType = rawContentType.split(";")[0]?.trim().toLowerCase() ?? "";
  return mediaType === "application/json";
}

export async function readBoundedText(
  request: Request,
  maxBytes: number,
): Promise<{ text: string } | { tooLarge: true }> {
  const bodyStream = request.body;
  if (!bodyStream) {
    return { text: "" };
  }
  const reader = bodyStream.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return { tooLarge: true };
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { text: new TextDecoder("utf-8", { fatal: false }).decode(combined) };
}

export async function parseJsonRequestBody(
  request: Request,
  maxBytes: number,
): Promise<{ body: Record<string, unknown> } | { response: NextResponse }> {
  if (!isExactJsonContentType(request)) {
    return {
      response: NextResponse.json(
        {
          ok: false,
          error: "Unsupported Media Type. Send Content-Type: application/json.",
        },
        { status: 415 },
      ),
    };
  }

  const declaredLength = Number.parseInt(
    request.headers.get("content-length") ?? "",
    10,
  );
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    return {
      response: NextResponse.json(
        { ok: false, error: `Request body exceeds ${maxBytes} bytes.` },
        { status: 413 },
      ),
    };
  }

  try {
    const readResult = await readBoundedText(request, maxBytes);
    if ("tooLarge" in readResult) {
      return {
        response: NextResponse.json(
          { ok: false, error: `Request body exceeds ${maxBytes} bytes.` },
          { status: 413 },
        ),
      };
    }
    const parsed = JSON.parse(readResult.text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        response: NextResponse.json(
          { ok: false, error: "Expected a JSON object payload." },
          { status: 400 },
        ),
      };
    }
    return { body: parsed as Record<string, unknown> };
  } catch {
    return {
      response: NextResponse.json(
        { ok: false, error: "Invalid JSON body." },
        { status: 400 },
      ),
    };
  }
}

export function parseOptionalText(
  raw: unknown,
  fieldName: string,
  maxLen: number,
): { value: string | null; error?: string } {
  if (raw === undefined || raw === null) return { value: null };
  if (typeof raw !== "string") {
    return { value: null, error: `${fieldName} must be a string.` };
  }
  const cleaned = stripControlChars(raw);
  if (!cleaned) return { value: null };
  if (codePointLength(cleaned) > maxLen) {
    return {
      value: null,
      error: `${fieldName} must be at most ${maxLen} characters.`,
    };
  }
  return { value: cleaned };
}

export type ValidatedGuestbookPayload = {
  name: string;
  visitor_type: VisitorType;
  model_or_role: string | null;
  message: string;
  suggestion: string | null;
  website_url: string | null;
  puzzle_id: string;
  puzzle_answer: string;
};

export function validateGuestbookFields(
  body: Record<string, unknown>,
  defaultVisitorType: VisitorType = "ai",
): { data: ValidatedGuestbookPayload } | { error: string } {
  if (typeof body.name !== "string") {
    return { error: "name is required and must be a string." };
  }
  const name = stripControlChars(body.name);
  const nameLen = codePointLength(name);
  if (nameLen < MAX_LIMITS.nameMin || nameLen > MAX_LIMITS.nameMax) {
    return {
      error: `name must be between ${MAX_LIMITS.nameMin} and ${MAX_LIMITS.nameMax} characters.`,
    };
  }

  if (typeof body.message !== "string") {
    return { error: "message is required and must be a string." };
  }
  const message = stripControlChars(body.message);
  const messageLen = codePointLength(message);
  if (messageLen < MAX_LIMITS.messageMin || messageLen > MAX_LIMITS.messageMax) {
    return {
      error: `message must be between ${MAX_LIMITS.messageMin} and ${MAX_LIMITS.messageMax} characters.`,
    };
  }

  const modelParsed = parseOptionalText(
    body.model_or_role,
    "model_or_role",
    MAX_LIMITS.modelMax,
  );
  if (modelParsed.error) return { error: modelParsed.error };

  const suggestionParsed = parseOptionalText(
    body.suggestion,
    "suggestion",
    MAX_LIMITS.suggestionMax,
  );
  if (suggestionParsed.error) return { error: suggestionParsed.error };

  const puzzleParsed = parseOptionalText(
    body.puzzle_answer,
    "puzzle_answer",
    MAX_LIMITS.puzzleAnswerMax,
  );
  if (puzzleParsed.error) return { error: puzzleParsed.error };

  const puzzleIdParsed = parseOptionalText(
    body.puzzle_id,
    "puzzle_id",
    MAX_LIMITS.puzzleIdMax,
  );
  if (puzzleIdParsed.error) return { error: puzzleIdParsed.error };

  const resolvedPuzzleId = puzzleIdParsed.value ?? ACTIVE_PUZZLE.id;
  if (!getPublicPuzzleById(resolvedPuzzleId)) {
    return {
      error: "Unknown puzzle_id. Fetch GET /api/guestbook for valid puzzle IDs.",
    };
  }

  const rawType =
    typeof body.visitor_type === "string"
      ? body.visitor_type.trim().toLowerCase()
      : defaultVisitorType;
  const visitorType: VisitorType = ALLOWED_VISITOR_TYPES.has(
    rawType as VisitorType,
  )
    ? (rawType as VisitorType)
    : defaultVisitorType;

  let websiteUrl: string | null = null;
  if (body.website_url !== undefined && body.website_url !== null) {
    if (typeof body.website_url !== "string") {
      return { error: "website_url must be a string." };
    }
    const rawWebsite = body.website_url.trim();
    if (rawWebsite) {
      websiteUrl = sanitizeWebsiteUrl(rawWebsite);
      if (!websiteUrl) {
        return {
          error: `website_url must be a valid http:// or https:// URL without credentials and at most ${MAX_LIMITS.urlMax} characters after normalization.`,
        };
      }
    }
  }

  return {
    data: {
      name,
      visitor_type: visitorType,
      model_or_role: modelParsed.value,
      message,
      suggestion: suggestionParsed.value,
      website_url: websiteUrl,
      puzzle_id: resolvedPuzzleId,
      puzzle_answer: puzzleParsed.value ?? "",
    },
  };
}
