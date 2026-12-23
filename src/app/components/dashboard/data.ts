export type StageKey = "ingest" | "media" | "audit" | "ready";
export type PipelineId = "standard" | "special" | "sciencebits";
export type PlatformKey = "youtube" | "tiktok" | "facebook";
export type DashboardTabId =
  | "queue"
  | "schedule"
  | "live"
  | "logs"
  | "history"
  | "recovery"
  | "files";

export type ErrorCategory =
  | "Quota / Rate Limit"
  | "Timeout"
  | "Auth / Session"
  | "Media Validation"
  | "Publish Gate";

export type MitigationAction =
  | "Fallback provider"
  | "Retry with backoff"
  | "Skip optional step"
  | "Quarantine & notify";

export type ErrorRule = {
  id: string;
  pattern: string;
  category: ErrorCategory;
  mitigation: MitigationAction;
  guidance: string;
  hits: number;
  lastSeen: string;
  enabled: boolean;
};

export type RunItem = {
  id: string;
  channel: string;
  composition: string;
  pipeline: PipelineId;
  provider: string;
  profile: string;
  stage: StageKey;
  brollPerCard: number;
  montageMax: number;
  duration: string;
  updated: string;
  steps: { index: string; label: string }[];
  targets: PlatformKey[];
};

export type ScheduleSlot = {
  id: string;
  series: string;
  pipeline: PipelineId;
  provider: string;
  cadence: string;
  windowUtc: string;
  nextRun: string;
  enabled: boolean;
  targets: PlatformKey[];
};

export type LogLevel = "INFO" | "WARN" | "PASS";

export type LogEntry = {
  id: string;
  ts: string;
  level: LogLevel;
  step: string;
  run: string;
  message: string;
};

export type HistoryStatus = "Completed" | "Cancelled" | "Failed";

export type HistoryRun = {
  id: string;
  date: string;
  series: string;
  pipeline: PipelineId;
  provider: string;
  duration: string;
  renderTime: string;
  status: HistoryStatus;
  targets: PlatformKey[];
  note: string;
};

export type MockFile = {
  id: string;
  name: string;
  folder: string;
  language: "json" | "text" | "markdown";
  description: string;
  content: string;
};

export const STAGE_ORDER: StageKey[] = ["ingest", "media", "audit", "ready"];

export const STAGE_META: Record<StageKey, { label: string; badge: string }> = {
  ingest: {
    label: "Steps 0–2 · Ingest",
    badge: "border-[var(--teal)]/40 bg-[var(--teal)]/12 text-[var(--teal)]",
  },
  media: {
    label: "Steps 3–5b · Media",
    badge: "border-[var(--amber)]/40 bg-[var(--amber)]/12 text-[var(--amber)]",
  },
  audit: {
    label: "Step 6 · Gate",
    badge: "border-[var(--border)] bg-[var(--surface-alt)] text-[var(--ink)]",
  },
  ready: {
    label: "Steps 7–8 · Ready",
    badge: "border-[#4eb89f]/50 bg-[#4eb89f]/15 text-[var(--teal)]",
  },
};

export const STANDARD_STEPS = [
  { index: "0", label: "Provider check" },
  { index: "1", label: "Fetch news" },
  { index: "2", label: "Register episode" },
  { index: "3", label: "Generate audio" },
  { index: "3b", label: "Generate captions" },
  { index: "4", label: "Select music" },
  { index: "5", label: "Generate images" },
  { index: "5b", label: "Fetch stock images" },
  { index: "6", label: "Pre-render audit" },
  { index: "7", label: "Render video" },
  { index: "8", label: "Post-render audit" },
];

export const SPECIAL_STEPS = [
  { index: "0", label: "Episode audit" },
  { index: "3", label: "Generate audio" },
  { index: "4", label: "Select music" },
  { index: "5", label: "Generate images" },
  { index: "5b", label: "Pre-render audit" },
  { index: "6", label: "Render video" },
];

export const SCIENCEBITS_STEPS = [
  { index: "0", label: "Provider check" },
  { index: "1", label: "Fetch news" },
  { index: "2", label: "Register episode" },
  { index: "3", label: "Generate audio" },
  { index: "3b", label: "Generate captions" },
  { index: "4", label: "Select music" },
  { index: "6", label: "Render (no images)" },
];

