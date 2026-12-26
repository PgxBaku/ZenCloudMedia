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
  parseJsonRequestBody,
  parseOptionalText,
} from "@/app/lib/guestbook-server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: RouteContext) {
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
        error: "Rate limit reached. Please wait a minute before trying again.",
      },
      { status: 429 },
    );
  }

  const parsedResult = await parseJsonRequestBody(
    request,
    MAX_LIMITS.deleteBodyBytesMax,
  );
  if ("response" in parsedResult) {
    return parsedResult.response;
  }
  const { body } = parsedResult;

  // Silent honeypot
  if (typeof body.company_fax === "string" && body.company_fax.trim() !== "") {
    return NextResponse.json({ ok: true, requested: true }, { status: 202 });
  }

  const reasonParsed = parseOptionalText(
    body.reason,
    "reason",
    MAX_LIMITS.deleteReasonMax,
  );
  if (reasonParsed.error) {
    return NextResponse.json(
      { ok: false, error: reasonParsed.error },
      { status: 400 },
    );
  }

  try {
    const supabase = createServerClient();
    const { data: existing, error: fetchError } = await supabase
      .from(GUESTBOOK_TABLE)
      .select("id, is_approved, is_archived, delete_requested")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) {
      console.error("Delete-request fetch error:", fetchError.message);
      return NextResponse.json(
        { ok: false, error: "Could not process removal request right now." },
        { status: 500 },
      );
    }

    if (!existing || !existing.is_approved || existing.is_archived) {
      return NextResponse.json(
        { ok: false, error: "Public entry not found." },
        { status: 404 },
      );
    }

    if (existing.delete_requested) {
      return NextResponse.json(
        {
          ok: true,
          alreadyRequested: true,
          message:
            "A removal request for this entry is already pending admin review.",
        },
        { status: 202 },
      );
    }

    const { data: updatedRow, error: updateError } = await supabase
      .from(GUESTBOOK_TABLE)
      .update({
        delete_requested: true,
        delete_requested_at: new Date().toISOString(),
        delete_request_reason: reasonParsed.value,
      })
      .eq("id", id)
      .eq("is_approved", true)
      .eq("is_archived", false)
      .eq("delete_requested", false)
      .select("id")
      .maybeSingle();

    if (updateError) {
      console.error("Delete-request update error:", updateError.message);
      return NextResponse.json(
        { ok: false, error: "Could not record removal request right now." },
        { status: 500 },
      );
    }

    if (!updatedRow) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "This entry is no longer public or already has a pending removal request.",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        requested: true,
        message:
          "Removal request received. An admin will review it shortly.",
      },
      { status: 202 },
    );
  } catch (err) {
    console.error("Delete-request unexpected error:", err);
    return NextResponse.json(
      { ok: false, error: "Unexpected error submitting removal request." },
      { status: 500 },
    );
  }
}
