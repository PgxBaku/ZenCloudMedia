"use server";

import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { createServerClient } from "@/app/lib/supabase-server";
import {
  GUESTBOOK_TABLE,
  isValidUuid,
  type AdminGuestbookEntry,
  type VisitorType,
} from "@/app/lib/guestbook";
import {
  createAdminSessionToken,
  GUESTBOOK_ADMIN_COOKIE,
  validateGuestbookFields,
  verifyAdminPassword,
  verifyAdminSessionToken,
} from "@/app/lib/guestbook-server";

const ADMIN_SELECT =
  "id, created_at, updated_at, revision, name, visitor_type, model_or_role, message, suggestion, website_url, puzzle_id, puzzle_solved, source, is_approved, is_archived, archived_at, delete_requested, delete_requested_at, delete_request_reason";

// Bounded in-memory throttle for admin unlock attempts (5/min per IP per instance).
const UNLOCK_WINDOW_MS = 60_000;
const UNLOCK_MAX_ATTEMPTS = 5;
const UNLOCK_MAX_BUCKETS = 200;
const unlockBuckets = new Map<string, { count: number; resetAt: number }>();

function checkUnlockThrottle(key: string): boolean {
  const now = Date.now();
  const bucket = unlockBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    for (const [k, b] of unlockBuckets) {
      if (now > b.resetAt) unlockBuckets.delete(k);
    }
    while (unlockBuckets.size >= UNLOCK_MAX_BUCKETS) {
      const oldest = unlockBuckets.keys().next().value;
      if (oldest === undefined) break;
      unlockBuckets.delete(oldest);
    }
    unlockBuckets.set(key, { count: 1, resetAt: now + UNLOCK_WINDOW_MS });
    return true;
  }
  if (bucket.count >= UNLOCK_MAX_ATTEMPTS) return false;
  bucket.count += 1;
  return true;
}

async function getActionClientKey(): Promise<string> {
  const hdrs = await headers();
  return (
    hdrs.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    hdrs.get("x-real-ip")?.trim() ||
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

async function assertSameOrigin() {
  const hdrs = await headers();
  const origin = hdrs.get("origin");
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host");
  const proto =
    hdrs.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    (process.env.NODE_ENV === "production" ? "https" : "http");
  if (!origin || !host) {
    throw new Error("Missing origin header");
  }
  const expectedOrigin = `${proto}://${host}`;
  let parsedOrigin: string;
  try {
    parsedOrigin = new URL(origin).origin;
  } catch {
    throw new Error("Invalid origin header");
  }
  if (parsedOrigin !== expectedOrigin) {
    throw new Error("Cross-origin request rejected");
  }
}

async function requireVerifiedGuestbookAdmin() {
  await assertSameOrigin();
  const jar = await cookies();
  const token = jar.get(GUESTBOOK_ADMIN_COOKIE)?.value;
  if (!verifyAdminSessionToken(token)) {
    throw new Error("Unauthorized");
  }
}

function revalidateGuestbookViews() {
  revalidatePath("/admin/guestbook");
  revalidatePath("/guestbook");
  revalidatePath("/guestbook/text");
  revalidatePath("/api/guestbook");
}

export async function guestbookAdminUnlock(
  password: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  await assertSameOrigin();
  const clientKey = await getActionClientKey();
  if (!checkUnlockThrottle(clientKey)) {
    return {
      ok: false,
      error: "Too many unlock attempts. Please wait a minute and try again.",
    };
  }
  if (!verifyAdminPassword(password)) {
    return { ok: false, error: "Incorrect admin password." };
  }
  const token = createAdminSessionToken();
  if (!token) {
    return { ok: false, error: "Server signing secret is not configured." };
  }
  const jar = await cookies();
  jar.set(GUESTBOOK_ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 60 * 60 * 8,
    path: "/",
  });
  revalidatePath("/admin/guestbook");
  return { ok: true };
}

export async function guestbookAdminLock(): Promise<{ ok: true }> {
  await assertSameOrigin();
  const jar = await cookies();
  jar.delete(GUESTBOOK_ADMIN_COOKIE);
  revalidatePath("/admin/guestbook");
  return { ok: true };
}

export async function adminUpdateGuestbookEntry(input: {
  id: string;
  expectedRevision: number;
  name: string;
  visitor_type: VisitorType;
  model_or_role: string;
  message: string;
  suggestion: string;
  website_url: string;
  puzzle_solved: boolean;
}): Promise<{ ok: true; entry: AdminGuestbookEntry } | { ok: false; error: string }> {
  await requireVerifiedGuestbookAdmin();

  if (!isValidUuid(input.id)) {
    return { ok: false, error: "Invalid entry ID." };
  }

  const validated = validateGuestbookFields(
    {
      name: input.name,
      visitor_type: input.visitor_type,
      model_or_role: input.model_or_role || null,
      message: input.message,
      suggestion: input.suggestion || null,
      website_url: input.website_url || null,
    },
    "human",
  );
  if ("error" in validated) {
    return { ok: false, error: validated.error };
  }
  const fields = validated.data;

  const db = createServerClient();
  const { data, error } = await db
    .from(GUESTBOOK_TABLE)
    .update({
      name: fields.name,
      visitor_type: fields.visitor_type,
      model_or_role: fields.model_or_role,
      message: fields.message,
      suggestion: fields.suggestion,
      website_url: fields.website_url,
      puzzle_solved: Boolean(input.puzzle_solved),
      revision: input.expectedRevision + 1,
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.id)
    .eq("revision", input.expectedRevision)
    .select(ADMIN_SELECT)
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message || "Failed to update entry." };
  }
  if (!data) {
    return {
      ok: false,
      error: "This entry changed since you loaded it. Refresh and try again.",
    };
  }

  revalidateGuestbookViews();
  return { ok: true, entry: data as AdminGuestbookEntry };
}

