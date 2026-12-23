"use client";

import { CalendarClock, ShieldAlert, ToggleLeft, ToggleRight } from "lucide-react";
import { FaFacebookF, FaTiktok, FaYoutube } from "react-icons/fa6";
import type { ScheduleSlot } from "./data";

const PLATFORM_ICON = {
  youtube: FaYoutube,
  tiktok: FaTiktok,
  facebook: FaFacebookF,
} as const;

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const DAY_SLOTS: Record<string, string[]> = {
  "sched-world": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  "sched-oil": ["Mon", "Tue", "Wed", "Thu", "Fri"],
  "sched-science": ["Tue", "Thu", "Sat"],
  "sched-ai": ["Sun"],
};

type ScheduleTabProps = {
  schedules: ScheduleSlot[];
  staleDays: number;
  onToggle: (id: string) => void;
  onStaleDaysChange: (days: number) => void;
};

export default function ScheduleTab({
  schedules,
  staleDays,
  onToggle,
  onStaleDaysChange,
}: ScheduleTabProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)]/60 p-4">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-[var(--amber)]" aria-hidden="true" />
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--ink)]">
              Pause older drafts for review
            </p>
            <p className="text-xs text-[var(--muted)]">
              Unfinished drafts older than this window are paused so an editor reviews them before publishing.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5" role="group" aria-label="Stale expiry window">
          {[1, 2, 3].map((days) => {
            const active = staleDays === days;
            return (
              <button
                key={days}
                type="button"
                onClick={() => onStaleDaysChange(days)}
                className={`min-h-[34px] cursor-pointer rounded-full border px-3.5 font-mono text-xs font-semibold transition-colors ${
                  active
                    ? "border-[var(--ink)] bg-[var(--accent-bg)] text-[var(--accent-ink)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {days}d
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {schedules.map((slot) => {
          const activeDays = DAY_SLOTS[slot.id] ?? [];
          return (
            <div
              key={slot.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg)]/60 p-4 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                      {slot.pipeline} · {slot.provider}
                    </p>
                    <h3 className="mt-1 text-base font-bold text-[var(--ink)]">
                      {slot.series}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggle(slot.id)}
                    aria-pressed={slot.enabled}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.08em] transition-colors ${
                      slot.enabled
                        ? "border-[#4eb89f]/50 bg-[#4eb89f]/15 text-[var(--teal)]"
                        : "border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)]"
                    }`}
                  >
                    {slot.enabled ? (
                      <>
                        <ToggleRight className="size-3.5" aria-hidden="true" />
                        Active
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="size-3.5" aria-hidden="true" />
                        Paused
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {DAYS.map((day) => {
                    const scheduled = activeDays.includes(day) && slot.enabled;
                    return (
                      <span
                        key={day}
                        className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          scheduled
                            ? "border-[var(--amber)]/50 bg-[var(--amber)]/15 text-[var(--amber)]"
                            : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]/60"
                        }`}
                      >
                        {day}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3 font-mono text-[11px] text-[var(--muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock className="size-3.5 text-[var(--teal)]" aria-hidden="true" />
                  {slot.cadence} · {slot.windowUtc}
                </span>
                <div className="flex items-center gap-1.5">
                  {slot.targets.map((t) => {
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
          );
        })}
      </div>

      <p className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-alt)]/50 px-4 py-2.5 font-mono text-[11px] text-[var(--muted)]">
        Sample schedules only. Toggling a series updates the active slot count.
      </p>
    </div>
  );
}
