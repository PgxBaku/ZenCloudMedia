"use client";

import { useEffect, useState } from "react";
import { Pause, Play, Radio, RotateCcw, Volume2 } from "lucide-react";
import { STANDARD_STEPS } from "./data";

type LiveViewTabProps = {
  isRunning: boolean;
  onRunningChange: (next: boolean) => void;
};

export default function LiveViewTab({
  isRunning,
  onRunningChange,
}: LiveViewTabProps) {
  const [stepIdx, setStepIdx] = useState(4);
  const [elapsedSec, setElapsedSec] = useState(68);
  const [frame, setFrame] = useState(642);
  const totalFrames = 1326;

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      setFrame((prev) => {
        const next = prev + 48;
        if (next >= totalFrames) {
          onRunningChange(false);
          setStepIdx(STANDARD_STEPS.length - 1);
          return totalFrames;
        }
        const computedIdx = Math.min(
          STANDARD_STEPS.length - 1,
          Math.floor((next / totalFrames) * STANDARD_STEPS.length),
        );
        setStepIdx(computedIdx);
        return next;
      });
    }, 650);
    return () => window.clearInterval(timer);
  }, [isRunning, onRunningChange]);

  const progress = Math.round((frame / totalFrames) * 100);
  const currentStep = STANDARD_STEPS[stepIdx] ?? STANDARD_STEPS[0];
  const mins = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
  const secs = String(elapsedSec % 60).padStart(2, "0");
  const lufsLevel = isRunning ? "-16.1 LUFS" : "-16.0 LUFS";

  const handleReset = () => {
    onRunningChange(false);
    setStepIdx(0);
    setElapsedSec(0);
    setFrame(0);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="flex h-[460px] flex-col justify-between rounded-2xl border border-[var(--border)] bg-[#0e100e] p-5 text-[#f3efe6]">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                  isRunning
                    ? "border-[#4eb89f]/50 bg-[#4eb89f]/15 text-[#4eb89f]"
                    : "border-[#f6bc53]/40 bg-[#f6bc53]/12 text-[#f6bc53]"
                }`}
              >
                <Radio className="size-3" aria-hidden="true" />
                {isRunning ? "Playing simulation" : frame >= totalFrames ? "Complete" : "Preview ready"}
              </span>
              <span className="font-mono text-xs text-[#b8b1a5]">
                OilPricePulse · gemini
              </span>
            </div>
            <span className="font-mono text-xs font-semibold text-[#f3efe6]">
              {mins}:{secs}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <p className="font-mono text-[10px] uppercase text-[#b8b1a5]">
                Active step
              </p>
              <p className="mt-1 font-mono text-sm font-bold text-[#f6bc53]">
                {currentStep.index}. {currentStep.label}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <p className="font-mono text-[10px] uppercase text-[#b8b1a5]">
                Frames
              </p>
              <p className="mt-1 font-mono text-sm font-bold text-[#f3efe6]">
                {frame} / {totalFrames}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <p className="font-mono text-[10px] uppercase text-[#b8b1a5]">
                Loudness
              </p>
              <p className="mt-1 inline-flex items-center gap-1 font-mono text-sm font-bold text-[#4eb89f]">
                <Volume2 className="size-3.5" aria-hidden="true" />
                {lufsLevel}
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-[#b8b1a5]">
              <span>Deterministic frame assembly (1080×1920 @ 30fps)</span>
              <span className="text-[#f3efe6]">{progress}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4eb89f] to-[#f6bc53] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Step Strip */}
          <div className="mt-5 grid grid-cols-4 gap-1.5 sm:grid-cols-6">
            {STANDARD_STEPS.map((s, idx) => {
              const done = idx < stepIdx || frame >= totalFrames;
              const active = idx === stepIdx && frame < totalFrames;
              return (
                <div
                  key={s.index}
                  className={`rounded-lg border px-2 py-2 text-center font-mono text-[10px] ${
                    done
                      ? "border-[#4eb89f]/40 bg-[#4eb89f]/15 text-[#4eb89f]"
                      : active
                        ? "border-[#f6bc53]/60 bg-[#f6bc53]/15 text-[#f6bc53]"
                        : "border-white/10 bg-white/5 text-white/40"
                  }`}
                >
                  {s.index}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (frame >= totalFrames) {
                  setFrame(0);
                  setElapsedSec(0);
                  setStepIdx(0);
                }
                onRunningChange(!isRunning);
              }}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-[#f6bc53] px-4 text-xs font-bold uppercase tracking-[0.08em] text-[#080908] hover:opacity-90"
            >
              {isRunning ? (
                <>
                  <Pause className="size-3.5" aria-hidden="true" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="size-3.5" aria-hidden="true" />
                  {frame >= totalFrames ? "Replay simulation" : "Play simulation"}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 font-mono text-xs text-[#b8b1a5] hover:text-white"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#b8b1a5]">
            Simulated preview
          </span>
        </div>
      </div>

      {/* Tall 9:16 Live Preview Frame */}
      <div className="flex h-[460px] flex-col items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--bg)]/60 p-4">
        <div className="relative flex h-[390px] w-[220px] flex-col justify-between overflow-hidden rounded-[28px] border border-[var(--border)] bg-[#0b0d0c] p-4 text-[#f3efe6] shadow-2xl">
          <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.14em] text-[#b8b1a5]">
            <span>9:16 Monitor</span>
            <span className={isRunning ? "text-[#4eb89f]" : "text-[#f6bc53]"}>
              {progress}%
            </span>
          </div>

          <div className="space-y-2 text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#f6bc53]">
              Oil Price Pulse
            </p>
            <p className="text-lg font-bold leading-snug">
              Crude holds steady as routes normalize
            </p>
            <div className="mx-auto mt-3 flex h-8 items-end justify-center gap-1">
              {[40, 75, 55, 90, 62, 85, 45, 70].map((h, i) => (
                <span
                  key={i}
                  className="w-1.5 rounded-full bg-[#4eb89f] transition-all duration-300"
                  style={{
                    height: isRunning
                      ? `${Math.max(20, (h + ((frame + i * 17) % 45)) % 100)}%`
                      : `${h * 0.45}%`,
                  }}
                />
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 font-mono text-[9px] text-[#b8b1a5]">
            <p className="truncate text-[#f3efe6]">
              Step {currentStep.index}: {currentStep.label}
            </p>
            <p className="mt-0.5">Sample caption placement</p>
          </div>
        </div>
      </div>
    </div>
  );
}
