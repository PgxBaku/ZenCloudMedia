"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  AudioLines,
  Bot,
  CheckCircle2,
  Film,
  ImageIcon,
  Layers,
  Newspaper,
  Sparkles,
} from "lucide-react";
import { FaFacebookF, FaTiktok, FaYoutube } from "react-icons/fa6";
import {
  useIsPipeline3DEligible,
  usePrefersReducedMotion,
} from "@/app/lib/useMotionEligibility";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ELIGIBILITY_QUERY =
  "(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)";

type PipelineLayer = {
  id: string;
  layerNumber: string;
  stepsLabel: string;
  title: string;
  subtitle: string;
  llmRole: string;
  description: string;
  scripts: string[];
  accentText: string;
  accentBorder: string;
  accentBg: string;
  baseZ: number;
  expandedZ: number;
  Icon: typeof Newspaper;
};

const PIPELINE_LAYERS: PipelineLayer[] = [
  {
    id: "layer-01",
    layerNumber: "Layer 01",
    stepsLabel: "Steps 1-2 · Base",
    title: "Ingest & LLM Research",
    subtitle: "Sources → LLM brief → NewsItem JSON",
    llmRole: "LLM reads raw headlines, verifies context, and writes the hook + beat script.",
    description:
      "Every reel starts by pulling fresh headlines and source trails. An LLM synthesizes the key facts, checks timestamps, drafts the tight vertical narration script, and indexes structured NewsItem JSON for Remotion.",
    scripts: ["fetch-news.mjs", "LLM brief", "register-episode.mjs"],
    accentText: "text-[#236b5d] dark:text-[#4eb89f]",
    accentBorder: "border-[#236b5d]/60 dark:border-[#4eb89f]/70",
    accentBg: "bg-[#e3f0ea] dark:bg-[#162420]",
    baseZ: -15,
    expandedZ: -115,
    Icon: Newspaper,
  },
  {
    id: "layer-02",
    layerNumber: "Layer 02",
    stepsLabel: "Steps 3-4",
    title: "Voice, Whisper & Music",
    subtitle: "TTS narration, word timestamps & mix bed",
    llmRole: "Script feeds TTS voice synthesis; Whisper aligns every spoken word to frame timing.",
    description:
      "The LLM-drafted script is converted to loudnorm-audited voice narration. Whisper produces word-level caption timing JSON so subtitles pop on the exact beat, paired with an audited background music bed.",
    scripts: ["generate-audio.mjs", "Whisper JSON", "select-music.mjs"],
    accentText: "text-[#b67a16] dark:text-[#f6bc53]",
    accentBorder: "border-[#c4943e]/70 dark:border-[#f6bc53]/75",
    accentBg: "bg-[#fbf0d9] dark:bg-[#2a2113]",
    baseZ: 15,
    expandedZ: -28,
    Icon: AudioLines,
  },
  {
    id: "layer-03",
    layerNumber: "Layer 03",
    stepsLabel: "Steps 5-6",
    title: "AI Visuals & Audit Gate",
    subtitle: "Tall 9:16 stills, B-roll & asset checks",
    llmRole: "LLM crafts per-scene visual prompts matched to each spoken beat.",
    description:
      "Each scene beat generates tall 9:16 AI stills or fetches optional stock B-roll. Before rendering starts, the Step 6 pre-render gate verifies every image, caption file, audio track, and episode JSON entry.",
    scripts: ["generate-images.mjs", "fetch-stock-images.mjs", "pre-render audit"],
    accentText: "text-[#236b5d] dark:text-[#4eb89f]",
    accentBorder: "border-[#236b5d]/60 dark:border-[#4eb89f]/70",
    accentBg: "bg-[#e3f0ea] dark:bg-[#162420]",
    baseZ: 45,
    expandedZ: 58,
    Icon: ImageIcon,
  },
  {
    id: "layer-04",
    layerNumber: "Layer 04",
    stepsLabel: "Steps 7-8 · Top",
    title: "9:16 Render & Output Audit",
    subtitle: "1080×1920 vertical H.264 MP4 output",
    llmRole: "Remotion compiles script, voice, captions, and tall frames into a final cut.",
    description:
      "Remotion renders the timed vertical 1080×1920 (9:16) H.264 MP4 and runs the Step 8 output audit so the final clip is ready for downstream publishing on YouTube Shorts, TikTok, and Facebook Reels.",
    scripts: ["render-timed.mjs", "1080×1920 H.264", "output audit"],
    accentText: "text-[#b67a16] dark:text-[#f6bc53]",
    accentBorder: "border-[#c4943e]/75 dark:border-[#f6bc53]/85",
    accentBg: "bg-[#fbf0d9] dark:bg-[#2a2113]",
    baseZ: 75,
    expandedZ: 145,
    Icon: Film,
  },
];

