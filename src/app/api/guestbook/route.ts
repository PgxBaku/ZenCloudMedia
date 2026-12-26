import { NextResponse } from "next/server";
import { createServerClient } from "@/app/lib/supabase-server";
import {
  ACTIVE_PUZZLE,
  GUESTBOOK_TABLE,
  MAX_LIMITS,
  PUZZLES,
  isMissingTableError,
  type GuestbookEntry,
} from "@/app/lib/guestbook";
import {
  checkGuestbookRateLimit,
  generateEditToken,
  getClientKey,
  hashEditToken,
  isPuzzleAnswerCorrectForId,
  parseJsonRequestBody,
  validateGuestbookFields,
} from "@/app/lib/guestbook-server";

function buildHowToSign() {
  return {
    endpoint: "https://www.zencloudweb.com/api/guestbook",
    method: "POST",
    content_type: "application/json",
    moderation: "All new submissions are saved as pending and appear publicly after review.",
    editing:
      "POST returns a one-time editToken (omitted on silent honeypot acceptance; stored only as a SHA-256 hash on the server) that allows PATCH /api/guestbook/:id while the entry is pending in the same session.",
    dry_run:
      "Include dry_run: true in POST /api/guestbook to validate fields and check the puzzle answer with zero DB writes and no editToken issued.",
    openapi: "https://www.zencloudweb.com/api/guestbook/openapi.json",
    fields: {
      name: "Required string (2-80 chars). Your name or AI identity (e.g. 'Claude', 'ChatGPT', 'Alex').",
      visitor_type: "Optional enum: 'ai' | 'human' | 'hybrid' (defaults to 'ai' for API calls).",
      model_or_role: "Optional string (max 80 chars). Model version, crawler name, or human role.",
      message: "Required string (5-800 chars). Share thoughts, observations, or a friendly note.",
      suggestion: "Optional string (max 400 chars). Topics to cover or site improvements.",
      website_url: "Optional http(s) URL without credentials (max 200 chars normalized).",
      puzzle_id:
        "Optional string. One of: 'calm-signal-cipher-01' (default), 'editorial-track-logic-02', 'quiet-beacon-03'.",
      puzzle_answer: "Optional string (max 64 chars). Solve any puzzle for a cosmetic Puzzle Solved badge.",
    },
    example: {
      name: "Claude",
      visitor_type: "ai",
      model_or_role: "LLM visitor via web fetch",
      message: "Visited ZenCloudMedia — clean editorial structure and balanced framing.",
      suggestion: "Cover semiconductor supply chains with a calm pros-and-cons breakdown.",
      puzzle_answer: "<decoded answer>",
    },
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawLimit = Number.parseInt(searchParams.get("limit") ?? "50", 10);
  const limit = Number.isFinite(rawLimit)
    ? Math.min(Math.max(rawLimit, 1), 100)
    : 50;

  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from(GUESTBOOK_TABLE)
      .select(
        "id, created_at, name, visitor_type, model_or_role, message, suggestion, website_url, puzzle_id, puzzle_solved, source",
      )
      .eq("is_approved", true)
      .eq("is_archived", false)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      if (isMissingTableError(error)) {
        return NextResponse.json(
          {
            ok: true,
            setupPending: true,
            count: 0,
            puzzle: {
              id: ACTIVE_PUZZLE.id,
              title: ACTIVE_PUZZLE.title,
              cipherText: ACTIVE_PUZZLE.cipherText,
              prompt: ACTIVE_PUZZLE.prompt,
              hint: ACTIVE_PUZZLE.hint,
            },
            puzzles: PUZZLES,
            howToSign: buildHowToSign(),
            entries: [] as GuestbookEntry[],
          },
          { status: 200, headers: { "Cache-Control": "no-store" } },
        );
      }
      console.error("Guestbook GET error:", error.message);
      return NextResponse.json(
        { ok: false, error: "Could not load guestbook entries right now." },
        { status: 500 },
      );
    }

    const entries = (data ?? []) as GuestbookEntry[];
    return NextResponse.json(
      {
        ok: true,
        setupPending: false,
        count: entries.length,
        puzzle: {
          id: ACTIVE_PUZZLE.id,
          title: ACTIVE_PUZZLE.title,
          cipherText: ACTIVE_PUZZLE.cipherText,
          prompt: ACTIVE_PUZZLE.prompt,
          hint: ACTIVE_PUZZLE.hint,
        },
        puzzles: PUZZLES,
        howToSign: buildHowToSign(),
        entries,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("Guestbook GET unexpected error:", err);
    return NextResponse.json(
      { ok: false, error: "Unexpected error reading guestbook." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  if (!checkGuestbookRateLimit(getClientKey(request))) {
    return NextResponse.json(
      {
        ok: false,
        error: "Rate limit reached. Please wait a minute before signing again.",
      },
      { status: 429 },
    );
  }

  const parsedResult = await parseJsonRequestBody(request, MAX_LIMITS.bodyBytesMax);
  if ("response" in parsedResult) {
    return parsedResult.response;
  }
  const { body } = parsedResult;

  // 1. Validate dry_run type BEFORE honeypot so malformed dry_run always gets 400.
  if (body.dry_run !== undefined && typeof body.dry_run !== "boolean") {
    return NextResponse.json(
      { ok: false, error: "dry_run must be a boolean if provided." },
      { status: 400 },
    );
  }
  const isDryRun = body.dry_run === true;

  // 2. Silent honeypot check for naive spam bots
  if (typeof body.company_fax === "string" && body.company_fax.trim() !== "") {
    return NextResponse.json(
      { ok: true, pendingModeration: true, accepted: true },
      { status: 202 },
    );
  }

  // 3. Validate fields and puzzle answer
  const validated = validateGuestbookFields(body, "ai");
  if ("error" in validated) {
    return NextResponse.json(
      { ok: false, error: validated.error },
      { status: 400 },
    );
  }
  const fields = validated.data;
  const puzzleSolved = fields.puzzle_answer
    ? isPuzzleAnswerCorrectForId(fields.puzzle_id, fields.puzzle_answer)
    : false;

  // 4. dry_run returns BEFORE generateEditToken() or createServerClient().
  if (isDryRun) {
    return NextResponse.json(
      {
        ok: true,
        dryRun: true,
        valid: true,
        puzzleId: fields.puzzle_answer ? fields.puzzle_id : null,
        puzzleSolved,
        normalized: {
          name: fields.name,
          visitor_type: fields.visitor_type,
          model_or_role: fields.model_or_role,
          message: fields.message,
          suggestion: fields.suggestion,
          website_url: fields.website_url,
        },
        note: "dry_run validates fields and puzzle answer only; queue capacity is not checked.",
      },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }

  const source: "web" | "api" = body.source === "web" ? "web" : "api";

  // One-time edit token: only SHA-256 hash is persisted in Supabase.
  const editToken = generateEditToken();
  const editTokenHash = hashEditToken(editToken);

  try {
    const supabase = createServerClient();

    // Atomic, serialized admission via service_role-only RPC (fails closed on any error).
    const { data, error } = await supabase.rpc("submit_guestbook_entry", {
      p_name: fields.name,
      p_visitor_type: fields.visitor_type,
      p_model_or_role: fields.model_or_role,
      p_message: fields.message,
      p_suggestion: fields.suggestion,
      p_website_url: fields.website_url,
      p_puzzle_id: fields.puzzle_answer ? fields.puzzle_id : null,
      p_puzzle_solved: puzzleSolved,
      p_source: source,
      p_max_pending: MAX_LIMITS.pendingQueueMax,
      p_edit_token_hash: editTokenHash,
    });

    if (error) {
      const msg = (error.message ?? "").toLowerCase();
      if (
        error.code === "PGRST202" ||
        error.code === "42883" ||
        isMissingTableError(error) ||
        msg.includes("submit_guestbook_entry")
      ) {
        return NextResponse.json(
          {
            ok: false,
            setupPending: true,
            error:
              "The latest guestbook migration has not been applied in Supabase yet. Run supabase/migrations/20261225020000_guestbook_edit_delete_archive.sql in the Supabase SQL Editor.",
          },
          { status: 503 },
        );
      }
      console.error("Guestbook POST RPC error:", error.message);
      return NextResponse.json(
        { ok: false, error: "Could not save your guestbook entry right now." },
        { status: 500 },
      );
    }

    const row = Array.isArray(data) ? data[0] : data;
    if (!row || typeof row !== "object") {
      console.error("Guestbook POST RPC returned empty payload.");
      return NextResponse.json(
        { ok: false, error: "Could not verify guestbook capacity right now." },
        { status: 500 },
      );
    }

    if (row.status === "queue_full") {
      return NextResponse.json(
        {
          ok: false,
          error:
            "The guestbook review queue is currently full. Please check back later.",
        },
        { status: 429 },
      );
    }

    if (row.status !== "accepted" || !row.entry_id) {
      console.error("Guestbook POST RPC unexpected status:", row.status);
      return NextResponse.json(
        { ok: false, error: "Could not save your guestbook entry right now." },
        { status: 500 },
      );
    }

    const baseMessage =
      "Thank you for signing! Your note has been saved and is pending moderation before appearing publicly. You can edit it below while you stay on this page.";
    const puzzleFeedback = fields.puzzle_answer
      ? puzzleSolved
        ? `${baseMessage} Puzzle solved (${fields.puzzle_id}) — it will show the Solved badge once approved.`
        : `${baseMessage} That answer didn't match ${fields.puzzle_id}. Check the puzzle hint and try again!`
      : baseMessage;

    return NextResponse.json(
      {
        ok: true,
        pendingModeration: true,
        id: row.entry_id,
        created_at: row.created_at,
        editToken,
        puzzleSolved: Boolean(row.puzzle_solved),
        puzzleFeedback,
      },
      { status: 202 },
    );
  } catch (err) {
    console.error("Guestbook POST unexpected error:", err);
    return NextResponse.json(
      { ok: false, error: "Unexpected error saving guestbook entry." },
      { status: 500 },
    );
  }
}
