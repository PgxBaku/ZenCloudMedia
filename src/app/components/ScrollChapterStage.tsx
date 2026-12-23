"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AudioLines, Bot, Film, ShieldCheck } from "lucide-react";
import { useIsDesktopMotionEligible } from "@/app/lib/useMotionEligibility";

const CHAPTERS = [
  {
    id: "01",
    eyebrow: "Phase 01 · Ingest & AI Draft",
    title: "Human curiosity meets fast synthesis.",
    body: "Selected reporting, official releases, and market feeds enter first. AI drafts a tight 45-second narration arc from those sources; an editor checks the facts before production.",
    image: "/images/concept-about-studio.jpg",
    spec: "Gather sources · Draft episode brief",
    frameEnd: 340,
    accent: "text-[#4eb89f]",
    Icon: Bot,
  },
  {
    id: "02",
    eyebrow: "Phase 02 · Voice & Caption Timing",
    title: "Captions timed to the spoken beat.",
    body: "Narration is targeted near -16 LUFS and timed to word-level captions so on-screen text follows the voice smoothly across vertical screens.",
    image: "/images/concept-reels-archive.jpg",
    spec: "Generate narration · Time captions · Select music",
    frameEnd: 680,
    accent: "text-[#f6bc53]",
    Icon: AudioLines,
  },
  {
    id: "03",
    eyebrow: "Phase 03 · Pre-Render Checks",
    title: "Guardrails before rendering begins.",
    body: "Tall 9:16 visuals, optional stock clips, captions, and audio tracks pass pre-render checks. An editor reviews framing, tone, and sourcing.",
    image: "/images/concept-editorial-desk.jpg",
    spec: "Draft 9:16 visuals · Pre-render review gate",
    frameEnd: 1020,
    accent: "text-[#4eb89f]",
    Icon: ShieldCheck,
  },
  {
    id: "04",
    eyebrow: "Phase 04 · Deterministic + LLM",
    title: "Repeatable 9:16 video assembly.",
    body: "Software assembles script, voice, captions, and tall frames into a typical 1080×1920 vertical MP4—combining creative drafting speed with reliable layout engineering.",
    image: "/images/concept-about-studio.jpg",
    spec: "Assemble 9:16 MP4 · Final output check",
    frameEnd: 1350,
    accent: "text-[#f6bc53]",
    Icon: Film,
  },
];

