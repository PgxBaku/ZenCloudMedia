"use client";

import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { FaFacebookF, FaTiktok, FaYoutube } from "react-icons/fa6";
import { STAGE_META, STAGE_ORDER, type RunItem, type StageKey } from "./data";

const PLATFORM_ICON = {
  youtube: FaYoutube,
  tiktok: FaTiktok,
  facebook: FaFacebookF,
} as const;

type QueueTabProps = {
  runs: RunItem[];
  filter: "all" | StageKey;
  selectedId: string;
  onFilterChange: (next: "all" | StageKey) => void;
  onSelect: (id: string) => void;
  onAdvance: (id: string) => void;
  onReset: () => void;
};

export default function QueueTab({
  runs,
  filter,
  selectedId,
  onFilterChange,
  onSelect,
  onAdvance,
  onReset,
}: QueueTabProps) {
  const visible =
    filter === "all" ? runs : runs.filter((r) => r.stage === filter);
  const active =
    runs.find((r) => r.id === selectedId) ?? visible[0] ?? runs[0];

  const stageFrac =
    (STAGE_ORDER.indexOf(active.stage) + 1) / STAGE_ORDER.length;
  const doneCount = Math.max(1, Math.round(active.steps.length * stageFrac));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter runs by stage"
          className="flex flex-wrap gap-2"
        >
          {(["all", ...STAGE_ORDER] as const).map((key) => {
            const isSelected = filter === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onFilterChange(key)}
                className={`min-h-[36px] cursor-pointer rounded-full border px-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors ${
                  isSelected
                    ? "border-[var(--ink)] bg-[var(--accent-bg)] text-[var(--accent-ink)]"
                    : "border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {key === "all" ? `All (${runs.length})` : STAGE_META[key].label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] px-3.5 font-mono text-[11px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset demo
        </button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="h-[440px] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--bg)]/60 p-4">
          <div className="mb-3 flex items-center justify-between border-b border-[var(--border)] pb-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
            <span>Sample production queue</span>
            <span>Stage</span>
          </div>

          {visible.length === 0 ? (
            <p className="py-16 text-center text-sm text-[var(--muted)]">
              No runs currently in this stage.
            </p>
          ) : (
            <div className="space-y-2.5">
              {visible.map((run) => {
                const isSelected = run.id === active.id;
                const meta = STAGE_META[run.stage];
                return (
                  <button
                    key={run.id}
                    type="button"
                    onClick={() => onSelect(run.id)}
                    aria-pressed={isSelected}
                    className={`w-full cursor-pointer rounded-2xl border p-3.5 text-left transition-colors ${
                      isSelected
                        ? "border-[var(--amber)] bg-[var(--surface)]"
                        : "border-[var(--border)] bg-[var(--surface)]/55 hover:border-[var(--muted)]/50"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                          {run.pipeline} · {run.provider}
                        </p>
                        <p className="mt-0.5 truncate text-sm font-bold text-[var(--ink)]">
                          {run.composition}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-[var(--muted)]">
                          {run.id}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${meta.badge}`}
                      >
                        {meta.label}
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-4 font-mono text-[11px] text-[var(--muted)]">
                      <span className="inline-flex items-center gap-1">
                        <SlidersHorizontal className="size-3" aria-hidden="true" />
                        Stock clips: {run.brollPerCard} · Montage max: {run.montageMax}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3" aria-hidden="true" />
                        {run.updated}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex h-[440px] flex-col justify-between rounded-2xl border border-[var(--border)] bg-[#0e100e] p-5 text-[#f3efe6] shadow-xl">
          <div>
            <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-3.5">
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#f6bc53]">
                  Pipeline · {active.pipeline}
                </p>
                <h3 className="mt-1 truncate text-lg font-bold">
                  {active.composition}
                </h3>
                <p className="mt-0.5 font-mono text-[11px] text-[#b8b1a5]">
                  Tool: {active.provider} · Profile: {active.profile}
                </p>
              </div>
              <span className="shrink-0 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[10px]">
                {active.duration}
              </span>
            </div>

            <div className="mt-3.5 h-[205px] space-y-1.5 overflow-y-auto pr-1">
              {active.steps.map((step, idx) => {
                const done = idx < doneCount;
                return (
                  <div
                    key={step.index}
                    className={`flex items-center justify-between rounded-xl border px-3 py-1.5 font-mono text-[11px] ${
                      done
                        ? "border-[#4eb89f]/35 bg-[#4eb89f]/10 text-[#4eb89f]"
                        : "border-white/10 bg-white/5 text-white/45"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {done ? (
                        <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Circle className="size-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>
                        {step.index}. {step.label}
                      </span>
                    </span>
                    <span className="text-[10px] uppercase">
                      {done ? "done" : "wait"}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#b8b1a5]">
              <span className="inline-flex items-center gap-1.5 text-[#4eb89f]">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                Publishing destinations
              </span>
              <div className="flex items-center gap-1.5">
                {active.targets.map((t) => {
                  const Icon = PLATFORM_ICON[t];
                  return (
                    <span
                      key={t}
                      title={t}
                      className="grid size-6 place-items-center rounded-full border border-white/15 bg-white/10 text-white"
                    >
                      <Icon className="size-3" aria-hidden="true" />
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5">
            <span className="font-mono text-xs text-[#b8b1a5]">
              Steps:{" "}
              <strong className="text-[#f3efe6]">
                {doneCount}/{active.steps.length}
              </strong>
            </span>
            <button
              type="button"
              disabled={active.stage === "ready"}
              onClick={() => onAdvance(active.id)}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full bg-[#f6bc53] px-4 text-xs font-bold uppercase tracking-[0.08em] text-[#080908] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {active.stage === "ready" ? "Ready for review" : "Advance stage"}
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