export const INITIAL_RUNS: RunItem[] = [
  {
    id: "world-2026-07-15-v1",
    channel: "world",
    composition: "WorldNewsDaily",
    pipeline: "standard",
    provider: "gemini",
    profile: "gemini",
    stage: "ingest",
    brollPerCard: 3,
    montageMax: 4,
    duration: "00:45",
    updated: "In queue",
    steps: STANDARD_STEPS,
    targets: ["youtube", "tiktok", "facebook"],
  },
  {
    id: "oil-pulse-2026-07-15",
    channel: "oil",
    composition: "OilPricePulse",
    pipeline: "standard",
    provider: "chatgpt-bg",
    profile: "chatgpt",
    stage: "ready",
    brollPerCard: 4,
    montageMax: 6,
    duration: "00:44",
    updated: "Completed",
    steps: STANDARD_STEPS,
    targets: ["youtube", "tiktok", "facebook"],
  },
  {
    id: "sciencebits-2026-07-15",
    channel: "sciencebits",
    composition: "ScienceBits",
    pipeline: "sciencebits",
    provider: "gemini-bg",
    profile: "gemini",
    stage: "audit",
    brollPerCard: 0,
    montageMax: 2,
    duration: "00:41",
    updated: "Audit gate",
    steps: SCIENCEBITS_STEPS,
    targets: ["youtube", "tiktok"],
  },
  {
    id: "special-reel-2026-07-15",
    channel: "special",
    composition: "SpecialReel",
    pipeline: "special",
    provider: "dall-e",
    profile: "paid",
    stage: "media",
    brollPerCard: 2,
    montageMax: 4,
    duration: "00:46",
    updated: "Generating",
    steps: SPECIAL_STEPS,
    targets: ["youtube", "facebook"],
  },
];

export const INITIAL_SCHEDULES: ScheduleSlot[] = [
  {
    id: "sched-world",
    series: "World News",
    pipeline: "standard",
    provider: "gemini",
    cadence: "Daily",
    windowUtc: "11:00 UTC",
    nextRun: "Tomorrow · 11:00 UTC",
    enabled: true,
    targets: ["youtube", "tiktok", "facebook"],
  },
  {
    id: "sched-oil",
    series: "Oil Price Pulse",
    pipeline: "standard",
    provider: "chatgpt-bg",
    cadence: "Mon–Fri",
    windowUtc: "14:30 UTC",
    nextRun: "Today · 14:30 UTC",
    enabled: true,
    targets: ["youtube", "tiktok", "facebook"],
  },
  {
    id: "sched-science",
    series: "Science & Space",
    pipeline: "sciencebits",
    provider: "gemini-bg",
    cadence: "Tue / Thu / Sat",
    windowUtc: "17:00 UTC",
    nextRun: "Thu · 17:00 UTC",
    enabled: true,
    targets: ["youtube", "tiktok"],
  },
  {
    id: "sched-ai",
    series: "AI & Tech",
    pipeline: "special",
    provider: "dall-e",
    cadence: "Weekly (Sun)",
    windowUtc: "19:00 UTC",
    nextRun: "Paused by operator",
    enabled: false,
    targets: ["youtube", "facebook"],
  },
];