const WAVEFORM_BARS = [35, 68, 52, 90, 44, 78, 60, 96, 48, 72, 40, 84, 56, 66];

export default function Pipeline3DStack({
  sectionId = "pipeline",
}: {
  sectionId?: string;
}) {
  const rootRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const stackRef = useRef<HTMLDivElement | null>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);

  const isPipelineEligible = useIsPipeline3DEligible();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [fitsViewport, setFitsViewport] = useState(true);
  const [activeLayer, setActiveLayer] = useState(0);

  const is3DActive = isPipelineEligible && fitsViewport;

  useEffect(() => {
    const checkFit = () => {
      if (!isPipelineEligible) {
        setFitsViewport(true);
        return;
      }
      // Measure compact 3D stage geometry independently of the static fallback list:
      // header height + 24px gap + 460px max side-by-side 3D/panel block + 32px vertical padding.
      const headerHeight = headerRef.current?.offsetHeight ?? 120;
      const compactFits = headerHeight + 516 <= window.innerHeight;
      setFitsViewport(compactFits);
    };

    const rafId = window.requestAnimationFrame(checkFit);
    window.addEventListener("resize", checkFit);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", checkFit);
    };
  }, [isPipelineEligible]);

  useGSAP(
    () => {
      if (!is3DActive || !stageRef.current || !stackRef.current) return;

      const mm = gsap.matchMedia();

      mm.add(ELIGIBILITY_QUERY, () => {
        const cards = layerRefs.current.filter(
          (el): el is HTMLDivElement => el !== null,
        );
        if (cards.length === 0 || !stageRef.current || !stackRef.current) return;

        gsap.set(stackRef.current, {
          rotateX: 52,
          rotateZ: -30,
          transformStyle: "preserve-3d",
        });

        cards.forEach((card, idx) => {
          gsap.set(card, {
            z: PIPELINE_LAYERS[idx].baseZ,
          });
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stageRef.current,
            start: "top top",
            end: "+=2200",
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            onUpdate: (self) => {
              const next = Math.min(
                PIPELINE_LAYERS.length - 1,
                Math.floor(self.progress * PIPELINE_LAYERS.length),
              );
              setActiveLayer((prev) => (prev === next ? prev : next));
            },
          },
        });

        tl.to(
          stackRef.current,
          {
            rotateX: 44,
            rotateZ: -20,
            duration: 1,
            ease: "none",
          },
          0,
        );

        cards.forEach((card, idx) => {
          tl.to(
            card,
            {
              z: PIPELINE_LAYERS[idx].expandedZ,
              duration: 1,
              ease: "none",
            },
            0,
          );
        });

        ScrollTrigger.refresh();
      });

      return () => {
        mm.revert();
      };
    },
    { scope: rootRef, dependencies: [is3DActive], revertOnUpdate: true },
  );

  const current = PIPELINE_LAYERS[activeLayer] ?? PIPELINE_LAYERS[0];

  return (
    <section
      id={sectionId}
      ref={rootRef}
      aria-label="Remotion 8-step vertical video pipeline"
      className="px-5 py-16 sm:px-8 lg:px-10"
    >
      <div
        ref={stageRef}
        className={`mx-auto max-w-7xl ${
          is3DActive ? "flex min-h-screen flex-col justify-center py-4" : ""
        }`}
      >
        <div
          ref={headerRef}
          className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-[#236b5d] dark:text-[#4eb89f]">
              <Layers className="size-4" aria-hidden="true" />
              Remotion Vertical 9:16 Pipeline
            </p>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">
              Deterministic + LLM = Best of Both Worlds.
            </h2>
          </div>
          <div className="max-w-xl space-y-2">
            <p className="text-base leading-7 text-[#5b534a] dark:text-[#9e968c]">
              LLMs bring speed, synthesis, and creative framing; deterministic
              code locks in exact timing, 9:16 brand layout, loudness targets,
              and audited renders—no random slop, no manual rework.
            </p>
            <div className="flex flex-wrap gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#236b5d] dark:text-[#4eb89f]">
              <span className="rounded-full border border-[#236b5d]/20 bg-[#e3f0ea]/70 px-2.5 py-0.5 dark:border-[#4eb89f]/25 dark:bg-[#162420]">
                Fast LLM research
              </span>
              <span className="rounded-full border border-[#c4943e]/30 bg-[#fbf0d9]/80 px-2.5 py-0.5 text-[#8d5d0f] dark:border-[#f6bc53]/25 dark:bg-[#2a2113] dark:text-[#f6bc53]">
                Exact timing &amp; layout
              </span>
              <span className="rounded-full border border-[#236b5d]/20 bg-[#e3f0ea]/70 px-2.5 py-0.5 dark:border-[#4eb89f]/25 dark:bg-[#162420]">
                Audited every run
              </span>
            </div>
          </div>
        </div>

        {is3DActive ? (
          <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            {/* Tall 9:16 Isometric 3D Glassmorphic Stack */}
            <div
              className="relative flex h-[430px] items-center justify-center overflow-hidden rounded-[28px] border border-[#141414]/10 bg-[radial-gradient(circle_at_25%_20%,rgba(246,188,83,0.16),transparent_40%),radial-gradient(circle_at_80%_75%,rgba(78,184,159,0.16),transparent_42%),#fbf7ef] shadow-xl shadow-[#24170b]/5 backdrop-blur dark:border-[#f0ece4]/10 dark:bg-[radial-gradient(circle_at_25%_20%,rgba(246,188,83,0.12),transparent_40%),radial-gradient(circle_at_80%_75%,rgba(78,184,159,0.14),transparent_42%),#161411] dark:shadow-black/40"
              style={{ perspective: "1300px" }}
            >
              {/* Subtle vertical telemetry badge */}
              <div className="absolute left-4 top-4 z-10 flex items-center gap-2 rounded-full border border-[#141414]/10 bg-white/75 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4d463e] backdrop-blur dark:border-[#f0ece4]/15 dark:bg-black/40 dark:text-[#d5cdc2]">
                <span className="size-1.5 rounded-full bg-[#4eb89f]" />
                9:16 · 1080×1920
              </div>

              <div
                ref={stackRef}
                className="relative h-[332px] w-[228px]"
                style={{ transformStyle: "preserve-3d" }}
              >
                {PIPELINE_LAYERS.map((layer, idx) => {
                  const isActive = activeLayer === idx;
                  const isAbove = idx > activeLayer;
                  const isBelow = idx < activeLayer;
                  const Icon = layer.Icon;
                  return (
                    <div
                      key={layer.id}
                      ref={(el) => {
                        layerRefs.current[idx] = el;
                      }}
                      className="absolute inset-0"
                      style={{ transformStyle: "preserve-3d" }}
                    >
                      <div
                        className={`flex size-full flex-col justify-between rounded-[24px] border p-3.5 backdrop-blur-md transition-[transform,opacity,box-shadow,border-color,background-color] duration-500 ease-out ${
                          isActive
                            ? `${layer.accentBorder} scale-[1.03] opacity-100 bg-[#fffaf1]/98 shadow-[0_24px_60px_rgba(35,107,93,0.3)] ring-2 ring-[#f6bc53]/80 dark:bg-[#221f1a]/98 dark:shadow-[0_24px_60px_rgba(78,184,159,0.28)]`
                            : isAbove
                            ? "translate-x-24 -translate-y-12 scale-95 opacity-15 pointer-events-none border-[#141414]/15 bg-[#fbf7ef]/35 shadow-sm dark:border-[#f0ece4]/15 dark:bg-[#1c1a16]/30"
                            : isBelow
                            ? "scale-[0.97] opacity-45 border-[#141414]/15 bg-[#fbf7ef]/70 shadow-md dark:border-[#f0ece4]/15 dark:bg-[#1c1a16]/65"
                            : "border-[#141414]/15 bg-[#fbf7ef]/80 shadow-lg dark:border-[#f0ece4]/15 dark:bg-[#1c1a16]/78"
                        }`}
                      >
                      {/* Top bar */}
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] ${layer.accentBg} ${layer.accentText}`}
                          >
                            <Icon className="size-3" aria-hidden="true" />
                            {layer.layerNumber}
                          </span>
                          <span className="font-mono text-[10px] text-[#685f55] dark:text-[#9e968c]">
                            {layer.stepsLabel}
                          </span>
                        </div>
                        <h3 className="mt-2 text-sm font-semibold leading-snug text-[#141414] dark:text-[#f0ece4]">
                          {layer.title}
                        </h3>
                        <p className="mt-0.5 text-[10px] leading-4 text-[#5b534a] dark:text-[#9e968c]">
                          {layer.subtitle}
                        </p>
                      </div>

                      {/* Layer-specific visual content */}
                      <div className="my-2 flex-1 overflow-hidden">
                        {idx === 0 && (
                          <div className="flex h-full flex-col justify-center gap-1.5 rounded-xl border border-[#141414]/10 bg-white/65 p-2.5 dark:border-[#f0ece4]/10 dark:bg-black/30">
                            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#236b5d] dark:text-[#4eb89f]">
                              <Bot className="size-3" aria-hidden="true" />
                              LLM Research &amp; Script
                            </div>
                            <div className="space-y-1">
                              <div className="rounded bg-[#e3f0ea]/80 px-1.5 py-1 font-mono text-[10px] text-[#1c4b42] dark:bg-[#162420] dark:text-[#9be0cd]">
                                &gt; sources: RSS · AP · Reuters
                              </div>
                              <div className="rounded bg-[#fbf0d9]/80 px-1.5 py-1 font-mono text-[10px] text-[#6f4b0e] dark:bg-[#2a2113] dark:text-[#f6bc53]">
                                &gt; prompt: &quot;Draft 45s hook + beats&quot;
                              </div>
                              <div className="rounded bg-black/5 px-1.5 py-1 font-mono text-[10px] text-[#4d463e] dark:bg-white/5 dark:text-[#c7bfb4]">
                                &#123; title, hook, scenes[], sources[] &#125;
                              </div>
                            </div>
                          </div>
                        )}

                        {idx === 1 && (
                          <div className="flex h-full flex-col justify-center gap-2 rounded-xl border border-[#141414]/10 bg-white/65 p-2.5 dark:border-[#f0ece4]/10 dark:bg-black/30">
                            <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.1em] text-[#b67a16] dark:text-[#f6bc53]">
                              <span>TTS + Whisper Timing</span>
                              <span className="font-mono text-[10px]">-16 LUFS</span>
                            </div>
                            <div className="flex h-12 items-end justify-between gap-1 px-0.5">
                              {WAVEFORM_BARS.map((height, bIdx) => (
                                <span
                                  key={bIdx}
                                  className="w-full rounded-full bg-gradient-to-t from-[#236b5d] to-[#f6bc53] opacity-85 dark:from-[#4eb89f]"
                                  style={{ height: `${height}%` }}
                                />
                              ))}
                            </div>
                            <div className="flex flex-wrap gap-1 font-mono text-[10px]">
                              <span className="rounded bg-[#fbf0d9] px-1 py-0.5 text-[#6f4b0e] dark:bg-[#2a2113] dark:text-[#f6bc53]">
                                0.0s &quot;Oil&quot;
                              </span>
                              <span className="rounded bg-black/5 px-1 py-0.5 text-[#4d463e] dark:bg-white/10 dark:text-[#c7bfb4]">
                                0.4s &quot;jumps&quot;
                              </span>
                              <span className="rounded bg-black/5 px-1 py-0.5 text-[#4d463e] dark:bg-white/10 dark:text-[#c7bfb4]">
                                0.9s &quot;again&quot;
                              </span>
                            </div>
                          </div>
                        )}

                        {idx === 2 && (
                          <div className="flex h-full flex-col justify-between gap-2 rounded-xl border border-[#141414]/10 bg-white/65 p-2.5 dark:border-[#f0ece4]/10 dark:bg-black/30">
                            <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#236b5d] dark:text-[#4eb89f]">
                              <Sparkles className="size-3" aria-hidden="true" />
                              LLM Scene Prompts → 9:16
                            </div>
                            <div className="grid grid-cols-3 gap-1.5">
                              {["Hook", "Data", "Close"].map((label, sIdx) => (
                                <div
                                  key={label}
                                  className="relative flex aspect-[9/16] flex-col justify-end overflow-hidden rounded-lg border border-white/20 bg-gradient-to-br from-[#236b5d]/80 via-[#1c1a16] to-[#c4943e]/70 p-1 text-white"
                                >
                                  <span className="font-mono text-[10px] uppercase tracking-wider opacity-90">
                                    0{sIdx + 1}
                                  </span>
                                  <span className="text-[10px] font-semibold leading-tight">
                                    {label}
                                  </span>
                                </div>
                              ))}
                            </div>
                            <div className="flex items-center justify-between font-mono text-[10px] text-[#4d463e] dark:text-[#c7bfb4]">
                              <span>✓ audio</span>
                              <span>✓ json</span>
                              <span>✓ stills</span>
                            </div>
                          </div>
                        )}

                        {idx === 3 && (
                          <div className="flex h-full items-center justify-center gap-2.5 rounded-xl border border-[#141414]/10 bg-white/65 p-2 dark:border-[#f0ece4]/10 dark:bg-black/30">
                            <div className="relative aspect-[9/16] h-full max-h-[148px] shrink-0 overflow-hidden rounded-xl border border-white/30 bg-[#111210] shadow-lg">
                              {!prefersReducedMotion ? (
                                <video
                                  autoPlay
                                  muted
                                  loop
                                  playsInline
                                  poster="/reels/world-conflict-smoke.jpg"
                                  aria-hidden="true"
                                  className="size-full object-cover"
                                >
                                  <source
                                    src="/reels/hero-loop.mp4"
                                    type="video/mp4"
                                  />
                                </video>
                              ) : (
                                <Image
                                  src="/reels/world-conflict-smoke.jpg"
                                  alt="9:16 reel output preview"
                                  fill
                                  sizes="90px"
                                  className="object-cover"
                                />
                              )}
                              <div className="absolute bottom-1 left-1 right-1 rounded bg-black/65 px-1 py-0.5 text-center font-mono text-[10px] font-semibold text-white">
                                1080×1920
                              </div>
                            </div>
                            <div className="flex flex-col gap-1.5 text-[10px]">
                              <span className="inline-flex items-center gap-1 font-semibold text-[#236b5d] dark:text-[#4eb89f]">
                                <CheckCircle2 className="size-3" aria-hidden="true" />
                                Step 8 Output Audit
                              </span>
                              <span className="font-mono text-[10px] text-[#5b534a] dark:text-[#b8b0a6]">
                                9:16 · 30 fps · H.264
                              </span>
                              <div
                                className="flex items-center gap-1.5 pt-0.5"
                                aria-label="Downstream distribution targets"
                              >
                                <span
                                  title="YouTube Shorts"
                                  className="grid size-5 place-items-center rounded-full bg-[#ff0033] text-white"
                                >
                                  <FaYoutube className="size-2.5" aria-hidden="true" />
                                </span>
                                <span
                                  title="TikTok"
                                  className="grid size-5 place-items-center rounded-full bg-[#111111] text-white dark:bg-[#3d3d3d]"
                                >
                                  <FaTiktok className="size-2.5" aria-hidden="true" />
                                </span>
                                <span
                                  title="Facebook Reels"
                                  className="grid size-5 place-items-center rounded-full bg-[#1877f2] text-white"
                                >
                                  <FaFacebookF className="size-2.5" aria-hidden="true" />
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Script chips footer */}
                      <div className="flex flex-wrap items-center gap-1">
                        {layer.scripts.map((script) => (
                          <span
                            key={script}
                            className="rounded border border-[#141414]/10 bg-white/75 px-1.5 py-0.5 font-mono text-[10px] text-[#4d463e] dark:border-[#f0ece4]/10 dark:bg-black/35 dark:text-[#c7bfb4]"
                          >
                            {script}
                          </span>
                        ))}
                      </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Scroll progress readout */}
              <div className="absolute bottom-4 right-4 z-10 rounded-full border border-[#141414]/10 bg-white/75 px-3 py-1 font-mono text-[10px] font-semibold text-[#4d463e] backdrop-blur dark:border-[#f0ece4]/15 dark:bg-black/40 dark:text-[#d5cdc2]">
                Layer 0{activeLayer + 1} / 04
              </div>
            </div>

            {/* Interactive Side Panel */}
            <div className="flex flex-col gap-2.5">
              {PIPELINE_LAYERS.map((layer, idx) => {
                const isActive = activeLayer === idx;
                const Icon = layer.Icon;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setActiveLayer(idx)}
                    aria-pressed={isActive}
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      isActive
                        ? `${layer.accentBorder} bg-[#fffaf1] shadow-md dark:bg-[#211e19]`
                        : "border-[#141414]/10 bg-[#fbf7ef]/60 opacity-75 hover:opacity-100 dark:border-[#f0ece4]/10 dark:bg-[#191612]/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] ${layer.accentText}`}
                      >
                        <Icon className="size-3.5" aria-hidden="true" />
                        {layer.layerNumber} · {layer.stepsLabel}
                      </span>
                      <span className="font-mono text-xs text-[#685f55] dark:text-[#9e968c]">
                        0{idx + 1} / 04
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-semibold text-[#141414] dark:text-[#f0ece4]">
                      {layer.title}
                    </h3>
                    {isActive && (
                      <div className="mt-2 space-y-2">
                        <p className="flex items-start gap-1.5 rounded-lg border border-[#141414]/10 bg-white/70 px-2.5 py-1.5 text-xs font-medium text-[#236b5d] dark:border-[#f0ece4]/10 dark:bg-black/25 dark:text-[#4eb89f]">
                          <Bot className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                          <span>{layer.llmRole}</span>
                        </p>
                        <p className="text-sm leading-6 text-[#5b534a] dark:text-[#b8b0a6]">
                          {layer.description}
                        </p>
                      </div>
                    )}
                  </button>
                );
              })}

              <p className="mt-1 text-xs leading-5 text-[#685f55] dark:text-[#9e968c]">
                Active stage: <span className="font-semibold">{current.title}</span>{" "}
                — YouTube, TikTok, and Facebook badges indicate downstream
                distribution targets; the render pipeline outputs verified tall
                9:16 MP4 files.
              </p>
            </div>
          </div>
        ) : (
          /* Static / Mobile (< 1024px) / Short Viewport / Reduced-Motion Vertical Timeline Fallback */
          <div className="grid gap-4 md:grid-cols-2">
            {PIPELINE_LAYERS.map((layer, idx) => {
              const Icon = layer.Icon;
              return (
                <article
                  key={layer.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#141414]/10 bg-[#fffaf1] p-6 shadow-sm dark:border-[#f0ece4]/10 dark:bg-[#191612]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] ${layer.accentBg} ${layer.accentText}`}
                      >
                        <Icon className="size-3.5" aria-hidden="true" />
                        {layer.layerNumber} · {layer.stepsLabel}
                      </span>
                      <span className="font-mono text-xs text-[#685f55] dark:text-[#9e968c]">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3 className="mt-4 text-2xl font-semibold text-[#141414] dark:text-[#f0ece4]">
                      {layer.title}
                    </h3>
                    <p className="mt-2 text-sm font-medium text-[#5b534a] dark:text-[#b8b0a6]">
                      {layer.subtitle}
                    </p>
                    <p className="mt-3 flex items-start gap-2 rounded-xl border border-[#141414]/10 bg-white/70 p-3 text-xs font-medium text-[#236b5d] dark:border-[#f0ece4]/10 dark:bg-black/25 dark:text-[#4eb89f]">
                      <Bot className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                      <span>{layer.llmRole}</span>
                    </p>
                    <p className="mt-3 text-base leading-7 text-[#62594f] dark:text-[#9e968c]">
                      {layer.description}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#141414]/10 pt-4 dark:border-[#f0ece4]/10">
                    <div className="flex flex-wrap gap-1.5">
                      {layer.scripts.map((script) => (
                        <span
                          key={script}
                          className="rounded-md border border-[#141414]/10 bg-white/75 px-2 py-0.5 font-mono text-xs text-[#4d463e] dark:border-[#f0ece4]/10 dark:bg-black/30 dark:text-[#c7bfb4]"
                        >
                          {script}
                        </span>
                      ))}
                    </div>

                    {idx === 3 && (
                      <div
                        className="flex items-center gap-1.5"
                        aria-label="Downstream distribution targets"
                      >
                        <span className="grid size-6 place-items-center rounded-full bg-[#ff0033] text-white">
                          <FaYoutube className="size-3" aria-hidden="true" />
                        </span>
                        <span className="grid size-6 place-items-center rounded-full bg-[#111111] text-white dark:bg-[#3d3d3d]">
                          <FaTiktok className="size-3" aria-hidden="true" />
                        </span>
                        <span className="grid size-6 place-items-center rounded-full bg-[#1877f2] text-white">
                          <FaFacebookF className="size-3" aria-hidden="true" />
                        </span>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
