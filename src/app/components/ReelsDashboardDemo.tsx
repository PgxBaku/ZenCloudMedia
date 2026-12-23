"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  CalendarClock,
  FileCode2,
  History,
  Layers,
  ListChecks,
  Lock,
  LockOpen,
  ScrollText,
  ShieldAlert,
} from "lucide-react";
import FileEditorTab from "./dashboard/FileEditorTab";
import HistoryTab from "./dashboard/HistoryTab";
import LiveViewTab from "./dashboard/LiveViewTab";
import LogsTab from "./dashboard/LogsTab";
import QueueTab from "./dashboard/QueueTab";
import RecoveryTab from "./dashboard/RecoveryTab";
import ScheduleTab from "./dashboard/ScheduleTab";
import {
  INITIAL_ERROR_RULES,
  INITIAL_RUNS,
  INITIAL_SCHEDULES,
  PROVIDERS,
  STAGE_ORDER,
  type DashboardTabId,
  type ErrorRule,
  type RunItem,
  type ScheduleSlot,
  type StageKey,
} from "./dashboard/data";

const TABS: {
  id: DashboardTabId;
  label: string;
  caption: string;
  icon: typeof ListChecks;
}[] = [
  {
    id: "queue",
    label: "Queue",
    caption: "Manage staged episodes & audit gates",
    icon: ListChecks,
  },
  {
    id: "schedule",
    label: "Schedule",
    caption: "Recurring slots & stale-draft guards",
    icon: CalendarClock,
  },
  {
    id: "live",
    label: "Live View",
    caption: "Real-time frame assembly & loudness monitor",
    icon: Activity,
  },
  {
    id: "logs",
    label: "Logs",
    caption: "Filterable audit stream by severity & step",
    icon: ScrollText,
  },
  {
    id: "history",
    label: "History",
    caption: "Run outcomes and build times",
    icon: History,
  },
  {
    id: "recovery",
    label: "Error Rules",
    caption: "Capture responses for automated mitigation",
    icon: ShieldAlert,
  },
  {
    id: "files",
    label: "File Editor",
    caption: "Edit scripts, captions & prompts in-browser",
    icon: FileCode2,
  },
];

