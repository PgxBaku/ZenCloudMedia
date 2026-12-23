"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Search, Trash2 } from "lucide-react";
import { INITIAL_LOGS, type LogEntry, type LogLevel } from "./data";

const LEVEL_STYLES: Record<LogLevel, string> = {
  INFO: "border-white/15 bg-white/5 text-[#b8b1a5]",
  WARN: "border-[#f6bc53]/40 bg-[#f6bc53]/12 text-[#f6bc53]",
  PASS: "border-[#4eb89f]/40 bg-[#4eb89f]/12 text-[#4eb89f]",
};

export default function LogsTab() {
  const [entries, setEntries] = useState<LogEntry[]>(INITIAL_LOGS);
  const [levelFilter, setLevelFilter] = useState<"ALL" | LogLevel>("ALL");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((item) => {
      if (levelFilter !== "ALL" && item.level !== levelFilter) return false;
      if (!q) return true;
      return (
        item.message.toLowerCase().includes(q) ||
        item.run.toLowerCase().includes(q) ||
        item.step.toLowerCase().includes(q)
      );
    });
  }, [entries, levelFilter, query]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(["ALL", "INFO", "WARN", "PASS"] as const).map((lvl) => {
            const active = levelFilter === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`min-h-[34px] cursor-pointer rounded-full border px-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] transition-colors ${
                  active
                    ? "border-[var(--ink)] bg-[var(--accent-bg)] text-[var(--accent-ink)]"
                    : "border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {lvl}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-[var(--muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter logs..."
              aria-label="Filter logs"
              className="h-[34px] rounded-full border border-[var(--border)] bg-[var(--surface-alt)] pl-8 pr-3 font-mono text-xs text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--amber)] focus:outline-none"
            />
          </div>
          {entries.length > 0 ? (
            <button
              type="button"
              onClick={() => setEntries([])}
              className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] px-3 font-mono text-[11px] text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              Clear view
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setEntries(INITIAL_LOGS);
                setLevelFilter("ALL");
                setQuery("");
              }}
              className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] px-3 font-mono text-[11px] text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Restore examples
            </button>
          )}
        </div>
      </div>

      <div className="h-[380px] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[#0e100e] p-4 font-mono text-[12px] text-[#f3efe6]">
        {filtered.length === 0 ? (
          <p className="py-24 text-center text-[#b8b1a5]">
            No matching log lines in this view.
          </p>
        ) : (
          <div className="space-y-1.5">
            {filtered.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-wrap items-baseline gap-2 rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2"
              >
                <span className="text-[11px] text-[#b8b1a5]">{entry.ts}</span>
                <span
                  className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${LEVEL_STYLES[entry.level]}`}
                >
                  {entry.level}
                </span>
                <span className="text-[10px] font-semibold text-[#f6bc53]">
                  [{entry.step}]
                </span>
                <span className="text-[11px] text-[#b8b1a5]/80">
                  {entry.run}
                </span>
                <span className="text-[#f3efe6]">{entry.message}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="font-mono text-[11px] text-[var(--muted)]">
        Showing {filtered.length} of {entries.length} sample events
      </p>
    </div>
  );
}
