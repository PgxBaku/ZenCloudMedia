import type { Metadata } from "next";
import { cookies } from "next/headers";
import AdminGuestbookClient from "@/app/components/AdminGuestbookClient";
import {
  GUESTBOOK_TABLE,
  type AdminGuestbookEntry,
} from "@/app/lib/guestbook";
import {
  GUESTBOOK_ADMIN_COOKIE,
  verifyAdminSessionToken,
} from "@/app/lib/guestbook-server";
import { createServerClient } from "@/app/lib/supabase-server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Guestbook Moderation",
  robots: { index: false, follow: false },
};

async function loadAllEntries(): Promise<{
  entries: AdminGuestbookEntry[];
  setupPending: boolean;
}> {
  try {
    const db = createServerClient();
    const { data, error } = await db
      .from(GUESTBOOK_TABLE)
      .select(
        "id, created_at, updated_at, revision, name, visitor_type, model_or_role, message, suggestion, website_url, puzzle_id, puzzle_solved, source, is_approved, is_archived, archived_at, delete_requested, delete_requested_at, delete_request_reason",
      )
      .order("created_at", { ascending: false })
      .limit(250);

    if (error) {
      return { entries: [], setupPending: true };
    }
    return { entries: (data ?? []) as AdminGuestbookEntry[], setupPending: false };
  } catch {
    return { entries: [], setupPending: true };
  }
}

export default async function AdminGuestbookPage() {
  const jar = await cookies();
  const sessionVerified = verifyAdminSessionToken(
    jar.get(GUESTBOOK_ADMIN_COOKIE)?.value,
  );

  // Never query or pass private/pending rows unless the signed expiring cookie is valid.
  if (!sessionVerified) {
    return (
      <AdminGuestbookClient
        key="locked"
        initialEntries={[]}
        setupPending={false}
        sessionVerified={false}
      />
    );
  }

  const { entries, setupPending } = await loadAllEntries();
  return (
    <AdminGuestbookClient
      key="unlocked"
      initialEntries={entries}
      setupPending={setupPending}
      sessionVerified={true}
    />
  );
}
