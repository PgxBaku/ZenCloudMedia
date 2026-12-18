"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, Bot, Radio, Sparkles } from "lucide-react";
import { useIsDesktopMotionEligible } from "@/app/lib/useMotionEligibility";

type Hero3DStageProps = {
  navSlot: ReactNode;
  heroLeftSlot: ReactNode;
  reelSlot: ReactNode;
  pipelineHref?: string;
};

export default function Hero3DStage({
  navSlot,
  heroLeftSlot,
  reelSlot,
  pipelineHref = "#pipeline",
}: Hero3DStageProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const is3DEligible = useIsDesktopMotionEligible();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  // Scroll-linked 3D choreography (desktop + no-preference only)
  const leftY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const rightY = useTransform(scrollYProgress, [0, 1], [0, -18]);
  const rightRotateY = useTransform(scrollYProgress, [0, 0.5, 1], [-8, 0, 3]);
  const rightRotateX = useTransform(scrollYProgress, [0, 0.5, 1], [4, 0, -2]);
  const rightScale = useTransform(scrollYProgress, [0, 0.45, 1], [0.99, 1.015, 0.995]);
  const badgeTopY = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const badgeRightY = useTransform(scrollYProgress, [0, 1], [0, 26]);
  const badgeBottomY = useTransform(scrollYProgress, [0, 1], [0, -20]);
  const orbOneY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const orbTwoY = useTransform(scrollYProgress, [0, 1], [0, 55]);
  const cueOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);

  return (
    <section
      ref={heroRef}
      className="relative min-h-screen px-5 py-5 sm:px-8 lg:px-10"
    >
      <div className="hero-grid absolute inset-0" />

      {/* Scroll-linked ambient studio glow orbs */}
      <motion.div
        aria-hidden="true"
        style={is3DEligible ? { y: orbOneY } : undefined}
        className="pointer-events-none absolute -left-24 top-20 size-80 rounded-full bg-[#4eb89f]/15 blur-3xl dark:bg-[#4eb89f]/12"
      />
      <motion.div
        aria-hidden="true"
        style={is3DEligible ? { y: orbTwoY } : undefined}
        className="pointer-events-none absolute -right-20 top-48 size-96 rounded-full bg-[#f6bc53]/18 blur-3xl dark:bg-[#f6bc53]/10"
      />

      <div className="relative mx-auto flex min-h-[calc(100vh-40px)] w-full max-w-7xl flex-col overflow-x-clip rounded-[28px] border border-[#141414]/10 bg-[#fbf7ef]/88 shadow-2xl shadow-[#24170b]/10 backdrop-blur dark:border-[#f0ece4]/10 dark:bg-[#1c1a16]/88 dark:shadow-black/30">
        {/* Scroll progress hairline along top edge of hero */}
        {is3DEligible && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX: scrollYProgress, transformOrigin: "0% 50%" }}
            className="h-[2px] w-full bg-gradient-to-r from-[#236b5d] via-[#4eb89f] to-[#f6bc53]"
          />
        )}

        {navSlot}

        <div className="grid flex-1 gap-8 p-5 sm:p-7 lg:grid-cols-[1.02fr_0.98fr] lg:items-stretch">
          {/* Left editorial column with gentle scroll parallax */}
          <motion.div
            style={is3DEligible ? { y: leftY } : undefined}
            className="flex flex-col justify-between gap-10 py-0"
          >
            {heroLeftSlot}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              {/* Compact 2026 studio capability chips */}
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4d463e] dark:text-[#b8b0a6]">
                <span className="rounded-full border border-[#141414]/12 bg-white/70 px-2.5 py-1 dark:border-[#f0ece4]/12 dark:bg-white/5">
                  9:16 Vertical
                </span>
                <span className="rounded-full border border-[#141414]/12 bg-white/70 px-2.5 py-1 dark:border-[#f0ece4]/12 dark:bg-white/5">
                  LLM-Researched
                </span>
                <span className="rounded-full border border-[#141414]/12 bg-white/70 px-2.5 py-1 dark:border-[#f0ece4]/12 dark:bg-white/5">
                  Whisper Captions
                </span>
              </div>

              <motion.a
                href={pipelineHref}
                style={is3DEligible ? { opacity: cueOpacity } : undefined}
                className="inline-flex min-h-[32px] items-center gap-1.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#236b5d] transition hover:opacity-80 dark:text-[#4eb89f]"
              >
                Explore 3D pipeline
                <ArrowDown className="size-3.5" aria-hidden="true" />
              </motion.a>
            </div>
          </motion.div>

          {/* Right 3D scroll-driven reel showcase */}
          <div
            className="relative flex items-stretch"
            style={is3DEligible ? { perspective: "1400px" } : undefined}
          >
            <motion.div
              style={
                is3DEligible
                  ? {
                      y: rightY,
                      rotateY: rightRotateY,
                      rotateX: rightRotateX,
                      scale: rightScale,
                    }
                  : undefined
              }
              className="relative flex w-full items-stretch"
            >
              <div className="relative w-full">
                <div className="relative z-10 h-full w-full">{reelSlot}</div>

                {/* Floating perimeter glass chips (outside interactive card plane) */}
                {is3DEligible && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 hidden lg:block"
                  >
                    <motion.div
                      key="badge-llm"
                      style={{ y: badgeTopY }}
                      className="absolute -left-3 -top-4 flex items-center gap-2 rounded-full border border-white/25 bg-[#131817]/92 px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-xl backdrop-blur-md"
                    >
                      <Bot className="size-3.5 text-[#4eb89f]" aria-hidden="true" />
                      <span>LLM → Script</span>
                    </motion.div>

                    <motion.div
                      key="badge-spec"
                      style={{ y: badgeRightY }}
                      className="absolute -right-2 -top-4 flex items-center gap-2 rounded-full border border-[#f6bc53]/40 bg-[#1c1a16]/92 px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f6bc53] shadow-xl backdrop-blur-md"
                    >
                      <Sparkles className="size-3.5" aria-hidden="true" />
                      <span>9:16 · 1080×1920</span>
                    </motion.div>

                    <motion.div
                      key="badge-whisper"
                      style={{ y: badgeBottomY }}
                      className="absolute -bottom-4 left-6 flex items-center gap-2 rounded-full border border-white/25 bg-[#131817]/92 px-3.5 py-1.5 text-[11px] font-semibold text-white/95 shadow-xl backdrop-blur-md"
                    >
                      <Radio className="size-3.5 text-[#f6bc53]" aria-hidden="true" />
                      <span>Whisper + Remotion</span>
                      <ArrowUpRight className="size-3 opacity-70" aria-hidden="true" />
                    </motion.div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
