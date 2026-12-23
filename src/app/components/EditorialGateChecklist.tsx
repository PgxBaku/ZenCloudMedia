"use client";

import { useState } from "react";
import { CheckCircle2, Circle, RotateCcw, ShieldCheck } from "lucide-react";

type GateItem = {
  id: string;
  code: string;
  label: string;
  detail: string;
  owner: "Code" | "Human" | "AI + Human";
};

const GATE_ITEMS: GateItem[] = [
  {
    id: "source",
    code: "GATE 01",
    label: "Primary source trail attached",
    detail: "Every factual beat maps back to public reporting, official filings, or direct statements.",
    owner: "Human",
  },
  {
    id: "tone",
    code: "GATE 02",
    label: "Neutral framing & no clickbait",
    detail: "Opening hook conveys urgency through clarity and numbers—not speculation or outrage.",
    owner: "AI + Human",
  },
  {
    id: "captions",
    code: "GATE 03",
    label: "Word-level caption sync & safe zones",
    detail: "Subtitles sit clear of platform UI overlays on YouTube Shorts, TikTok, and Facebook Reels.",
    owner: "Code",
  },
  {
    id: "audio",
    code: "GATE 04",
    label: "Loudness normalized (-16 LUFS)",
    detail: "Narration clarity and music bed balance verified automatically before final render.",
    owner: "Code",
  },
  {
    id: "visuals",
    code: "GATE 05",
    label: "Visual context matches the script",
    detail: "Generated and stock 9:16 frames illustrate the story accurately without misleading imagery.",
    owner: "Human",
  },
  {
    id: "signoff",
    code: "GATE 06",
    label: "Final operator approval before publish",
    detail: "No reel ships unattended past the review gate without clear editorial sign-off.",
    owner: "Human",
  },
];

export default function EditorialGateChecklist() {
  const [checked, setChecked] = useState<string[]>([
    "source",
    "captions",
    "audio",
  ]);

  const toggle = (id: string) => {
    setChecked((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const progress = Math.round((checked.length / GATE_ITEMS.length) * 100);
  const allPassed = checked.length === GATE_ITEMS.length;

  return (
    <div className="rounded-3xl border border-[var(--border)] bg-[#0e100e] p-6 text-[#f3efe6] shadow-2xl sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#f6bc53]">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Interactive Pre-Publish Gate
          </p>
          <h3 className="mt-2 text-2xl font-bold tracking-tight">
            Six checks before publication
          </h3>
          <p className="mt-1 max-w-xl text-sm text-[#b8b1a5]">
            Editors review sources and visuals. Automated checks cover captions
            and sound.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right font-mono">
            <p className="text-[10px] uppercase tracking-[0.12em] text-[#b8b1a5]">
              Sample checklist
            </p>
            <p className={`text-lg font-bold ${allPassed ? "text-[#4eb89f]" : "text-[#f6bc53]"}`}>
              {checked.length} of {GATE_ITEMS.length} checked
            </p>
          </div>
          <button
            type="button"
            onClick={() => setChecked(allPassed ? ["source", "captions", "audio"] : GATE_ITEMS.map((g) => g.id))}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 font-mono text-[11px] font-semibold text-[#f3efe6] hover:border-[#f6bc53]"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            {allPassed ? "Reset" : "Show completed example"}
          </button>
        </div>
      </div>

      {/* Progress rail */}
      <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#4eb89f] to-[#f6bc53] transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {GATE_ITEMS.map((item) => {
          const isChecked = checked.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggle(item.id)}
              aria-pressed={isChecked}
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
                isChecked
                  ? "border-[#4eb89f]/45 bg-[#4eb89f]/10"
                  : "border-white/10 bg-white/[0.03] hover:border-white/25"
              }`}
            >
              {isChecked ? (
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#4eb89f]" aria-hidden="true" />
              ) : (
                <Circle className="mt-0.5 size-5 shrink-0 text-white/35" aria-hidden="true" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#f6bc53]">
                    {item.code}
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#b8b1a5]">
                    {item.owner}
                  </span>
                </div>
                <p className="mt-1 text-sm font-bold text-[#f3efe6]">
                  {item.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#b8b1a5]">
                  {item.detail}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 font-mono text-xs">
        <span className={allPassed ? "text-[#4eb89f]" : "text-[#b8b1a5]"}>
          {allPassed
            ? "Example complete. All six checks passed."
            : `${GATE_ITEMS.length - checked.length} check(s) remaining in this sample.`}
        </span>
        <span className="text-[10px] uppercase tracking-[0.12em] text-[#f6bc53]">
          {progress}% ready
        </span>
      </div>
    </div>
  );
}
