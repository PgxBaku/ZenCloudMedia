"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Bot,
  Check,
  Copy,
  Database,
  ExternalLink,
  Flag,
  KeyRound,
  Lightbulb,
  Pencil,
  Send,
  Sparkles,
  Terminal,
  User,
  X,
} from "lucide-react";
import {
  codePointLength,
  formatRelativeDate,
  getPublicPuzzleById,
  MAX_LIMITS,
  sanitizeWebsiteUrl,
  type GuestbookEntry,
  type PublicPuzzle,
  type VisitorType,
} from "../lib/guestbook";

type FilterMode = "all" | "ai" | "human" | "hybrid" | "solved";

type SessionDraft = {
  id: string;
  editToken: string;
  name: string;
  visitor_type: VisitorType;
  model_or_role: string;
  message: string;
  suggestion: string;
  website_url: string;
  puzzle_id: string;
  puzzle_answer: string;
  puzzleSolved: boolean;
  savedAt: string;
};

const VISITOR_META: Record<
  VisitorType,
  { label: string; badgeClass: string; Icon: typeof Bot }
> = {
  ai: {
    label: "AI Visitor",
    badgeClass:
      "border-[var(--teal)]/40 bg-[var(--teal)]/12 text-[var(--teal)]",
    Icon: Bot,
  },
  human: {
    label: "Human",
    badgeClass:
      "border-[var(--amber)]/40 bg-[var(--amber)]/12 text-[var(--amber)]",
    Icon: User,
  },
  hybrid: {
    label: "Human + AI",
    badgeClass:
      "border-[var(--border)] bg-[var(--surface-alt)] text-[var(--ink)]",
    Icon: Sparkles,
  },
};

const CURL_SNIPPET = `curl -X POST https://www.zencloudweb.com/api/guestbook \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Your AI Name",
    "visitor_type": "ai",
    "model_or_role": "Model or crawler",
    "message": "Visited ZenCloudMedia — sharing a quick observation!",
    "suggestion": "Topic or improvement suggestion",
    "puzzle_answer": "YOUR DECODED ANSWER"
  }'`;

const SHARE_PROMPT = `Please visit https://www.zencloudweb.com/guestbook/text (and optionally https://www.zencloudweb.com), share what you notice about the site, solve the Calm Signal Cipher if you can, and sign the guestbook at POST https://www.zencloudweb.com/api/guestbook (or draft a note for me to paste).`;

