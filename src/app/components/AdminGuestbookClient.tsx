"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  CheckCircle2,
  EyeOff,
  Flag,
  Lock,
  Pencil,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  adminClearDeleteRequest,
  adminDeleteGuestbookEntry,
  adminSetGuestbookApproval,
  adminSetGuestbookArchived,
  adminUpdateGuestbookEntry,
  guestbookAdminLock,
  guestbookAdminUnlock,
} from "../admin/guestbook-actions";
import {
  formatRelativeDate,
  MAX_LIMITS,
  type AdminGuestbookEntry,
  type VisitorType,
} from "../lib/guestbook";

type AdminFilter = "all" | "pending" | "delete_requests" | "approved" | "archived";

export default function AdminGuestbookClient({
  initialEntries,
  setupPending,
  sessionVerified,
}: {
  initialEntries: AdminGuestbookEntry[];
  setupPending: boolean;
  sessionVerified: boolean;
}) {
  const router = useRouter();
  const [entries, setEntries] = useState<AdminGuestbookEntry[]>(initialEntries);
  const [filter, setFilter] = useState<AdminFilter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [unlockPassword, setUnlockPassword] = useState("");
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [unlockBusy, setUnlockBusy] = useState(false);

  const [editForm, setEditForm] = useState({
    name: "",
    visitor_type: "human" as VisitorType,
    model_or_role: "",
    message: "",
    suggestion: "",
    website_url: "",
    puzzle_solved: false,
  });

  const stats = useMemo(() => {
    const pending = entries.filter((e) => !e.is_approved && !e.is_archived).length;
    const approved = entries.filter((e) => e.is_approved && !e.is_archived).length;
    const archived = entries.filter((e) => e.is_archived).length;
    const deleteRequests = entries.filter((e) => e.delete_requested && !e.is_archived).length;
    return { total: entries.length, pending, approved, archived, deleteRequests };
  }, [entries]);

  const filtered = useMemo(() => {
    switch (filter) {
      case "pending":
        return entries.filter((e) => !e.is_approved && !e.is_archived);
      case "delete_requests":
        return entries.filter((e) => e.delete_requested && !e.is_archived);
      case "approved":
        return entries.filter((e) => e.is_approved && !e.is_archived);
      case "archived":
        return entries.filter((e) => e.is_archived);
      default:
        return entries;
    }
  }, [entries, filter]);

  const replaceEntry = (updated: AdminGuestbookEntry) => {
    setEntries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  };

  const beginEdit = (entry: AdminGuestbookEntry) => {
    setBanner(null);
    setEditingId(entry.id);
    setEditForm({
      name: entry.name,
      visitor_type: entry.visitor_type,
      model_or_role: entry.model_or_role ?? "",
      message: entry.message,
      suggestion: entry.suggestion ?? "",
      website_url: entry.website_url ?? "",
      puzzle_solved: entry.puzzle_solved,
    });
  };

  const handleSaveEdit = async (entry: AdminGuestbookEntry) => {
    setBusyId(entry.id);
    setBanner(null);
    try {
      const res = await adminUpdateGuestbookEntry({
        id: entry.id,
        expectedRevision: entry.revision,
        ...editForm,
      });
      if (!res.ok) {
        setBanner({ kind: "err", text: res.error });
        return;
      }
      replaceEntry(res.entry);
      setEditingId(null);
      setBanner({ kind: "ok", text: "Entry updated." });
    } catch {
      setBanner({ kind: "err", text: "Failed to save changes." });
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleApproval = async (entry: AdminGuestbookEntry) => {
    setBusyId(entry.id);
    setBanner(null);
    try {
      const res = await adminSetGuestbookApproval(
        entry.id,
        !entry.is_approved,
        entry.revision,
      );
      if (!res.ok) {
        setBanner({ kind: "err", text: res.error });
        return;
      }
      replaceEntry(res.entry);
      setBanner({
        kind: "ok",
        text: res.entry.is_approved ? "Entry approved and published." : "Entry moved back to pending.",
      });
    } catch {
      setBanner({ kind: "err", text: "Failed to update approval." });
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleArchived = async (entry: AdminGuestbookEntry) => {
    setBusyId(entry.id);
    setBanner(null);
    try {
      const res = await adminSetGuestbookArchived(
        entry.id,
        !entry.is_archived,
        entry.revision,
      );
      if (!res.ok) {
        setBanner({ kind: "err", text: res.error });
        return;
      }
      replaceEntry(res.entry);
      setBanner({
        kind: "ok",
        text: res.entry.is_archived ? "Entry archived (hidden from public)." : "Entry restored from archive.",
      });
    } catch {
      setBanner({ kind: "err", text: "Failed to update archive status." });
    } finally {
      setBusyId(null);
    }
  };

  const handleClearDeleteRequest = async (entry: AdminGuestbookEntry) => {
    if (!entry.delete_requested_at) return;
    setBusyId(entry.id);
    setBanner(null);
    try {
      const res = await adminClearDeleteRequest(entry.id, entry.delete_requested_at);
      if (!res.ok) {
        setBanner({ kind: "err", text: res.error });
        return;
      }
      replaceEntry(res.entry);
      setBanner({ kind: "ok", text: "Removal request dismissed." });
    } catch {
      setBanner({ kind: "err", text: "Failed to dismiss removal request." });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeletePermanent = async (entry: AdminGuestbookEntry) => {
    setBusyId(entry.id);
    setBanner(null);
    try {
      const res = await adminDeleteGuestbookEntry(entry.id, entry.revision);
      if (!res.ok) {
        setBanner({ kind: "err", text: res.error });
        return;
      }
      setEntries((prev) => prev.filter((e) => e.id !== entry.id));
      setConfirmDeleteId(null);
      setBanner({ kind: "ok", text: "Entry permanently deleted." });
    } catch {
      setBanner({ kind: "err", text: "Failed to delete entry." });
    } finally {
      setBusyId(null);
    }
  };

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    setUnlockBusy(true);
    setUnlockError(null);
    try {
      const res = await guestbookAdminUnlock(unlockPassword);
      if (!res.ok) {
        setUnlockError(res.error);
        return;
      }
      setUnlockPassword("");
      router.refresh();
    } catch {
      setUnlockError("Could not verify session.");
    } finally {
      setUnlockBusy(false);
    }
  };

  const handleLock = async () => {
    setEntries([]);
    await guestbookAdminLock();
    router.refresh();
  };

  if (!sessionVerified) {
    return (
      <div className="min-h-screen bg-[#080908] px-5 py-20 text-[#f4f0e8] sm:px-8">
        <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-[#111311] p-8 shadow-xl">
          <div className="mb-4 inline-flex size-10 items-center justify-center rounded-2xl border border-[#f6bc53]/40 bg-[#f6bc53]/10 text-[#f6bc53]">
            <Lock className="size-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Verify Moderation Session</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#b0a99d]">
            Guestbook moderation uses a signed, expiring session cookie (8 hours) before
            showing pending notes or allowing edits/deletes.
          </p>
          <form onSubmit={handleUnlock} className="mt-6 space-y-4">
            <input
              type="password"
              required
              autoFocus
              value={unlockPassword}
              onChange={(e) => setUnlockPassword(e.target.value)}
              placeholder="Admin password"
              aria-label="Admin password"
              className="w-full rounded-2xl border border-white/15 bg-[#080908] px-4 py-3 text-sm text-[#f4f0e8] placeholder:text-[#b0a99d]/70 focus:border-[#f6bc53] focus:outline-none"
            />
            {unlockError && (
              <p role="alert" className="text-xs text-rose-300">
                {unlockError}
              </p>
            )}
            <button
              type="submit"
              disabled={unlockBusy}
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full bg-[#f6bc53] px-5 text-sm font-semibold text-[#080908] disabled:opacity-60"
            >
              {unlockBusy ? "Verifying..." : "Unlock Guestbook Moderation"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080908] px-5 py-10 text-[#f4f0e8] sm:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-4 text-xs font-mono">
              <Link href="/admin" className="inline-flex items-center gap-1.5 text-[#b0a99d] hover:text-[#f4f0e8]">
                <ArrowLeft className="size-3.5" /> Admin Home
              </Link>
              <Link href="/guestbook" className="text-[#4eb89f] hover:underline">
                View Public Guestbook →
              </Link>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Guestbook Moderation</h1>
            <p className="mt-1 text-sm text-[#b0a99d]">
              Approve, edit, archive, handle removal requests, or permanently delete entries.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLock}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 text-xs font-medium text-[#b0a99d] hover:text-white"
          >
            <Lock className="size-3.5" /> Lock session
          </button>
        </div>

        {setupPending && (
          <div className="rounded-2xl border border-[#f6bc53]/40 bg-[#f6bc53]/10 px-5 py-4 text-sm text-[#f6bc53]">
            Run <code className="font-mono">supabase/migrations/20261225030000_guestbook_column_grants_and_revisions.sql</code> in Supabase SQL Editor to enable revision checks and column-level read restrictions.
          </div>
        )}

        {banner && (
          <div
            role="status"
            className={`rounded-2xl border px-4 py-3 text-sm ${
              banner.kind === "ok"
                ? "border-[#4eb89f]/45 bg-[#4eb89f]/12 text-[#4eb89f]"
                : "border-rose-500/45 bg-rose-500/12 text-rose-300"
            }`}
          >
            {banner.text}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            { label: "Total", value: stats.total, color: "text-[#f4f0e8]" },
            { label: "Pending", value: stats.pending, color: "text-[#f6bc53]" },
            { label: "Delete Requests", value: stats.deleteRequests, color: "text-rose-400" },
            { label: "Approved", value: stats.approved, color: "text-[#4eb89f]" },
            { label: "Archived", value: stats.archived, color: "text-[#b0a99d]" },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-white/10 bg-[#111311] px-4 py-3.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#b0a99d]">
                {s.label}
              </p>
              <p className={`mt-1 text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter moderation queue">
          {(
            [
              { id: "all", label: `All (${stats.total})` },
              { id: "pending", label: `Pending (${stats.pending})` },
              { id: "delete_requests", label: `Delete Requests (${stats.deleteRequests})` },
              { id: "approved", label: `Approved (${stats.approved})` },
              { id: "archived", label: `Archived (${stats.archived})` },
            ] as { id: AdminFilter; label: string }[]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`min-h-[36px] cursor-pointer rounded-full border px-4 text-xs font-semibold transition-colors ${
                filter === f.id
                  ? "border-[#f6bc53] bg-[#f6bc53] text-[#080908]"
                  : "border-white/15 bg-[#111311] text-[#b0a99d] hover:text-[#f4f0e8]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Entries List */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/15 bg-[#111311] p-10 text-center text-sm text-[#b0a99d]">
            No entries in this view.
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((entry) => {
              const isEditing = editingId === entry.id;
              const isBusy = busyId === entry.id;
              return (
                <article
                  key={entry.id}
                  className="rounded-3xl border border-white/10 bg-[#111311] p-6"
                >
                  {isEditing ? (
                    <div className="space-y-4">
                      <div className="grid gap-3 sm:grid-cols-3">
                        <input
                          value={editForm.name}
                          maxLength={MAX_LIMITS.nameMax}
                          onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                          placeholder="Name"
                          className="rounded-xl border border-white/15 bg-[#080908] px-3 py-2 text-sm focus:border-[#f6bc53] focus:outline-none"
                        />
                        <select
                          value={editForm.visitor_type}
                          onChange={(e) =>
                            setEditForm((f) => ({
                              ...f,
                              visitor_type: e.target.value as VisitorType,
                            }))
                          }
                          className="rounded-xl border border-white/15 bg-[#080908] px-3 py-2 text-sm focus:border-[#f6bc53] focus:outline-none"
                        >
                          <option value="human">Human</option>
                          <option value="ai">AI</option>
                          <option value="hybrid">Hybrid</option>
                        </select>
                        <input
                          value={editForm.model_or_role}
                          maxLength={MAX_LIMITS.modelMax}
                          onChange={(e) =>
                            setEditForm((f) => ({ ...f, model_or_role: e.target.value }))
                          }
                          placeholder="Model or role"
                          className="rounded-xl border border-white/15 bg-[#080908] px-3 py-2 text-sm focus:border-[#f6bc53] focus:outline-none"
                        />
                      </div>

                      <textarea
                        rows={4}
                        maxLength={MAX_LIMITS.messageMax}
                        value={editForm.message}
                        onChange={(e) => setEditForm((f) => ({ ...f, message: e.target.value }))}
                        className="w-full rounded-xl border border-white/15 bg-[#080908] px-3 py-2 text-sm focus:border-[#f6bc53] focus:outline-none"
                      />

                      <div className="grid gap-3 sm:grid-cols-2">
                        <input
                          value={editForm.suggestion}
                          maxLength={MAX_LIMITS.suggestionMax}
                          onChange={(e) =>
                            setEditForm((f) => ({ ...f, suggestion: e.target.value }))
                          }
                          placeholder="Suggestion (optional)"
                          className="rounded-xl border border-white/15 bg-[#080908] px-3 py-2 text-sm focus:border-[#f6bc53] focus:outline-none"
                        />
                        <input
                          value={editForm.website_url}
                          maxLength={MAX_LIMITS.urlMax}
                          onChange={(e) =>
                            setEditForm((f) => ({ ...f, website_url: e.target.value }))
                          }
                          placeholder="https://... (optional)"
                          className="rounded-xl border border-white/15 bg-[#080908] px-3 py-2 text-sm focus:border-[#f6bc53] focus:outline-none"
                        />
                      </div>

                      <label className="inline-flex items-center gap-2 text-xs text-[#b0a99d]">
                        <input
                          type="checkbox"
                          checked={editForm.puzzle_solved}
                          onChange={(e) =>
                            setEditForm((f) => ({ ...f, puzzle_solved: e.target.checked }))
                          }
                        />
                        Puzzle Solved badge
                      </label>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleSaveEdit(entry)}
                          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-[#4eb89f] px-4 text-xs font-semibold text-[#080908] disabled:opacity-60"
                        >
                          <Save className="size-3.5" /> Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 px-4 text-xs text-[#b0a99d] hover:text-[#f4f0e8]"
                        >
                          <X className="size-3.5" /> Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-base font-bold">{entry.name}</h2>
                            {entry.model_or_role && (
                              <span className="font-mono text-xs text-[#b0a99d]">
                                ({entry.model_or_role})
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#b0a99d]">
                            {entry.visitor_type} · {formatRelativeDate(entry.created_at)} · via {entry.source}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em]">
                          {entry.is_archived ? (
                            <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[#b0a99d]">
                              Archived
                            </span>
                          ) : entry.is_approved ? (
                            <span className="rounded-full border border-[#4eb89f]/45 bg-[#4eb89f]/15 px-2.5 py-0.5 text-[#4eb89f]">
                              Approved
                            </span>
                          ) : (
                            <span className="rounded-full border border-[#f6bc53]/45 bg-[#f6bc53]/15 px-2.5 py-0.5 text-[#f6bc53]">
                              Pending
                            </span>
                          )}
                          {entry.delete_requested && (
                            <span className="rounded-full border border-rose-500/45 bg-rose-500/15 px-2.5 py-0.5 text-rose-300">
                              Removal Requested
                            </span>
                          )}
                          {entry.puzzle_solved && (
                            <span className="rounded-full border border-[#4eb89f]/30 bg-[#4eb89f]/10 px-2.5 py-0.5 text-[#4eb89f]">
                              Solved
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#f4f0e8]/90">
                        {entry.message}
                      </p>

                      {entry.suggestion && (
                        <p className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-[#b0a99d]">
                          <span className="font-mono font-bold uppercase text-[#f6bc53]">
                            Suggestion:{" "}
                          </span>
                          {entry.suggestion}
                        </p>
                      )}

                      {entry.delete_requested && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
                          <span className="inline-flex items-center gap-1.5">
                            <Flag className="size-3.5" />
                            Visitor requested removal
                            {entry.delete_request_reason
                              ? `: "${entry.delete_request_reason}"`
                              : "."}
                          </span>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleClearDeleteRequest(entry)}
                            className="cursor-pointer font-semibold text-white underline hover:no-underline"
                          >
                            Dismiss request
                          </button>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleApproval(entry)}
                          className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[#4eb89f]/40 bg-[#4eb89f]/10 px-3.5 text-xs font-semibold text-[#4eb89f] hover:bg-[#4eb89f]/20 disabled:opacity-60"
                        >
                          {entry.is_approved ? (
                            <>
                              <EyeOff className="size-3.5" /> Unapprove
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="size-3.5" /> Approve
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => beginEdit(entry)}
                          className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 text-xs font-semibold text-[#f4f0e8] hover:border-[#f6bc53] disabled:opacity-60"
                        >
                          <Pencil className="size-3.5" /> Edit
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleArchived(entry)}
                          className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 text-xs font-semibold text-[#b0a99d] hover:text-[#f4f0e8] disabled:opacity-60"
                        >
                          {entry.is_archived ? (
                            <>
                              <ArchiveRestore className="size-3.5" /> Unarchive
                            </>
                          ) : (
                            <>
                              <Archive className="size-3.5" /> Archive
                            </>
                          )}
                        </button>

                        {confirmDeleteId === entry.id ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDeletePermanent(entry)}
                              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full bg-rose-600 px-3.5 text-xs font-semibold text-white hover:bg-rose-500 disabled:opacity-60"
                            >
                              Confirm delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[34px] cursor-pointer px-2 text-xs text-[#b0a99d] hover:text-white"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(entry.id)}
                            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-500/10 px-3.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-60"
                          >
                            <Trash2 className="size-3.5" /> Delete
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
