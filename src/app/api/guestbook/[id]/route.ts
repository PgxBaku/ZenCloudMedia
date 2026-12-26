import { NextResponse } from "next/server";
import { createServerClient } from "@/app/lib/supabase-server";
import {
  GUESTBOOK_TABLE,
  MAX_LIMITS,
  isValidUuid,
} from "@/app/lib/guestbook";
import {
  checkGuestbookRateLimit,
  getClientKey,
  isPuzzleAnswerCorrectForId,
  parseJsonRequestBody,
  validateGuestbookFields,
  verifyEditToken,
} from "@/app/lib/guestbook-server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json(
      { ok: false, error: "Invalid entry ID." },
      { status: 400 },
    );
  }

  if (!checkGuestbookRateLimit(getClientKey(request))) {
    return NextResponse.json(
      {
        ok: false,
        error: "Rate limit reached. Please wait a minute before editing again.",
      },
      { status: 429 },
    );
  }

  const parsedResult = await parseJsonRequestBody(request, MAX_LIMITS.bodyBytesMax);
  if ("response" in parsedResult) {
    return parsedResult.response;
  }
  const { body } = parsedResult;

  const authHeader = request.headers.get("authorization") ?? "";
  const bearerToken = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const bodyToken =
    typeof body.edit_token === "string" ? body.edit_token.trim() : "";
  const providedToken = bearerToken || bodyToken;

  if (!providedToken || providedToken.length > 128) {
    return NextResponse.json(
      {
        ok: false,
        error: "Missing or invalid session edit token.",
      },
      { status: 401 },
    );
  }

  const validated = validateGuestbookFields(body, "human");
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

  try {
    const supabase = createServerClient();
    const { data: existing, error: fetchError } = await supabase
      .from(GUESTBOOK_TABLE)
      .select("id, edit_token_hash, is_approved, is_archived, revision")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) {
      console.error("Guestbook PATCH fetch error:", fetchError.message);
      return NextResponse.json(
        { ok: false, error: "Could not load entry for editing." },
        { status: 500 },
      );
    }

    if (!existing) {
      return NextResponse.json(
        { ok: false, error: "Entry not found." },
        { status: 404 },
      );
    }

    const storedHash = existing.edit_token_hash as string | null;
    if (!verifyEditToken(providedToken, storedHash)) {
      return NextResponse.json(
        { ok: false, error: "Invalid session edit token for this entry." },
        { status: 403 },
      );
    }

    if (existing.is_archived || existing.is_approved) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "This entry has already been reviewed or archived and can no longer be edited. You can request removal instead.",
        },
        { status: 409 },
      );
    }

    const currentRevision =
      typeof existing.revision === "number" && Number.isFinite(existing.revision)
        ? existing.revision
        : 1;

    // Atomic conditional update: guards token validity, moderation state, and revision.
    const { data: updatedRow, error: updateError } = await supabase
      .from(GUESTBOOK_TABLE)
      .update({
        name: fields.name,
        visitor_type: fields.visitor_type,
        model_or_role: fields.model_or_role,
        message: fields.message,
        suggestion: fields.suggestion,
        website_url: fields.website_url,
        puzzle_id: fields.puzzle_answer ? fields.puzzle_id : null,
        puzzle_solved: puzzleSolved,
        updated_at: new Date().toISOString(),
        revision: currentRevision + 1,
        is_approved: false,
      })
      .eq("id", id)
      .eq("edit_token_hash", storedHash!)
      .eq("is_approved", false)
      .eq("is_archived", false)
      .eq("revision", currentRevision)
      .select("id, revision")
      .maybeSingle();

    if (updateError) {
      console.error("Guestbook PATCH update error:", updateError.message);
      return NextResponse.json(
        { ok: false, error: "Could not update your draft right now." },
        { status: 500 },
      );
    }

    if (!updatedRow) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "This entry changed or was moderated while you were editing. It can no longer be updated.",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        pendingModeration: true,
        revision: updatedRow.revision,
        puzzleSolved,
        message: fields.puzzle_answer
          ? puzzleSolved
            ? `Draft updated! Puzzle solved (${fields.puzzle_id}) — it will show the Solved badge once approved.`
            : `Draft updated! That answer didn't match ${fields.puzzle_id}. Check the puzzle hint and try again.`
          : "Draft updated! It remains pending moderation until reviewed.",
      },
      { status: 200 },
    );
  } catch (err) {
    console.error("Guestbook PATCH unexpected error:", err);
    return NextResponse.json(
      { ok: false, error: "Unexpected error updating guestbook entry." },
      { status: 500 },
    );
  }
}
