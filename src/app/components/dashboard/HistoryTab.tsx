"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { FaFacebookF, FaTiktok, FaYoutube } from "react-icons/fa6";
import { INITIAL_HISTORY, type HistoryStatus } from "./data";

const PLATFORM_ICON = {
  youtube: FaYoutube,
  tiktok: FaTiktok,
  facebook: FaFacebookF,
} as const;

const STATUS_STYLE: Record<HistoryStatus, string> = {
  Completed: "border-[#4eb89f]/40 bg-[#4eb89f]/15 text-[var(--teal)]",
  Cancelled: "border-[var(--amber)]/40 bg-[var(--amber)]/12 text-[var(--amber)]",
  Failed: "border-red-500/40 bg-red-500/12 text-red-500",
};

export default function HistoryTab() {
  const [statusFilter, setStatusFilter] = useState<"All" | HistoryStatus>("All");
  const [selectedId, setSelectedId] = useState<string>(INITIAL_HISTORY[0].id);

  const visible = useMemo(
    () =>
      statusFilter === "All"
        ? INITIAL_HISTORY
        : INITIAL_HISTORY.filter((r) => r.status === statusFilter),
    [statusFilter],
  );

  const active =
    INITIAL_HISTORY.find((r) => r.id === selectedId) ?? visible[0] ?? INITIAL_HISTORY[0];

  const completedCount = INITIAL_HISTORY.filter((r) => r.status === "Completed").length;
  const failedCount = INITIAL_HISTORY.filter((r) => r.status === "Failed").length;
  const cancelledCount = INITIAL_HISTORY.filter((r) => r.status === "Cancelled").length;
  const successRate = Math.round((completedCount / INITIAL_HISTORY.length) * 100);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["All", "Completed", "Cancelled", "Failed"] as const).map((status) => {
            const isSelected = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`min-h-[34px] cursor-pointer rounded-full border px-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors ${
                  isSelected
                    ? "border-[var(--ink)] bg-[var(--accent-bg)] text-[var(--accent-ink)]"
                    : "border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 font-mono text-xs text-[var(--muted)]">
          <span>
            <strong className="text-[var(--teal)]">
              {completedCount} of {INITIAL_HISTORY.length}
            </strong>{" "}
            sample runs completed ({failedCount} failed, {cancelledCount} cancelled)
          </span>
          <div className="hidden h-2 w-24 overflow-hidden rounded-full bg-[var(--border)] sm:block">
            <div
              className="h-full rounded-full bg-[var(--teal)]"
              style={{ width: `${successRate}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="h-[370px] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--bg)]/60 p-3">
          <div className="space-y-2">
            {visible.map((item) => {
              const selected = item.id === active.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`flex w-full cursor-pointer flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-left transition-colors ${
                    selected
                      ? "border-[var(--amber)] bg-[var(--surface)]"
                      : "border-[var(--border)] bg-[var(--surface)]/55 hover:border-[var(--muted)]/50"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[var(--ink)]">
                      {item.series}
                    </p>
                    <p className="font-mono text-[11px] text-[var(--muted)]">
                      {item.date} · {item.pipeline} · {item.provider}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-[var(--muted)]">
                      {item.renderTime}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${STATUS_STYLE[item.status]}`}
                    >
                      {item.status}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex h-[370px] flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg)]/60 p-5">
          <div>
            <div className="flex items-center gap-2">
              {active.status === "Completed" ? (
                <CheckCircle2 className="size-4 text-[var(--teal)]" aria-hidden="true" />
              ) : active.status === "Failed" ? (
                <XCircle className="size-4 text-red-500" aria-hidden="true" />
              ) : (
                <Clock className="size-4 text-[var(--amber)]" aria-hidden="true" />
              )}
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                Run summary
              </p>
            </div>
            <h3 className="mt-2 text-lg font-bold text-[var(--ink)]">
              {active.series}
            </h3>
            <p className="mt-0.5 font-mono text-[11px] text-[var(--muted)]">
              {active.id}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
              {active.note}
            </p>
          </div>

          <div className="space-y-3 border-t border-[var(--border)] pt-4 font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Reel length</span>
              <span className="text-[var(--ink)]">{active.duration}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Build time</span>
              <span className="text-[var(--ink)]">{active.renderTime}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted)]">Targets</span>
              <div className="flex items-center gap-1.5">
                {active.targets.map((t) => {
                  const Icon = PLATFORM_ICON[t];
                  return (
                    <span
                      key={t}
                      title={t}
                      className="grid size-6 place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]"
                    >
                      <Icon className="size-3" aria-hidden="true" />
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
