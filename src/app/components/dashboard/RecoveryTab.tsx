"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Plus,
  ShieldAlert,
  Sparkles,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import type { ErrorCategory, ErrorRule, MitigationAction } from "./data";

const CATEGORIES: ErrorCategory[] = [
  "Quota / Rate Limit",
  "Timeout",
  "Auth / Session",
  "Media Validation",
  "Publish Gate",
];

const MITIGATIONS: MitigationAction[] = [
  "Fallback provider",
  "Retry with backoff",
  "Skip optional step",
  "Quarantine & notify",
];

type RecoveryTabProps = {
  rules: ErrorRule[];
  onToggleRule: (id: string) => void;
  onAddRule: (rule: Omit<ErrorRule, "id" | "hits" | "lastSeen">) => void;
};

export default function RecoveryTab({
  rules,
  onToggleRule,
  onAddRule,
}: RecoveryTabProps) {
  const [pattern, setPattern] = useState("");
  const [category, setCategory] = useState<ErrorCategory>("Quota / Rate Limit");
  const [mitigation, setMitigation] =
    useState<MitigationAction>("Fallback provider");
  const [guidance, setGuidance] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  const [sampleError, setSampleError] = useState(
    "HTTP 429: Rate limit exceeded on primary image backend during Step 5",
  );
  const [matchedRule, setMatchedRule] = useState<ErrorRule | null | "none">(
    null,
  );

  const handleCapture = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pattern.trim();
    if (!cleaned) return;
    onAddRule({
      pattern: cleaned,
      category,
      mitigation,
      guidance:
        guidance.trim() ||
        `Automatically apply "${mitigation}" when future runs encounter "${cleaned}".`,
      enabled: true,
    });
    setPattern("");
    setGuidance("");
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleTestMatch = () => {
    const haystack = sampleError.trim().toLowerCase();
    if (!haystack) {
      setMatchedRule("none");
      return;
    }
    const hit = rules.find(
      (r) => r.enabled && haystack.includes(r.pattern.toLowerCase()),
    );
    setMatchedRule(hit ?? "none");
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1.08fr_0.92fr]">
      {/* Captured Rules Library */}
      <div className="flex h-[460px] flex-col rounded-2xl border border-[var(--border)] bg-[var(--bg)]/60 p-4">
        <div className="mb-3 flex items-center justify-between border-b border-[var(--border)] pb-2.5">
          <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
            <ShieldAlert className="size-3.5 text-[var(--amber)]" aria-hidden="true" />
            Recognized error patterns ({rules.length})
          </p>
          <span className="font-mono text-[10px] text-[var(--teal)]">
            {rules.filter((r) => r.enabled).length} active
          </span>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
          {rules.map((rule) => (
            <div
              key={rule.id}
              className={`rounded-2xl border p-3.5 transition-colors ${
                rule.enabled
                  ? "border-[var(--border)] bg-[var(--surface)]"
                  : "border-[var(--border)]/60 bg-[var(--surface)]/40 opacity-70"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--amber)]">
                    {rule.category}
                  </p>
                  <p className="mt-0.5 truncate font-mono text-xs font-bold text-[var(--ink)]">
                    &ldquo;{rule.pattern}&rdquo;
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleRule(rule.id)}
                  aria-pressed={rule.enabled}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                    rule.enabled
                      ? "border-[#4eb89f]/50 bg-[#4eb89f]/15 text-[var(--teal)]"
                      : "border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)]"
                  }`}
                >
                  {rule.enabled ? (
                    <>
                      <ToggleRight className="size-3" aria-hidden="true" />
                      Active
                    </>
                  ) : (
                    <>
                      <ToggleLeft className="size-3" aria-hidden="true" />
                      Paused
                    </>
                  )}
                </button>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
                {rule.guidance}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2 font-mono text-[10px] text-[var(--muted)]">
                <span className="rounded-full border border-[var(--border)] bg-[var(--surface-alt)] px-2.5 py-0.5 text-[var(--ink)]">
                  Action: {rule.mitigation}
                </span>
                <span>
                  {rule.hits} hits · {rule.lastSeen}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Capture Form + Live Recognizer */}
      <div className="flex h-[460px] flex-col justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[#0e100e] p-5 text-[#f3efe6]">
        <form onSubmit={handleCapture} className="space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#f6bc53]">
              <Plus className="size-3.5" aria-hidden="true" />
              Capture new error response
            </p>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 rounded border border-[#4eb89f]/40 bg-[#4eb89f]/15 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#4eb89f]">
                <CheckCircle2 className="size-2.5" aria-hidden="true" />
                Captured
              </span>
            )}
          </div>

          <label className="block space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#b8b1a5]">
              If an error contains
            </span>
            <input
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="e.g. gateway timeout during upload"
              className="h-9 w-full rounded-xl border border-white/15 bg-white/5 px-3 font-mono text-xs text-[#f3efe6] placeholder:text-white/35 focus:border-[#f6bc53] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="block space-y-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#b8b1a5]">
                Category
              </span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ErrorCategory)}
                className="h-9 w-full rounded-xl border border-white/15 bg-[#171a17] px-2.5 font-mono text-[11px] text-[#f3efe6] focus:border-[#f6bc53] focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#b8b1a5]">
                Suggested response
              </span>
              <select
                value={mitigation}
                onChange={(e) =>
                  setMitigation(e.target.value as MitigationAction)
                }
                className="h-9 w-full rounded-xl border border-white/15 bg-[#171a17] px-2.5 font-mono text-[11px] text-[#f3efe6] focus:border-[#f6bc53] focus:outline-none"
              >
                {MITIGATIONS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#b8b1a5]">
              Recovery note (optional)
            </span>
            <input
              type="text"
              value={guidance}
              onChange={(e) => setGuidance(e.target.value)}
              placeholder="How automation should recover smoothly"
              className="h-9 w-full rounded-xl border border-white/15 bg-white/5 px-3 font-mono text-xs text-[#f3efe6] placeholder:text-white/35 focus:border-[#f6bc53] focus:outline-none"
            />
          </label>

          <button
            type="submit"
            disabled={!pattern.trim()}
            className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#f6bc53] font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#080908] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            Save error rule
          </button>
        </form>

        {/* Test Recognizer */}
        <div className="space-y-2 border-t border-white/10 pt-3">
          <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#4eb89f]">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Test sample (preview only — no recovery executes)
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={sampleError}
              onChange={(e) => setSampleError(e.target.value)}
              aria-label="Sample error response to test"
              className="h-9 min-w-0 flex-1 rounded-xl border border-white/15 bg-white/5 px-3 font-mono text-[11px] text-[#f3efe6] focus:border-[#4eb89f] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleTestMatch}
              className="h-9 shrink-0 cursor-pointer rounded-full border border-[#4eb89f]/50 bg-[#4eb89f]/15 px-3.5 font-mono text-[11px] font-bold text-[#4eb89f] hover:bg-[#4eb89f]/25"
            >
              Test sample
            </button>
          </div>
          <div className="h-[46px] rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-[11px]">
            {matchedRule === null ? (
              <p className="text-[#b8b1a5]">
                Test the sample to see which response would apply.
              </p>
            ) : matchedRule === "none" ? (
              <p className="text-[#f6bc53]">
                Unrecognized response — capture it above so future runs auto-recover.
              </p>
            ) : (
              <p className="truncate text-[#4eb89f]">
                Matched &ldquo;{matchedRule.pattern}&rdquo; → {matchedRule.mitigation}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