export default function ReelsDashboardDemo() {
  const [activeTab, setActiveTab] = useState<DashboardTabId>("queue");
  const [scrollLock, setScrollLock] = useState<boolean>(true);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [runs, setRuns] = useState<RunItem[]>(INITIAL_RUNS);
  const [filter, setFilter] = useState<"all" | StageKey>("all");
  const [selectedId, setSelectedId] = useState<string>(INITIAL_RUNS[0].id);
  const [schedules, setSchedules] = useState<ScheduleSlot[]>(INITIAL_SCHEDULES);
  const [staleDays, setStaleDays] = useState<number>(2);
  const [liveRunning, setLiveRunning] = useState<boolean>(false);
  const [errorRules, setErrorRules] = useState<ErrorRule[]>(INITIAL_ERROR_RULES);

  const trackRef = useRef<HTMLDivElement>(null);

  const activeIndex = useMemo(
    () => TABS.findIndex((t) => t.id === activeTab),
    [activeTab],
  );
  const activeMeta = TABS[activeIndex] ?? TABS[0];

  const activeScheduleCount = useMemo(
    () => schedules.filter((s) => s.enabled).length,
    [schedules],
  );

  // Sync active tab + progress bar with window scroll when scroll lock is active
  useEffect(() => {
    if (!scrollLock) return;

    let rafId = 0;
    const updateFromScroll = () => {
      const track = trackRef.current;
      if (!track) return;
      const isDesktop = window.innerWidth >= 1024;
      if (!isDesktop) return;

      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const passed = Math.min(scrollable, Math.max(0, -rect.top));
      const ratio = passed / scrollable;
      setScrollProgress(ratio);

      const nextIdx = Math.min(
        TABS.length - 1,
        Math.floor(ratio * TABS.length * 0.999),
      );
      const nextTab = TABS[nextIdx]?.id;
      if (nextTab) setActiveTab(nextTab);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateFromScroll();
      });
    };

    updateFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [scrollLock]);

  // Clicking a tab jumps to its scroll stop when scroll lock is on (desktop)
  const handleSelectTab = useCallback(
    (tabId: DashboardTabId) => {
      setActiveTab(tabId);
      const idx = TABS.findIndex((t) => t.id === tabId);
      if (idx < 0) return;
      const frac = TABS.length > 1 ? idx / (TABS.length - 1) : 0;
      setScrollProgress(frac);

      if (scrollLock && typeof window !== "undefined" && window.innerWidth >= 1024) {
        const track = trackRef.current;
        if (track) {
          const trackTop = track.getBoundingClientRect().top + window.scrollY;
          const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
          const targetY =
            trackTop + scrollable * ((idx + 0.15) / TABS.length);
          window.scrollTo({ top: targetY, behavior: "smooth" });
        }
      }
    },
    [scrollLock],
  );

  const advanceStage = (id: string) => {
    setRuns((prev) =>
      prev.map((run) => {
        if (run.id !== id) return run;
        const idx = STAGE_ORDER.indexOf(run.stage);
        const nextStage = STAGE_ORDER[Math.min(STAGE_ORDER.length - 1, idx + 1)];
        return { ...run, stage: nextStage, updated: "Updated now" };
      }),
    );
  };

  const resetQueue = () => {
    setRuns(INITIAL_RUNS);
    setFilter("all");
    setSelectedId(INITIAL_RUNS[0].id);
  };

  const toggleSchedule = (id: string) => {
    setSchedules((prev) =>
      prev.map((slot) =>
        slot.id === id ? { ...slot, enabled: !slot.enabled } : slot,
      ),
    );
  };

  const toggleErrorRule = (id: string) => {
    setErrorRules((prev) =>
      prev.map((rule) =>
        rule.id === id ? { ...rule, enabled: !rule.enabled } : rule,
      ),
    );
  };

  const addErrorRule = (
    rule: Omit<ErrorRule, "id" | "hits" | "lastSeen">,
  ) => {
    const newRule: ErrorRule = {
      ...rule,
      id: `err-custom-${Date.now()}`,
      hits: 0,
      lastSeen: "Just added",
    };
    setErrorRules((prev) => [newRule, ...prev]);
  };

  return (
    <div className="space-y-6">
      {/* Persistent Demo Disclaimer Banner Above Metrics */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--amber)]/35 bg-[var(--amber)]/10 px-4 py-2.5 font-mono text-[11px] text-[var(--ink)]">
        <span>
          <strong className="uppercase tracking-[0.1em] text-[var(--amber)]">
            Interactive demo
          </strong>{" "}
          · Sample data only. Nothing here changes production or publishes a video.
        </span>
      </div>

      {/* Live KPI Row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
            Sample Runs
          </p>
          <p className="mt-1.5 font-mono text-3xl font-bold text-[var(--ink)]">
            0{runs.length}
          </p>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            {runs.filter((r) => r.stage === "ready").length} ready for review
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--teal)]">
            Active Schedules
          </p>
          <p className="mt-1.5 font-mono text-3xl font-bold text-[var(--teal)]">
            0{activeScheduleCount}
          </p>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            of 0{schedules.length} sample slots
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--amber)]">
            Preview Runner
          </p>
          <p className="mt-1.5 font-mono text-3xl font-bold text-[var(--amber)]">
            {liveRunning ? "ON" : "IDLE"}
          </p>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            {liveRunning ? "Playing simulation" : "Simulated preview"}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
            Pause Drafts After
          </p>
          <p className="mt-1.5 font-mono text-3xl font-bold text-[var(--ink)]">
            {staleDays}d
          </p>
          <p className="mt-0.5 text-xs text-[var(--muted)]">Auto-pause policy</p>
        </div>
      </div>

      {/* Scroll-Locked Console Track (Desktop) */}
      <div
        ref={trackRef}
        data-scroll-lock={scrollLock ? "on" : "off"}
        className={scrollLock ? "relative lg:h-[440vh]" : "relative"}
      >
        <div
          className={
            scrollLock
              ? "lg:sticky lg:top-20 lg:flex lg:flex-col lg:justify-center"
              : ""
          }
        >
          {/* Primary Workspace Shell with Scroll-Linked Ambient Sweep */}
          <div className="relative flex gap-4">
            {/* Vertical Progress Rail (Desktop Scroll Indicator) */}
            {scrollLock && (
              <div
                aria-hidden="true"
                className="relative hidden w-10 shrink-0 flex-col items-center justify-between py-10 lg:flex"
              >
                <div className="absolute bottom-12 top-12 left-1/2 w-[2px] -translate-x-1/2 rounded-full bg-[var(--border)]">
                  <div
                    className="w-full rounded-full bg-gradient-to-b from-[var(--teal)] to-[var(--amber)] transition-[height] duration-150"
                    style={{
                      height: `${Math.max(10, Math.round(scrollProgress * 100))}%`,
                    }}
                  />
                </div>
                {TABS.map((tab, idx) => {
                  const isCurrent = idx === activeIndex;
                  const isPassed = idx < activeIndex;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      tabIndex={-1}
                      onClick={() => handleSelectTab(tab.id)}
                      title={tab.label}
                      className={`relative z-10 grid size-7 cursor-pointer place-items-center rounded-full border font-mono text-[9px] font-bold transition-all duration-300 ${
                        isCurrent
                          ? "scale-125 border-[var(--amber)] bg-[var(--amber)] text-[#080908] shadow-[0_0_18px_rgba(246,188,83,0.45)]"
                          : isPassed
                            ? "border-[var(--teal)] bg-[var(--teal)]/20 text-[var(--teal)]"
                            : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]"
                      }`}
                    >
                      0{idx + 1}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="relative min-w-0 flex-1 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xl shadow-black/10 sm:p-6">
              {/* Sweeping scroll-linked ambient glow behind console */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  background: `radial-gradient(560px circle at ${(12 + scrollProgress * 76).toFixed(1)}% 8%, rgba(246,188,83,0.14), rgba(78,184,159,0.08) 45%, transparent 74%)`,
                }}
              />

              <div className="relative z-10">
                {/* Scroll progress rail */}
                <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-[var(--border)]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--teal)] via-[var(--amber)] to-[var(--teal)] transition-[width] duration-150"
                    style={{
                      width: `${Math.max(
                        100 / TABS.length,
                        Math.round(
                          (scrollLock
                            ? scrollProgress
                            : (activeIndex + 1) / TABS.length) * 100,
                        ),
                      )}%`,
                    }}
                  />
                </div>

                {/* Chapter Meta + Controls */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="flex items-center gap-2.5"
                    >
                      <span className="rounded-md border border-[var(--amber)]/50 bg-[var(--amber)]/15 px-2.5 py-0.5 text-[10px] font-bold text-[var(--amber)]">
                        0{activeIndex + 1} / 0{TABS.length} · {activeMeta.label}
                      </span>
                      <span className="text-[var(--muted)]">
                        {activeMeta.caption}
                      </span>
                    </motion.div>
                  </AnimatePresence>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setScrollLock((prev) => !prev)}
                      aria-pressed={scrollLock}
                      className="hidden cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--ink)] transition-colors hover:border-[var(--amber)] lg:inline-flex"
                    >
                      {scrollLock ? (
                        <>
                          <Lock className="size-3 text-[var(--teal)]" aria-hidden="true" />
                          Scroll lock on
                        </>
                      ) : (
                        <>
                          <LockOpen className="size-3 text-[var(--muted)]" aria-hidden="true" />
                          Scroll lock off
                        </>
                      )}
                    </button>
                    <span className="rounded-full border border-[var(--amber)]/35 bg-[var(--amber)]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--amber)]">
                      Interactive Demo
                    </span>
                  </div>
                </div>

                {/* Synchronized Tab Bar */}
                <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-[var(--border)] pb-4">
                  <div
                    role="tablist"
                    aria-label="Dashboard console views"
                    className="flex flex-wrap gap-2"
                  >
                    {TABS.map((tab) => {
                      const Icon = tab.icon;
                      const isSelected = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          onClick={() => handleSelectTab(tab.id)}
                          className={`inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full border px-4 font-mono text-xs font-semibold transition-all duration-200 ${
                            isSelected
                              ? "scale-[1.03] border-[var(--ink)] bg-[var(--accent-bg)] text-[var(--accent-ink)] shadow-lg"
                              : "border-[var(--border)] bg-[var(--surface-alt)] text-[var(--muted)] hover:text-[var(--ink)]"
                          }`}
                        >
                          <Icon className="size-3.5" aria-hidden="true" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Dramatic Animated Locked-Height Panel */}
                <div className="relative min-h-[500px]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 26, scale: 0.975 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -22, scale: 0.98 }}
                      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {activeTab === "queue" && (
                        <QueueTab
                          runs={runs}
                          filter={filter}
                          selectedId={selectedId}
                          onFilterChange={setFilter}
                          onSelect={setSelectedId}
                          onAdvance={advanceStage}
                          onReset={resetQueue}
                        />
                      )}
                      {activeTab === "schedule" && (
                        <ScheduleTab
                          schedules={schedules}
                          staleDays={staleDays}
                          onToggle={toggleSchedule}
                          onStaleDaysChange={setStaleDays}
                        />
                      )}
                      {activeTab === "live" && (
                        <LiveViewTab
                          isRunning={liveRunning}
                          onRunningChange={setLiveRunning}
                        />
                      )}
                      {activeTab === "logs" && <LogsTab />}
                      {activeTab === "history" && <HistoryTab />}
                      {activeTab === "recovery" && (
                        <RecoveryTab
                          rules={errorRules}
                          onToggleRule={toggleErrorRule}
                          onAddRule={addErrorRule}
                        />
                      )}
                      {activeTab === "files" && <FileEditorTab />}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>

          {scrollLock && (
            <p className="mt-2.5 hidden text-center font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--muted)] lg:block">
              Sample console views
            </p>
          )}
        </div>
      </div>

      {/* Example Tools Strip */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <p className="mb-2.5 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
          <Layers className="size-3.5 text-[var(--teal)]" aria-hidden="true" />
          Example tools &amp; model providers
        </p>
        <div className="flex flex-wrap gap-2">
          {PROVIDERS.map((prov) => (
            <span
              key={prov}
              className="rounded-full border border-[var(--border)] bg-[var(--surface-alt)] px-3 py-1 font-mono text-xs font-medium text-[var(--ink)]"
            >
              {prov}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
