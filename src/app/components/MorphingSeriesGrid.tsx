"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Cpu, Globe2, Rocket, TrendingUp } from "lucide-react";
import { useIsDesktopMotionEligible } from "@/app/lib/useMotionEligibility";

const SERIES = [
  {
    num: "01",
    title: "World News",
    short: "Conflict, diplomacy, and policy explained without assuming prior background.",
    detail: "Source-first briefs linking primary reporting, regional maps, and clear timelines so fast-moving stories make sense in 45 seconds.",
    cadence: "Published when context beats noise",
    example: "45s · Map + beat captions · H.264",
    accent: "text-[#4eb89f]",
    border: "border-[#4eb89f]/45",
    bg: "bg-[#4eb89f]/10",
    Icon: Globe2,
  },
  {
    num: "02",
    title: "Oil Price Pulse",
    short: "Crude markets, shipping routes, and geopolitics translated into 45 seconds.",
    detail: "Connects Brent/WTI moves, chokepoints, OPEC signals, and consumer energy pressure into a repeatable visual pulse format.",
    cadence: "Repeatable market pulse track",
    example: "45s · Price pulse + wave cuts · H.264",
    accent: "text-[#f6bc53]",
    border: "border-[#f6bc53]/45",
    bg: "bg-[#f6bc53]/10",
    Icon: TrendingUp,
  },
  {
    num: "03",
    title: "Science & Space",
    short: "Discoveries, orbital missions, and climate stories designed for motion.",
    detail: "Turns dense papers, launch milestones, and astronomical events into crisp vertical explainers with kinetic framing.",
    cadence: "Selected for visual explainability",
    example: "45s · Orbital diagrams + narration · H.264",
    accent: "text-[#4eb89f]",
    border: "border-[#4eb89f]/45",
    bg: "bg-[#4eb89f]/10",
    Icon: Rocket,
  },
  {
    num: "04",
    title: "AI & Tech",
    short: "Practical context around automation, models, and evolving software craft.",
    detail: "Separates real engineering shifts from hype—covering tools, architectures, and deterministic + LLM workflows.",
    cadence: "What changed & why it matters",
    example: "45s · Workflow walkthrough · H.264",
    accent: "text-[#f6bc53]",
    border: "border-[#f6bc53]/45",
    bg: "bg-[#f6bc53]/10",
    Icon: Cpu,
  },
];

export default function MorphingSeriesGrid() {
  const [selected, setSelected] = useState(0);
  const canAnimate = useIsDesktopMotionEligible();

  return (
    <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      {SERIES.map((item, idx) => {
        const isActive = idx === selected;
        const Icon = item.Icon;
        return (
          <motion.button
            key={item.num}
            type="button"
            layout={canAnimate}
            onClick={() => setSelected(idx)}
            onMouseEnter={() => canAnimate && setSelected(idx)}
            aria-expanded={isActive}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className={`cursor-pointer rounded-3xl border p-5 text-left transition-colors ${
              isActive
                ? `${item.border} bg-[#181a16] lg:col-span-2`
                : "border-[#f3efe6]/12 bg-[#141512] hover:border-[#f3efe6]/25 lg:col-span-1"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`font-mono text-xs font-semibold ${item.accent}`}>
                {item.num}
              </span>
              <span className={`grid size-8 place-items-center rounded-xl ${item.bg} ${item.accent}`}>
                <Icon className="size-4" aria-hidden="true" />
              </span>
            </div>

            <h3 className="mt-4 text-xl font-semibold text-[#f3efe6]">
              {item.title}
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#a69f93]">
              {isActive ? item.detail : item.short}
            </p>

            {isActive && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#f3efe6]/10 pt-4">
                <div>
                  <p className={`font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${item.accent}`}>
                    {item.cadence}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-[#a69f93]">
                    {item.example}
                  </p>
                </div>
                <Link
                  href="/reels"
                  onClick={(e) => e.stopPropagation()}
                  className={`inline-flex min-h-[32px] items-center gap-1 font-mono text-xs font-semibold ${item.accent} hover:underline`}
                >
                  Open
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