export default function ScrollChapterStage() {
  const wrapperRef = useRef<HTMLElement | null>(null);
  const isDesktopInteractive = useIsDesktopMotionEligible();
  const [chapterIdx, setChapterIdx] = useState(0);
  const [pct, setPct] = useState(0);

  // Deterministic element-relative scroll tracking (immune to SSR ref-swap bugs)
  useEffect(() => {
    if (!isDesktopInteractive) return;

    let rafId = 0;
    const sync = () => {
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const passed = Math.min(scrollable, Math.max(0, -rect.top));
      // Hit 100% by 88% of the track so Phase 04 holds visibly before releasing
      const ratio = Math.max(0, Math.min(1, passed / (scrollable * 0.88)));
      const nextPct = Math.round(ratio * 100);
      const nextIdx = Math.min(
        CHAPTERS.length - 1,
        Math.floor(ratio * CHAPTERS.length * 0.999),
      );
      setPct((prev) => (prev === nextPct ? prev : nextPct));
      setChapterIdx((prev) => (prev === nextIdx ? prev : nextIdx));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        sync();
      });
    };

    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isDesktopInteractive]);

  const active = CHAPTERS[chapterIdx] ?? CHAPTERS[0];
  const frameNumber = Math.round((pct / 100) * 1350);

  if (!isDesktopInteractive) {
    return (
      <section id="story" className="px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-7xl space-y-6">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#4eb89f]">
              The 4-chapter pipeline
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#f3efe6] sm:text-5xl">
              How we make a reel.
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {CHAPTERS.map((ch) => {
              const Icon = ch.Icon;
              return (
                <article
                  key={ch.id}
                  className="overflow-hidden rounded-3xl border border-[#f3efe6]/12 bg-[#141512]"
                >
                  <div className="relative aspect-[16/9]">
                    <Image
                      src={ch.image}
                      alt={ch.title}
                      fill
                      className="object-cover opacity-80"
                    />
                  </div>
                  <div className="p-6">
                    <p className={`flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.12em] ${ch.accent}`}>
                      <Icon className="size-4" aria-hidden="true" />
                      {ch.eyebrow}
                    </p>
                    <h3 className="mt-2 text-2xl font-semibold text-[#f3efe6]">
                      {ch.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#a69f93]">
                      {ch.body}
                    </p>
                    <p className="mt-4 font-mono text-xs text-[#f3efe6]/70">
                      {ch.spec}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="story"
      ref={wrapperRef}
      className="relative h-[260vh] scroll-mt-20 bg-[#0c0d0b]"
    >
      <div className="sticky top-16 flex h-[calc(100vh-4rem)] items-center overflow-hidden border-y border-[#f3efe6]/10">
        {/* Crossfading chapter backdrop */}
        {CHAPTERS.map((ch, idx) => (
          <div
            key={ch.id}
            aria-hidden={idx !== chapterIdx}
            className={`absolute inset-0 transition-opacity duration-700 ${
              idx === chapterIdx ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={ch.image}
              alt=""
              fill
              className="object-cover opacity-45"
            />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,13,11,0.95)_0%,rgba(12,13,11,0.72)_52%,rgba(12,13,11,0.45)_100%)]" />
          </div>
        ))}

        {/* Scrub progress hairline */}
        <div
          aria-hidden="true"
          style={{ width: `${pct}%` }}
          className="absolute left-0 top-0 h-[3px] bg-gradient-to-r from-[#4eb89f] to-[#f6bc53] transition-[width] duration-150"
        />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Active chapter narrative */}
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-3 font-mono text-xs font-semibold uppercase tracking-[0.14em]">
              <span className={active.accent}>{active.eyebrow}</span>
              <span className="text-[#a69f93]">·</span>
              <span className="text-[#f3efe6]/80">
                STAGE {active.id} / 04
              </span>
            </div>

            <h2 className="min-h-[2.2em] max-w-2xl text-4xl font-semibold leading-[1.08] tracking-tight text-[#f3efe6] sm:text-5xl lg:text-6xl">
              {active.title}
            </h2>

            <p className="mt-5 min-h-[5.25rem] max-w-xl text-base leading-7 text-[#d4cec2] sm:text-lg">
              {active.body}
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#f3efe6]/15 bg-[#0c0d0b]/75 px-4 py-2 font-mono text-xs text-[#f3efe6]/85 backdrop-blur">
              {active.spec}
            </div>

            {/* Live scrubbed readout bar with Freefall Coast / Skyward radial gauge */}
            <div className="mt-10 flex flex-wrap items-center gap-7 border-t border-[#f3efe6]/12 pt-5 font-mono">
              {/* Radial Altimeter / Depth Gauge */}
              <div className="flex items-center gap-3">
                <div className="relative size-14">
                  <svg viewBox="0 0 64 64" className="size-14 -rotate-90" aria-hidden="true">
                    <circle
                      cx="32"
                      cy="32"
                      r="26"
                      fill="none"
                      stroke="rgba(243,239,230,0.14)"
                      strokeWidth="4"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="26"
                      fill="none"
                      stroke="#f6bc53"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={163.36}
                      strokeDashoffset={163.36 * (1 - pct / 100)}
                    />
                  </svg>
                  <span className="absolute inset-0 grid place-items-center text-[11px] font-semibold text-[#f3efe6]">
                    {String(pct).padStart(2, "0")}%
                  </span>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#a69f93]">
                    Story progress
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#4eb89f]">
                    {Math.round((pct / 100) * 45)}s / 45s
                  </p>
                </div>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#a69f93]">
                  Composition frame
                </p>
                <p className="mt-1 text-2xl font-semibold text-[#f6bc53]">
                  {String(frameNumber).padStart(4, "0")} / 1350
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {CHAPTERS.map((ch, idx) => (
                  <span
                    key={ch.id}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === chapterIdx
                        ? "w-8 bg-[#f6bc53]"
                        : idx < chapterIdx
                        ? "w-4 bg-[#4eb89f]"
                        : "w-3 bg-[#f3efe6]/20"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right tall 9:16 monolith preview frame + Kiln & Wheel vertical gauge */}
          <div className="flex items-center justify-center gap-5 lg:justify-end">
            <div className="hidden h-[460px] flex-col items-center justify-between font-mono text-[10px] text-[#a69f93] sm:flex">
              <span>45s</span>
              <div className="relative h-full w-1.5 overflow-hidden rounded-full bg-[#f3efe6]/12 my-2">
                <div
                  className="absolute inset-x-0 bottom-0 rounded-full bg-gradient-to-t from-[#4eb89f] to-[#f6bc53] transition-[height] duration-150"
                  style={{ height: `${Math.max(6, pct)}%` }}
                />
              </div>
              <span>00s</span>
            </div>

            <div className="relative aspect-[9/16] w-[260px] overflow-hidden rounded-[32px] border border-[#f3efe6]/25 bg-[#0c0d0b] shadow-[0_30px_90px_rgba(0,0,0,0.65)] sm:w-[290px]">
              <Image
                src={active.image}
                alt={active.title}
                fill
                className="object-cover transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0c0d0b]/92 via-transparent to-[#0c0d0b]/45" />
              <div className="absolute left-4 right-4 top-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-[#f3efe6]/85">
                <span>9:16</span>
                <span className="text-[#f6bc53]">1080×1920</span>
              </div>
              <div className="absolute bottom-5 left-5 right-5">
                <p className={`font-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${active.accent}`}>
                  Chapter {active.id}
                </p>
                <p className="mt-1.5 text-lg font-semibold leading-snug text-[#f3efe6]">
                  {active.title}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