export const INITIAL_LOGS: LogEntry[] = [
  {
    id: "l1",
    ts: "14:12:04",
    level: "INFO",
    step: "STEP 0",
    run: "oil-pulse-2026-07-15",
    message: "Provider health check started for active image and voice backends.",
  },
  {
    id: "l2",
    ts: "14:12:09",
    level: "PASS",
    step: "STEP 0",
    run: "oil-pulse-2026-07-15",
    message: "Three services responded in 420ms on average.",
  },
  {
    id: "l3",
    ts: "14:12:31",
    level: "INFO",
    step: "STEP 1",
    run: "oil-pulse-2026-07-15",
    message: "Fetched 6 verified briefing sources; filtered 2 duplicate headlines.",
  },
  {
    id: "l4",
    ts: "14:13:02",
    level: "PASS",
    step: "STEP 2",
    run: "oil-pulse-2026-07-15",
    message: "Episode manifest registered with 4 scenes and 9:16 portrait layout.",
  },
  {
    id: "l5",
    ts: "14:13:45",
    level: "INFO",
    step: "STEP 3",
    run: "oil-pulse-2026-07-15",
    message: "Synthesizing narration track (44.2s) and normalizing loudness.",
  },
  {
    id: "l6",
    ts: "14:14:12",
    level: "PASS",
    step: "STEP 3b",
    run: "oil-pulse-2026-07-15",
    message: "Word-level caption timestamps aligned (118 words, 0 drift warnings).",
  },
  {
    id: "l7",
    ts: "14:14:40",
    level: "WARN",
    step: "STEP 5",
    run: "special-reel-2026-07-15",
    message: "Scene 03 hero frame timed out once; automatically retried via fallback.",
  },
  {
    id: "l8",
    ts: "14:15:18",
    level: "PASS",
    step: "STEP 5b",
    run: "oil-pulse-2026-07-15",
    message: "Paired 4 stock B-roll frames matching color temperature and aspect ratio.",
  },
  {
    id: "l9",
    ts: "14:15:52",
    level: "PASS",
    step: "STEP 6",
    run: "sciencebits-2026-07-15",
    message: "Pre-render gate passed: safe-area margins, contrast, and duration OK.",
  },
  {
    id: "l10",
    ts: "14:17:06",
    level: "PASS",
    step: "STEP 7",
    run: "oil-pulse-2026-07-15",
    message: "Rendered 1080×1920 MP4 @ 30fps (1,326 frames, -16.1 LUFS).",
  },
  {
    id: "l11",
    ts: "14:17:29",
    level: "WARN",
    step: "STEP 8",
    run: "world-2026-07-15-v1",
    message: "Draft approaching 36h age; stale-guard reminder queued for operator.",
  },
  {
    id: "l12",
    ts: "14:17:55",
    level: "PASS",
    step: "STEP 8",
    run: "oil-pulse-2026-07-15",
    message: "Post-render audit green. Queued for paired multi-platform publish.",
  },
];

export const INITIAL_HISTORY: HistoryRun[] = [
  {
    id: "oil-pulse-2026-07-14",
    date: "Jul 14 · 14:32",
    series: "Oil Price Pulse",
    pipeline: "standard",
    provider: "chatgpt-bg",
    duration: "00:44",
    renderTime: "1m 48s",
    status: "Completed",
    targets: ["youtube", "tiktok", "facebook"],
    note: "Published across all 3 platforms with paired thumbnails.",
  },
  {
    id: "world-2026-07-14",
    date: "Jul 14 · 11:18",
    series: "World News",
    pipeline: "standard",
    provider: "gemini",
    duration: "00:45",
    renderTime: "2m 04s",
    status: "Completed",
    targets: ["youtube", "tiktok", "facebook"],
    note: "Passed loudness check (-16.0 LUFS) and safe-zone caption audit.",
  },
  {
    id: "sciencebits-2026-07-13",
    date: "Jul 13 · 17:09",
    series: "Science & Space",
    pipeline: "sciencebits",
    provider: "gemini-bg",
    duration: "00:41",
    renderTime: "1m 12s",
    status: "Completed",
    targets: ["youtube", "tiktok"],
    note: "Typography-led format rendered without stock imagery.",
  },
  {
    id: "special-reel-2026-07-12",
    date: "Jul 12 · 19:24",
    series: "AI & Tech",
    pipeline: "special",
    provider: "dall-e",
    duration: "00:46",
    renderTime: "0m 51s",
    status: "Cancelled",
    targets: ["youtube", "facebook"],
    note: "Stopped by operator at Step 4 to tighten opening hook wording.",
  },
  {
    id: "world-2026-07-11",
    date: "Jul 11 · 11:05",
    series: "World News",
    pipeline: "standard",
    provider: "copilot-web",
    duration: "00:45",
    renderTime: "0m 39s",
    status: "Failed",
    targets: ["youtube", "tiktok", "facebook"],
    note: "Image backend quota limit reached; auto-recovered on next scheduled slot.",
  },
  {
    id: "oil-pulse-2026-07-10",
    date: "Jul 10 · 14:35",
    series: "Oil Price Pulse",
    pipeline: "standard",
    provider: "gemini",
    duration: "00:43",
    renderTime: "1m 55s",
    status: "Completed",
    targets: ["youtube", "tiktok", "facebook"],
    note: "Clean single-pass render with zero retries.",
  },
];

