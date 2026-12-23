"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, CheckCircle2, Code2, Play } from "lucide-react";

type SimStep = {
  id: string;
  title: string;
  script: string;
  layer: "LLM" | "Deterministic" | "Hybrid";
  summary: string;
  payload: string;
};

const STEPS: SimStep[] = [
  {
    id: "01",
    title: "Gather & Check Sources",
    script: "Stage 01 · Source intake",
    layer: "Deterministic",
    summary: "Collects selected public feeds, removes duplicates, and checks source links and timestamps.",
    payload: `{\n  "source": "public-feed",\n  "deduped": 14,\n  "validUrls": true,\n  "status": "READY"\n}`,
  },
  {
    id: "02",
    title: "Draft Episode Brief",
    script: "Stage 02 · Brief & structure",
    layer: "Hybrid",
    summary: "AI drafts a hook and ~45-second beat sheet from selected reporting; schema checks keep fields structured.",
    payload: `{\n  "format": "9:16",\n  "targetSec": 45,\n  "hook": "Oil just moved on one strait...",\n  "scenes": 4\n}`,
  },
  {
    id: "03",
    title: "Narration & Loudness",
    script: "Stage 03 · Voice track",
    layer: "Hybrid",
    summary: "Generates narration targeting -16 LUFS loudness with clipping checks before mixing.",
    payload: `{\n  "durationSec": 44.2,\n  "targetLUFS": -16.0,\n  "peakDb": -1.4,\n  "check": "OK"\n}`,
  },
  {
    id: "04",
    title: "Time Captions & Music",
    script: "Stage 04 · Subtitle sync",
    layer: "Deterministic",
    summary: "Aligns spoken words to caption timestamps and pairs a background music bed.",
    payload: `[\n  { "w": "Oil", "t0": 0.00, "t1": 0.28 },\n  { "w": "markets", "t0": 0.29, "t1": 0.72 },\n  { "w": "shifted", "t0": 0.73, "t1": 1.18 }\n]`,
  },
  {
    id: "05",
    title: "9:16 Visuals & Stock Clips",
    script: "Stage 05 · Visual assets",
    layer: "LLM",
    summary: "Drafts scene-matched visual prompts for vertical frames, paired with optional stock clips.",
    payload: `{\n  "aspect": "9:16",\n  "frames": ["hook", "map", "data", "close"],\n  "fallback": "stock-clips"\n}`,
  },
  {
    id: "06",
    title: "Pre-Render Asset Check",
    script: "Stage 06 · Asset gate",
    layer: "Deterministic",
    summary: "Checks that images, caption timing, audio, and source notes are present before rendering.",
    payload: `{\n  "audio": "PASS",\n  "captions": "PASS",\n  "images": "PASS",\n  "gate": "OPEN"\n}`,
  },
  {
    id: "07",
    title: "Assemble Vertical MP4",
    script: "Stage 07 · Video build",
    layer: "Deterministic",
    summary: "Compiles React layouts frame-by-frame into a typical 1080×1920 30fps MP4 file.",
    payload: `{\n  "resolution": "1080x1920",\n  "fps": 30,\n  "codec": "h264",\n  "frames": 1326\n}`,
  },
  {
    id: "08",
    title: "Final Review & Ready",
    script: "Stage 08 · Output check",
    layer: "Deterministic",
    summary: "Confirms file integrity and audio presence before editor review and publishing.",
    payload: `{\n  "fileValid": true,\n  "channels": ["YouTube Shorts", "TikTok", "FB Reels"],\n  "editorReview": "REQUIRED"\n}`,
  },
];

export default function PipelineSimulator() {
  const [activeIdx, setActiveIdx] = useState(1);
  const step = STEPS[activeIdx] ?? STEPS[0];

  const layerColor =
    step.layer === "LLM"
      ? "text-[var(--teal)] border-[var(--teal)]/40 bg-[var(--teal)]/12"
      : step.layer === "Deterministic"
      ? "text-[var(--amber)] border-[var(--amber)]/40 bg-[var(--amber)]/12"
      : "text-[var(--ink)] border-[var(--border)] bg-[var(--surface-alt)]";

  return (
    <section id="simulator" className="scroll-mt-24 px-5 py-20 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--teal)]">
              Interactive 8-step simulator
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
              Eight stages of production.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-[var(--muted)]">
            See what each stage produces and where AI helps versus software
            checks—with example outputs.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          {/* Step selector grid */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            {STEPS.map((item, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-pressed={isSelected}
                  className={`cursor-pointer rounded-2xl border p-4 text-left transition-colors ${
                    isSelected
                      ? "border-[var(--amber)] bg-[var(--surface)] shadow-lg"
                      : "border-[var(--border)] bg-[var(--surface)]/60 hover:bg-[var(--surface)]"
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-[0.12em]">
                    <span className={isSelected ? "text-[var(--amber)]" : "text-[var(--muted)]"}>
                      STEP {item.id}
                    </span>
                    <span className="text-[var(--muted)]">{item.layer}</span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[var(--ink)]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[var(--muted)]">
                    {item.script}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Live inspector terminal */}
          <div className="flex min-h-[380px] flex-col justify-between overflow-hidden rounded-3xl border border-[var(--border)] bg-[#0e100e] p-6 text-[#f3efe6] shadow-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <Play className="size-3.5 text-[#f6bc53]" aria-hidden="true" />
                    <span className="text-[#f6bc53]">step-{step.id}</span>
                    <span className="text-white/40">/</span>
                    <span className="text-white/90">{step.script}</span>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.1em] ${layerColor}`}>
                    {step.layer === "LLM" ? (
                      <Bot className="size-3" aria-hidden="true" />
                    ) : (
                      <Code2 className="size-3" aria-hidden="true" />
                    )}
                    {step.layer}
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-bold text-[#f3efe6]">
                  {step.title}
                </h3>
                <p className="mt-2 min-h-[48px] text-sm leading-6 text-[#b8b1a5]">
                  {step.summary}
                </p>

                <pre className="mt-5 h-[156px] overflow-auto rounded-2xl border border-white/10 bg-black/50 p-4 font-mono text-xs leading-6 text-[#4eb89f]">
                  <code>{step.payload}</code>
                </pre>
              </motion.div>
            </AnimatePresence>

            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[11px] text-[#b8b1a5]">
              <span className="inline-flex items-center gap-1.5 text-[#4eb89f]">
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                Schema &amp; timing enforced
              </span>
              <span>
                {activeIdx + 1} / {STEPS.length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
