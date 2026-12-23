"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Play } from "lucide-react";
import { FaFacebookF, FaTiktok, FaYoutube } from "react-icons/fa6";
import type { ResolvedTrack } from "@/app/lib/reels";

const FILTERS = ["all", "youtube", "tiktok", "facebook"] as const;
type Filter = (typeof FILTERS)[number];

const META = {
  youtube: { Icon: FaYoutube, label: "YouTube" },
  tiktok: { Icon: FaTiktok, label: "TikTok" },
  facebook: { Icon: FaFacebookF, label: "Facebook" },
} as const;

export default function FilterableReelsGrid({
  tracks,
}: {
  tracks: ResolvedTrack[];
}) {
  const [filter, setFilter] = useState<Filter>("all");

  const visible = useMemo(
    () =>
      filter === "all" ? tracks : tracks.filter((t) => t.platform === filter),
    [tracks, filter],
  );

  return (
    <div>
      <div
        role="tablist"
        aria-label="Filter reels by platform"
        className="mb-6 flex flex-wrap gap-2"
      >
        {FILTERS.map((key) => {
          const active = filter === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(key)}
              className={`min-h-[38px] cursor-pointer rounded-full border px-4 font-mono text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                active
                  ? "border-[var(--ink)] bg-[var(--accent-bg)] text-[var(--accent-ink)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              {key === "all" ? `All (${tracks.length})` : META[key].label}
            </button>
          );
        })}
      </div>

      <motion.div
        layout
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6"
      >
        <AnimatePresence mode="popLayout">
          {visible.map((track, idx) => {
            const { Icon, label } = META[track.platform];
            return (
              <motion.a
                key={track.title}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.22 }}
                href={track.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Watch ${track.title} on ${label}`}
                className="group relative aspect-[9/16] cursor-pointer overflow-hidden rounded-2xl border border-[var(--border)] bg-[#111210] shadow-md transition-colors hover:border-[var(--amber)]"
              >
                <Image
                  src={track.image}
                  alt={`${track.title} reel preview`}
                  fill
                  sizes="(min-width: 1024px) 200px, (min-width: 640px) 30vw, 45vw"
                  className="pointer-events-none object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(9,10,9,0.28)_0%,rgba(9,10,9,0.1)_40%,rgba(9,10,9,0.92)_100%)]" />
                <div className="pointer-events-none relative flex h-full flex-col justify-between p-3 text-[#f3efe6]">
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-full bg-black/65 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] backdrop-blur group-hover:bg-[#f6bc53] group-hover:text-[#090a09]">
                      {track.tag}
                    </span>
                    <span className={`grid size-7 place-items-center rounded-full shadow ${track.platformClass}`}>
                      <Icon className="size-3.5" aria-hidden="true" />
                    </span>
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="font-mono text-[10px] font-semibold text-[#f6bc53]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="grid size-7 place-items-center rounded-full bg-white/15 backdrop-blur group-hover:bg-[#f6bc53] group-hover:text-[#090a09]">
                        <Play className="size-3 fill-current" aria-hidden="true" />
                      </span>
                    </div>
                    <p className="flex items-center justify-between gap-1 text-sm font-semibold leading-tight">
                      <span className="truncate">{track.title}</span>
                      <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-[#d4cec2]">
                      {label}
                    </p>
                  </div>
                </div>
              </motion.a>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
