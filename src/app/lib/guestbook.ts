export type VisitorType = "ai" | "human" | "hybrid";

export type GuestbookEntry = {
  id: string;
  created_at: string;
  name: string;
  visitor_type: VisitorType;
  model_or_role: string | null;
  message: string;
  suggestion: string | null;
  website_url: string | null;
  puzzle_id: string | null;
  puzzle_solved: boolean;
  source: "web" | "api";
};

export type AdminGuestbookEntry = GuestbookEntry & {
  updated_at: string;
  revision: number;
  is_approved: boolean;
  is_archived: boolean;
  archived_at: string | null;
  delete_requested: boolean;
  delete_requested_at: string | null;
  delete_request_reason: string | null;
};

export const GUESTBOOK_TABLE = "ai_guestbook_entries";

export const ACTIVE_PUZZLE = {
  id: "calm-signal-cipher-01",
  title: "The Calm Signal Cipher",
  cipherText: "VRXUFHV ILUVW",
  prompt:
    "Shift each letter backward by 3 positions in the English alphabet (Caesar cipher, shift -3) to reveal ZenCloudMedia's two-word editorial motto.",
  hint: "V -> S, R -> O, X -> U ... Keep the space between the two words.",
  answer: "SOURCES FIRST",
} as const;

export const MAX_LIMITS = {
  nameMin: 2,
  nameMax: 80,
  modelMax: 80,
  messageMin: 5,
  messageMax: 800,
  suggestionMax: 400,
  urlMax: 200,
  puzzleAnswerMax: 64,
  deleteReasonMax: 300,
  bodyBytesMax: 8192,
  deleteBodyBytesMax: 2048,
  pendingQueueMax: 100,
} as const;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(raw: unknown): raw is string {
  return typeof raw === "string" && UUID_REGEX.test(raw);
}

/** Count Unicode code points to align with Postgres char_length(). */
export function codePointLength(str: string): number {
  return [...str].length;
}

export function normalizePuzzleAnswer(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, "")
    .replace(/\s+/g, " ");
}

export function isPuzzleAnswerCorrect(raw: unknown): boolean {
  return normalizePuzzleAnswer(raw) === ACTIVE_PUZZLE.answer;
}

/**
 * Validate and normalize an optional website URL.
 * Rejects non-http(s) schemes, embedded credentials, and canonical URLs exceeding urlMax.
 */
export function sanitizeWebsiteUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    if (parsed.username || parsed.password) {
      return null;
    }
    const normalized = parsed.toString();
    if (codePointLength(normalized) > MAX_LIMITS.urlMax) {
      return null;
    }
    return normalized;
  } catch {
    return null;
  }
}

export function isMissingTableError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return (
    err.code === "42P01" ||
    err.code === "PGRST205" ||
    (typeof err.message === "string" &&
      err.message.toLowerCase().includes("ai_guestbook_entries") &&
      (err.message.toLowerCase().includes("does not exist") ||
        err.message.toLowerCase().includes("schema cache")))
  );
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}