export async function adminSetGuestbookApproval(
  id: string,
  approved: boolean,
  expectedRevision: number,
): Promise<{ ok: true; entry: AdminGuestbookEntry } | { ok: false; error: string }> {
  await requireVerifiedGuestbookAdmin();
  if (!isValidUuid(id)) return { ok: false, error: "Invalid entry ID." };

  const db = createServerClient();
  const patch: Record<string, unknown> = {
    is_approved: Boolean(approved),
    revision: expectedRevision + 1,
    updated_at: new Date().toISOString(),
  };
  // Permanently revoke visitor edit authority once approved/moderated.
  if (approved) {
    patch.edit_token_hash = null;
  }

  const { data, error } = await db
    .from(GUESTBOOK_TABLE)
    .update(patch)
    .eq("id", id)
    .eq("revision", expectedRevision)
    .select(ADMIN_SELECT)
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message || "Failed to update approval." };
  }
  if (!data) {
    return {
      ok: false,
      error:
        "This entry was modified after you loaded it. Refresh to review the latest version before approving.",
    };
  }

  revalidateGuestbookViews();
  return { ok: true, entry: data as AdminGuestbookEntry };
}

export async function adminSetGuestbookArchived(
  id: string,
  archived: boolean,
  expectedRevision: number,
): Promise<{ ok: true; entry: AdminGuestbookEntry } | { ok: false; error: string }> {
  await requireVerifiedGuestbookAdmin();
  if (!isValidUuid(id)) return { ok: false, error: "Invalid entry ID." };

  const db = createServerClient();
  const patch: Record<string, unknown> = {
    is_archived: Boolean(archived),
    archived_at: archived ? new Date().toISOString() : null,
    revision: expectedRevision + 1,
    updated_at: new Date().toISOString(),
  };
  // Revoke visitor edit authority once archived.
  if (archived) {
    patch.edit_token_hash = null;
  }

  const { data, error } = await db
    .from(GUESTBOOK_TABLE)
    .update(patch)
    .eq("id", id)
    .eq("revision", expectedRevision)
    .select(ADMIN_SELECT)
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message || "Failed to update archive status." };
  }
  if (!data) {
    return {
      ok: false,
      error: "This entry changed since you loaded it. Refresh and try again.",
    };
  }

  revalidateGuestbookViews();
  return { ok: true, entry: data as AdminGuestbookEntry };
}

export async function adminClearDeleteRequest(
  id: string,
  expectedDeleteRequestedAt: string,
): Promise<{ ok: true; entry: AdminGuestbookEntry } | { ok: false; error: string }> {
  await requireVerifiedGuestbookAdmin();
  if (!isValidUuid(id)) return { ok: false, error: "Invalid entry ID." };
  if (!expectedDeleteRequestedAt) {
    return { ok: false, error: "Missing removal request timestamp." };
  }

  const db = createServerClient();
  const { data, error } = await db
    .from(GUESTBOOK_TABLE)
    .update({
      delete_requested: false,
      delete_requested_at: null,
      delete_request_reason: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("delete_requested", true)
    .eq("delete_requested_at", expectedDeleteRequestedAt)
    .select(ADMIN_SELECT)
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message || "Failed to clear removal request." };
  }
  if (!data) {
    return {
      ok: false,
      error: "Removal request changed since you loaded it. Refresh and try again.",
    };
  }

  revalidateGuestbookViews();
  return { ok: true, entry: data as AdminGuestbookEntry };
}

export async function adminDeleteGuestbookEntry(
  id: string,
  expectedRevision: number,
): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireVerifiedGuestbookAdmin();
  if (!isValidUuid(id)) return { ok: false, error: "Invalid entry ID." };

  const db = createServerClient();
  const { data, error } = await db
    .from(GUESTBOOK_TABLE)
    .delete()
    .eq("id", id)
    .eq("revision", expectedRevision)
    .select("id")
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message || "Failed to delete entry." };
  }
  if (!data) {
    return {
      ok: false,
      error: "This entry changed or was already deleted. Refresh and review before deleting.",
    };
  }

  revalidateGuestbookViews();
  return { ok: true };
}