export const INITIAL_FILES: MockFile[] = [
  {
    id: "episode",
    name: "episode.json",
    folder: "OilPricePulse",
    language: "json",
    description: "Structured scene manifest, duration budget, and publish targets.",
    content: `{
  "series": "Oil Price Pulse",
  "aspectRatio": "9:16",
  "durationSeconds": 44,
  "brollPerCard": 4,
  "montageMax": 6,
  "audioTargetLufs": -16,
  "targets": ["youtube", "tiktok", "facebook"],
  "headline": "Brent holds near mid-range as shipping routes normalize"
}`,
  },
  {
    id: "script",
    name: "script.txt",
    folder: "OilPricePulse",
    language: "text",
    description: "Final narration copy approved for voice synthesis and pacing.",
    content: `[00s - 05s] HOOK
Crude markets opened steadier this morning—here is the signal behind the move.

[05s - 20s] CONTEXT
Shipping insurers lowered short-term surcharge bands after two quieter weeks along key transit corridors.

[20s - 36s] DATA POINT
Refinery utilization climbed slightly across the Gulf Coast, keeping distillate inventories balanced heading into the weekend.

[36s - 44s] OUTRO
Watch next session's inventory print for the real breakout trigger.`,
  },
  {
    id: "captions",
    name: "captions.json",
    folder: "OilPricePulse",
    language: "json",
    description: "Timed subtitle segments aligned to narration beats.",
    content: `[
  { "start": 0.0, "end": 2.4, "text": "Crude markets opened steadier" },
  { "start": 2.4, "end": 4.9, "text": "here is the signal behind the move." },
  { "start": 5.2, "end": 8.6, "text": "Shipping insurers lowered surcharge bands" },
  { "start": 8.6, "end": 12.1, "text": "after two quieter weeks at sea." }
]`,
  },
  {
    id: "prompts",
    name: "prompts.md",
    folder: "OilPricePulse",
    language: "markdown",
    description: "Visual direction notes for vertical 9:16 hero and B-roll frames.",
    content: `# Visual Direction · Oil Price Pulse

- Frame ratio: **9:16 portrait** (keep lower 22% clear for captions)
- Palette: Obsidian charcoal, warm amber telemetry highlights, brushed teal steel
- Scene 01: Wide aerial twilight silhouette of maritime tanker lane
- Scene 02: Minimal glass control console showing balanced flow gauges
- Scene 03: Editorial macro shot of steel pipeline valves in crisp rim lighting`,
  },
];

export const INITIAL_ERROR_RULES: ErrorRule[] = [
  {
    id: "err-quota-429",
    pattern: "rate limit exceeded",
    category: "Quota / Rate Limit",
    mitigation: "Fallback provider",
    guidance:
      "Switch automatically from primary image backend to secondary queue provider and continue at Step 5.",
    hits: 14,
    lastSeen: "2h ago",
    enabled: true,
  },
  {
    id: "err-timeout-render",
    pattern: "scene frame timeout",
    category: "Timeout",
    mitigation: "Retry with backoff",
    guidance:
      "Retry the timed-out frame request up to 2 times with exponential backoff (15s, 45s) before escalating.",
    hits: 9,
    lastSeen: "Yesterday",
    enabled: true,
  },
  {
    id: "err-session-expired",
    pattern: "session token expired",
    category: "Auth / Session",
    mitigation: "Quarantine & notify",
    guidance:
      "Pause the affected provider slot cleanly, preserve draft state, and alert the operator to refresh access.",
    hits: 3,
    lastSeen: "3d ago",
    enabled: true,
  },
  {
    id: "err-broll-aspect",
    pattern: "aspect ratio mismatch",
    category: "Media Validation",
    mitigation: "Skip optional step",
    guidance:
      "Drop the non-conforming stock B-roll clip, keep approved hero frames, and pass Step 6 gate checks.",
    hits: 6,
    lastSeen: "5d ago",
    enabled: true,
  },
];

export const PROVIDERS = [
  "dall-e",
  "gemini",
  "gemini-bg",
  "chatgpt",
  "chatgpt-bg",
  "copilot-web",
  "m365",
  "copilot",
];