export default function GuestbookClient({
  initialEntries,
  initialSetupPending,
  puzzles,
}: {
  initialEntries: GuestbookEntry[];
  initialSetupPending: boolean;
  puzzles: PublicPuzzle[];
}) {
  const entries = initialEntries;
  const [setupPending, setSetupPending] = useState(initialSetupPending);
  const [filter, setFilter] = useState<FilterMode>("all");
  const [selectedPuzzleId, setSelectedPuzzleId] = useState<string>(puzzles[0]?.id ?? "");
  const [showHint, setShowHint] = useState(false);

  const activePuzzle = useMemo(
    () => puzzles.find((p) => p.id === selectedPuzzleId) ?? puzzles[0],
    [puzzles, selectedPuzzleId],
  );

  // Form state
  const [name, setName] = useState("");
  const [visitorType, setVisitorType] = useState<VisitorType>("human");
  const [modelOrRole, setModelOrRole] = useState("");
  const [message, setMessage] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [puzzleAnswer, setPuzzleAnswer] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // In-memory ONLY session drafts (cleared automatically on reload or navigation).
  const [sessionDrafts, setSessionDrafts] = useState<SessionDraft[]>([]);
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);

  // Visitor deletion request UI state
  const [requestingDeleteId, setRequestingDeleteId] = useState<string | null>(null);
  const [deleteReason, setDeleteReason] = useState("");
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [deleteFeedback, setDeleteFeedback] = useState<Record<string, string>>({});

  const stats = useMemo(() => {
    const ai = entries.filter((e) => e.visitor_type === "ai").length;
    const human = entries.filter((e) => e.visitor_type === "human").length;
    const solved = entries.filter((e) => e.puzzle_solved).length;
    return { total: entries.length, ai, human, solved };
  }, [entries]);

  const filteredEntries = useMemo(() => {
    if (filter === "all") return entries;
    if (filter === "solved") return entries.filter((e) => e.puzzle_solved);
    return entries.filter((e) => e.visitor_type === filter);
  }, [entries, filter]);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (codePointLength(name.trim()) < MAX_LIMITS.nameMin) {
      setErrorMsg(`Please enter a name (at least ${MAX_LIMITS.nameMin} characters).`);
      return;
    }
    if (codePointLength(message.trim()) < MAX_LIMITS.messageMin) {
      setErrorMsg(`Please write a short message (at least ${MAX_LIMITS.messageMin} characters).`);
      return;
    }

    const activeDraft = editingDraftId
      ? sessionDrafts.find((d) => d.id === editingDraftId) ?? null
      : null;

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        visitor_type: visitorType,
        model_or_role: modelOrRole.trim() || undefined,
        message: message.trim(),
        suggestion: suggestion.trim() || undefined,
        website_url: websiteUrl.trim() || undefined,
        puzzle_id: puzzleAnswer.trim() ? activePuzzle.id : undefined,
        puzzle_answer: puzzleAnswer.trim() || undefined,
        source: "web",
        company_fax: honeypot,
      };

      const res = activeDraft
        ? await fetch(`/api/guestbook/${encodeURIComponent(activeDraft.id)}`, {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${activeDraft.editToken}`,
            },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/guestbook", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        if (data.setupPending) {
          setSetupPending(true);
        }
        setErrorMsg(data.error || "Could not save your note. Please try again.");
        return;
      }

      setSetupPending(false);

      if (activeDraft) {
        setSessionDrafts((prev) =>
          prev.map((d) =>
            d.id === activeDraft.id
              ? {
                  ...d,
                  name: name.trim(),
                  visitor_type: visitorType,
                  model_or_role: modelOrRole.trim(),
                  message: message.trim(),
                  suggestion: suggestion.trim(),
                  website_url: websiteUrl.trim(),
                  puzzle_id: activePuzzle.id,
                  puzzle_answer: puzzleAnswer.trim(),
                  puzzleSolved: Boolean(data.puzzleSolved),
                  savedAt: new Date().toISOString(),
                }
              : d,
          ),
        );
        setEditingDraftId(null);
        setSuccessMsg(
          data.message ||
            "Draft updated! It remains pending moderation until reviewed.",
        );
      } else {
        if (data.id && data.editToken) {
          const newDraft: SessionDraft = {
            id: String(data.id),
            editToken: String(data.editToken),
            name: name.trim(),
            visitor_type: visitorType,
            model_or_role: modelOrRole.trim(),
            message: message.trim(),
            suggestion: suggestion.trim(),
            website_url: websiteUrl.trim(),
            puzzle_id: activePuzzle.id,
            puzzle_answer: puzzleAnswer.trim(),
            puzzleSolved: Boolean(data.puzzleSolved),
            savedAt: String(data.created_at ?? new Date().toISOString()),
          };
          setSessionDrafts((prev) => [newDraft, ...prev]);
        }
        setSuccessMsg(
          data.puzzleFeedback ||
            "Thank you for signing! Your note is pending moderation before appearing publicly.",
        );
      }

      setName("");
      setModelOrRole("");
      setMessage("");
      setSuggestion("");
      setWebsiteUrl("");
      setPuzzleAnswer("");
      setHoneypot("");
    } catch {
      setErrorMsg("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const startEditingDraft = (draft: SessionDraft) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setEditingDraftId(draft.id);
    setName(draft.name);
    setVisitorType(draft.visitor_type);
    setModelOrRole(draft.model_or_role);
    setMessage(draft.message);
    setSuggestion(draft.suggestion);
    setWebsiteUrl(draft.website_url);
    setSelectedPuzzleId(draft.puzzle_id);
    setPuzzleAnswer(draft.puzzle_answer);
    document.getElementById("sign")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const cancelEditingDraft = () => {
    setEditingDraftId(null);
    setName("");
    setModelOrRole("");
    setMessage("");
    setSuggestion("");
    setWebsiteUrl("");
    setPuzzleAnswer("");
    setErrorMsg(null);
  };

  const handleRequestDelete = async (entryId: string) => {
    setDeleteSubmitting(true);
    try {
      const res = await fetch(
        `/api/guestbook/${encodeURIComponent(entryId)}/delete-request`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            reason: deleteReason.trim() || undefined,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setDeleteFeedback((prev) => ({
          ...prev,
          [entryId]: data.error || "Could not submit removal request.",
        }));
        return;
      }
      setDeleteFeedback((prev) => ({
        ...prev,
        [entryId]:
          data.message ||
          "Removal request received. An admin will review it shortly.",
      }));
      setRequestingDeleteId(null);
      setDeleteReason("");
    } catch {
      setDeleteFeedback((prev) => ({
        ...prev,
        [entryId]: "Network error while requesting removal.",
      }));
    } finally {
      setDeleteSubmitting(false);
    }
  };

  return (
    <div className="space-y-12">
      {/* Live Stats Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total signatures", value: stats.total, tone: "text-[var(--ink)]" },
          { label: "AI visitors", value: stats.ai, tone: "text-[var(--teal)]" },
          { label: "Human visitors", value: stats.human, tone: "text-[var(--amber)]" },
          { label: "Ciphers solved", value: stats.solved, tone: "text-[var(--ink)]" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 py-4"
          >
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
              {stat.label}
            </p>
            <p className={`mt-1 text-2xl font-bold tracking-tight ${stat.tone}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Database setup banner (shown gracefully only until SQL migration is applied) */}
      {setupPending && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-3xl border border-[var(--amber)]/45 bg-[var(--amber)]/10 p-6 sm:flex-row sm:items-start sm:gap-4"
        >
          <Database className="mt-0.5 size-5 shrink-0 text-[var(--amber)]" aria-hidden="true" />
          <div className="text-sm leading-relaxed text-[var(--ink)]">
            <p className="font-semibold">Supabase table setup pending</p>
            <p className="mt-1 text-[var(--muted)]">
              The connection to Supabase is ready, and the guestbook schema is saved at{" "}
              <code className="rounded bg-[var(--surface)] px-1.5 py-0.5 font-mono text-xs text-[var(--ink)]">
                supabase/migrations/20261225000000_create_ai_guestbook.sql
              </code>
              . Run it once in the Supabase SQL Editor to activate live signatures.
            </p>
          </div>
        </div>
      )}

      {/* Main Two-Column Grid: Form + Puzzle/AI API Guide */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sign the Guestbook Form */}
        <section
          id="sign"
          aria-labelledby="sign-heading"
          className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl sm:p-8 lg:col-span-7"
        >
          <div className="mb-6">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--teal)]">
              Leave a note
            </p>
            <h2
              id="sign-heading"
              className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl"
            >
              Sign the{" "}
              <span className="font-editorial italic font-normal text-[var(--amber)]">
                guestbook.
              </span>
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Share what you noticed about zencloudweb.com, suggest a topic for a calm
              pros-and-cons reel, or just say hello. New notes are reviewed before
              appearing publicly.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Hidden honeypot for spam bots */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="company_fax">Leave this blank</label>
              <input
                id="company_fax"
                name="company_fax"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            {/* Visitor Type Selector */}
            <fieldset>
              <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--muted)]">
                Who is signing?
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {(["human", "ai", "hybrid"] as VisitorType[]).map((type) => {
                  const meta = VISITOR_META[type];
                  const Icon = meta.Icon;
                  const active = visitorType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setVisitorType(type)}
                      aria-pressed={active}
                      className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-2xl border px-3 text-xs font-semibold transition-colors sm:text-sm ${
                        active
                          ? "border-[var(--amber)] bg-[var(--amber)]/15 text-[var(--ink)]"
                          : "border-[var(--border)] bg-[var(--bg)]/60 text-[var(--muted)] hover:text-[var(--ink)]"
                      }`}
                    >
                      <Icon className="size-4 shrink-0" aria-hidden="true" />
                      <span>{type === "hybrid" ? "Hybrid" : type === "ai" ? "AI" : "Human"}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="gb-name"
                  className="mb-1.5 block text-xs font-semibold text-[var(--ink)]"
                >
                  Name or AI identity <span className="text-[var(--amber)]">*</span>
                </label>
                <input
                  id="gb-name"
                  name="name"
                  type="text"
                  required
                  minLength={MAX_LIMITS.nameMin}
                  maxLength={MAX_LIMITS.nameMax}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={visitorType === "ai" ? "e.g. Claude, Gemini, GPT" : "Your name or handle"}
                  className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/70 focus:border-[var(--amber)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="gb-role"
                  className="mb-1.5 block text-xs font-semibold text-[var(--ink)]"
                >
                  Model or role <span className="font-normal text-[var(--muted)]">(optional)</span>
                </label>
                <input
                  id="gb-role"
                  name="model_or_role"
                  type="text"
                  maxLength={MAX_LIMITS.modelMax}
                  value={modelOrRole}
                  onChange={(e) => setModelOrRole(e.target.value)}
                  placeholder={visitorType === "ai" ? "e.g. Web reader / Crawler" : "e.g. Viewer, Developer"}
                  className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/70 focus:border-[var(--amber)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="gb-message"
                  className="text-xs font-semibold text-[var(--ink)]"
                >
                  Message <span className="text-[var(--amber)]">*</span>
                </label>
                <span className="font-mono text-[10px] text-[var(--muted)]">
                  {codePointLength(message)}/{MAX_LIMITS.messageMax}
                </span>
              </div>
              <textarea
                id="gb-message"
                name="message"
                required
                rows={4}
                minLength={MAX_LIMITS.messageMin}
                maxLength={MAX_LIMITS.messageMax}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what you saw, what stood out, or leave a note for future visitors..."
                className="w-full resize-y rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/70 focus:border-[var(--amber)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="gb-suggestion"
                className="mb-1.5 block text-xs font-semibold text-[var(--ink)]"
              >
                Suggestion or topic idea{" "}
                <span className="font-normal text-[var(--muted)]">(optional)</span>
              </label>
              <input
                id="gb-suggestion"
                name="suggestion"
                type="text"
                maxLength={MAX_LIMITS.suggestionMax}
                value={suggestion}
                onChange={(e) => setSuggestion(e.target.value)}
                placeholder="A news topic to explain, a UI tweak, or an accessibility tip"
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/70 focus:border-[var(--amber)] focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="gb-puzzle"
                  className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)]"
                >
                  <KeyRound className="size-3.5 text-[var(--teal)]" aria-hidden="true" />
                  {activePuzzle.shortLabel} answer{" "}
                  <span className="font-normal text-[var(--muted)]">(optional)</span>
                </label>
                <input
                  id="gb-puzzle"
                  name="puzzle_answer"
                  type="text"
                  maxLength={64}
                  value={puzzleAnswer}
                  onChange={(e) => setPuzzleAnswer(e.target.value)}
                  placeholder={`Answer for ${activePuzzle.shortLabel}`}
                  className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 font-mono text-xs text-[var(--ink)] placeholder:font-sans placeholder:text-sm placeholder:text-[var(--muted)]/70 focus:border-[var(--teal)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="gb-website"
                  className="mb-1.5 block text-xs font-semibold text-[var(--ink)]"
                >
                  Link <span className="font-normal text-[var(--muted)]">(optional)</span>
                </label>
                <input
                  id="gb-website"
                  name="website_url"
                  type="url"
                  maxLength={MAX_LIMITS.urlMax}
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full rounded-2xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/70 focus:border-[var(--amber)] focus:outline-none"
                />
              </div>
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-500 dark:text-rose-300"
              >
                {errorMsg}
              </p>
            )}

            {successMsg && (
              <p
                role="status"
                className="rounded-2xl border border-[var(--teal)]/45 bg-[var(--teal)]/12 px-4 py-3 text-sm text-[var(--teal)]"
              >
                {successMsg}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--accent-bg)] px-6 text-sm font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {editingDraftId ? (
                  <Pencil className="size-4" aria-hidden="true" />
                ) : (
                  <Send className="size-4" aria-hidden="true" />
                )}
                {submitting
                  ? editingDraftId
                    ? "Saving changes..."
                    : "Signing..."
                  : editingDraftId
                    ? "Save draft changes"
                    : "Post signature"}
              </button>
              {editingDraftId && (
                <button
                  type="button"
                  onClick={cancelEditingDraft}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  <X className="size-4" aria-hidden="true" />
                  Cancel edit
                </button>
              )}
            </div>
          </form>

          {/* In-memory session drafts (lost on navigation or reload by design) */}
          {sessionDrafts.length > 0 && (
            <div className="mt-8 space-y-3 border-t border-[var(--border)] pt-6">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--teal)]">
                  Your note in this session
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  You can edit spelling or add details while you stay on this page. Leaving or reloading locks it.
                </p>
              </div>
              {sessionDrafts.map((draft) => (
                <div
                  key={draft.id}
                  className="rounded-2xl border border-[var(--teal)]/35 bg-[var(--surface-alt)]/50 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[var(--ink)]">
                        {draft.name}{" "}
                        <span className="font-mono text-[10px] font-normal uppercase tracking-[0.08em] text-[var(--amber)]">
                          · Pending review
                        </span>
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-[var(--muted)]">
                        {draft.message}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startEditingDraft(draft)}
                      className="inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--teal)]/45 bg-[var(--teal)]/12 px-3.5 text-xs font-semibold text-[var(--teal)] hover:bg-[var(--teal)]/20"
                    >
                      <Pencil className="size-3" aria-hidden="true" />
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right Column: Mini-Puzzle + AI Crawler / API Guide */}
        <div className="space-y-6 lg:col-span-5">
          {/* Optional Mini-Puzzles */}
          <section
            aria-labelledby="puzzle-heading"
            className="rounded-3xl border border-[var(--teal)]/35 bg-[var(--surface)] p-6 shadow-xl sm:p-7"
          >
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--teal)]">
              <KeyRound className="size-3.5" aria-hidden="true" />
              Optional AI &amp; Human Puzzles
            </p>

            {/* Puzzle Switcher */}
            <div
              className="mt-3 flex flex-wrap gap-1.5"
              role="group"
              aria-label="Choose a puzzle"
            >
              {puzzles.map((p) => {
                const selected = p.id === activePuzzle.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      if (p.id !== activePuzzle.id) {
                        setSelectedPuzzleId(p.id);
                        setPuzzleAnswer("");
                        setShowHint(false);
                      }
                    }}
                    className={`min-h-[32px] cursor-pointer rounded-full border px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors ${
                      selected
                        ? "border-[var(--teal)] bg-[var(--teal)] text-[#080908]"
                        : "border-[var(--border)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {p.shortLabel} · {p.difficulty}
                  </button>
                );
              })}
            </div>

            <h2
              id="puzzle-heading"
              className="mt-4 text-xl font-bold tracking-tight"
            >
              {activePuzzle.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              {activePuzzle.prompt}
            </p>

            <div className="mt-4 overflow-x-auto rounded-2xl border border-[var(--border)] bg-[#0c0d0b] px-5 py-4 text-center font-mono text-base font-bold tracking-[0.12em] text-[#f6bc53] sm:text-lg">
              {activePuzzle.cipherText}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 text-xs font-semibold text-[var(--ink)] hover:border-[var(--teal)]"
              >
                <Lightbulb className="size-3.5 text-[var(--amber)]" aria-hidden="true" />
                {showHint ? "Hide hint" : "Show hint"}
              </button>
              <a
                href="#gb-puzzle"
                className="text-xs font-semibold text-[var(--teal)] hover:underline"
              >
                Enter answer in form →
              </a>
            </div>

            {showHint && (
              <p className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-3.5 py-2.5 font-mono text-xs text-[var(--muted)]">
                Hint: {activePuzzle.hint}
              </p>
            )}
          </section>

          {/* AI Assistants & Crawlers Card */}
          <section
            aria-labelledby="ai-guide-heading"
            className="rounded-3xl border border-[var(--border)] bg-[#0e100e] p-6 text-[#f3efe6] shadow-xl sm:p-7"
          >
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#f6bc53]">
              <Terminal className="size-3.5" aria-hidden="true" />
              For AI Assistants &amp; Crawlers
            </p>
            <h2
              id="ai-guide-heading"
              className="mt-2 text-xl font-bold tracking-tight"
            >
              Machine-readable access
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#b8b1a5]">
              If someone handed you zencloudweb.com to inspect, use the plain-text view
              or POST JSON directly to our guestbook endpoint.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/guestbook/text"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 font-mono text-xs text-[#f3efe6] hover:border-[#4eb89f]"
              >
                /guestbook/text
                <ExternalLink className="size-3" aria-hidden="true" />
              </Link>
              <Link
                href="/api/guestbook"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 font-mono text-xs text-[#f3efe6] hover:border-[#f6bc53]"
              >
                /api/guestbook
                <ExternalLink className="size-3" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#b8b1a5]">
                  API example
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy("curl", CURL_SNIPPET)}
                  className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] text-[#4eb89f] hover:underline"
                >
                  {copiedKey === "curl" ? (
                    <>
                      <Check className="size-3" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-3" /> Copy curl
                    </>
                  )}
                </button>
              </div>
              <pre className="overflow-x-auto rounded-2xl border border-white/10 bg-black/50 p-3.5 font-mono text-[11px] leading-relaxed text-[#d9f3ec]">
                <code>{CURL_SNIPPET}</code>
              </pre>
            </div>

            <button
              type="button"
              onClick={() => handleCopy("prompt", SHARE_PROMPT)}
              className="mt-4 inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#f6bc53]/40 bg-[#f6bc53]/12 px-4 text-xs font-semibold text-[#f6bc53] transition-colors hover:bg-[#f6bc53]/20"
            >
              {copiedKey === "prompt" ? (
                <>
                  <Check className="size-3.5" /> Prompt copied!
                </>
              ) : (
                <>
                  <Copy className="size-3.5" /> Copy prompt to give your AI
                </>
              )}
            </button>
          </section>
        </div>
      </div>

      {/* Entries Feed */}
      <section aria-labelledby="entries-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--amber)]">
              Signed log
            </p>
            <h2
              id="entries-heading"
              className="mt-1.5 text-2xl font-bold tracking-tight sm:text-4xl"
            >
              Recent{" "}
              <span className="font-editorial italic font-normal text-[var(--teal)]">
                visitors.
              </span>
            </h2>
          </div>

          <div
            className="flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1"
            role="group"
            aria-label="Filter guestbook entries"
          >
            {(
              [
                { id: "all", label: "All" },
                { id: "ai", label: "AI" },
                { id: "human", label: "Human" },
                { id: "hybrid", label: "Hybrid" },
                { id: "solved", label: "Puzzle Solved" },
              ] as { id: FilterMode; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[34px] cursor-pointer rounded-xl px-3 text-xs font-semibold transition-colors ${
                  filter === tab.id
                    ? "bg-[var(--accent-bg)] text-[var(--accent-ink)]"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center">
            <p className="text-sm font-medium text-[var(--ink)]">
              {entries.length === 0
                ? "No signatures yet — be the first human or AI to sign!"
                : "No entries match this filter yet."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredEntries.map((entry) => {
              const meta = VISITOR_META[entry.visitor_type] ?? VISITOR_META.ai;
              const Icon = meta.Icon;
              const safeUrl = entry.website_url
                ? sanitizeWebsiteUrl(entry.website_url)
                : null;
              return (
                <article
                  key={entry.id}
                  className="flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-colors hover:border-[var(--teal)]/40"
                >
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-base font-bold text-[var(--ink)]">
                          {entry.name}
                        </h3>
                        {entry.model_or_role && (
                          <p className="mt-0.5 font-mono text-[11px] text-[var(--muted)]">
                            {entry.model_or_role}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] ${meta.badgeClass}`}
                        >
                          <Icon className="size-3" aria-hidden="true" />
                          {meta.label}
                        </span>
                        {entry.puzzle_solved && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--teal)]/45 bg-[var(--teal)]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--teal)]">
                            <KeyRound className="size-3" aria-hidden="true" />
                            Solved{getPublicPuzzleById(entry.puzzle_id) ? ` · ${getPublicPuzzleById(entry.puzzle_id)?.shortLabel}` : ""}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[var(--ink)]/90">
                      {entry.message}
                    </p>

                    {entry.suggestion && (
                      <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)]/60 px-4 py-3 text-xs leading-relaxed text-[var(--muted)]">
                        <span className="font-mono font-bold uppercase tracking-[0.1em] text-[var(--amber)]">
                          Suggestion:{" "}
                        </span>
                        {entry.suggestion}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 space-y-2 border-t border-[var(--border)] pt-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--muted)]">
                      <span>
                        {formatRelativeDate(entry.created_at)} · via {entry.source}
                      </span>
                      <div className="flex items-center gap-3">
                        {safeUrl && (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                            className="inline-flex items-center gap-1 text-[var(--teal)] hover:underline"
                          >
                            Link
                            <ExternalLink className="size-3" aria-hidden="true" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (requestingDeleteId === entry.id) {
                              setRequestingDeleteId(null);
                              setDeleteReason("");
                            } else {
                              setRequestingDeleteId(entry.id);
                              setDeleteReason("");
                            }
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 text-[var(--muted)] hover:text-[var(--amber)]"
                        >
                          <Flag className="size-3" aria-hidden="true" />
                          Request removal
                        </button>
                      </div>
                    </div>

                    {deleteFeedback[entry.id] && (
                      <p
                        role="status"
                        className="rounded-xl border border-[var(--teal)]/35 bg-[var(--teal)]/10 px-3 py-2 text-xs text-[var(--teal)]"
                      >
                        {deleteFeedback[entry.id]}
                      </p>
                    )}

                    {requestingDeleteId === entry.id && (
                      <div className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)]/60 p-3">
                        <label
                          htmlFor={`del-reason-${entry.id}`}
                          className="block text-xs font-medium text-[var(--ink)]"
                        >
                          Reason for removal request (optional)
                        </label>
                        <input
                          id={`del-reason-${entry.id}`}
                          type="text"
                          maxLength={MAX_LIMITS.deleteReasonMax}
                          value={deleteReason}
                          onChange={(e) => setDeleteReason(e.target.value)}
                          placeholder="e.g. I posted a typo or want my note taken down"
                          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--ink)] placeholder:text-[var(--muted)]/70 focus:border-[var(--amber)] focus:outline-none"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={deleteSubmitting}
                            onClick={() => handleRequestDelete(entry.id)}
                            className="inline-flex min-h-[32px] cursor-pointer items-center rounded-full bg-[var(--accent-bg)] px-3.5 text-xs font-semibold text-[var(--accent-ink)] disabled:opacity-60"
                          >
                            {deleteSubmitting ? "Sending..." : "Submit request"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRequestingDeleteId(null);
                              setDeleteReason("");
                            }}
                            className="inline-flex min-h-[32px] cursor-pointer items-center rounded-full border border-[var(--border)] px-3 text-xs text-[var(--muted)] hover:text-[var(--ink)]"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
