"use client";

import { useCallback, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, ExternalLink, Sparkles } from "lucide-react";
import { FaFacebookF, FaTiktok, FaYoutube } from "react-icons/fa6";
import type { ResolvedTrack } from "@/app/lib/reels";
import { useIsDesktopMotionEligible } from "@/app/lib/useMotionEligibility";

const FALLBACK_REELS: ResolvedTrack[] = [
  {
    title: "World News",
    tag: "World",
    platform: "youtube",
    platformClass: "bg-[#ff0033] text-white",
    href: "https://www.youtube.com/@ZenCloud1Media/shorts",
    image: "/reels/news-harbor-smoke.jpg",
  },
  {
    title: "Oil Price Pulse",
    tag: "Markets",
    platform: "tiktok",
    platformClass: "bg-[#111111] text-white",
    href: "https://www.tiktok.com/@baku_retsu",
    image: "/reels/oil-price-pulse-cover.jpeg",
  },
  {
    title: "Gaming",
    tag: "Gaming",
    platform: "facebook",
    platformClass: "bg-[#1877f2] text-white",
    href: "https://www.facebook.com/61573241866709",
    image: "/reels/oil-price-pulse-pressures.jpeg",
  },
];

const PLATFORM_META = {
  youtube: { label: "YouTube Shorts", Icon: FaYoutube },
  tiktok: { label: "TikTok", Icon: FaTiktok },
  facebook: { label: "Facebook Reels", Icon: FaFacebookF },
} as const;

type AutopilotLaunchHeroProps = {
  reels?: ResolvedTrack[];
};

export default function AutopilotLaunchHero({
  reels = FALLBACK_REELS,
}: AutopilotLaunchHeroProps) {
  const items = reels.length > 0 ? reels : FALLBACK_REELS;
  const wrapperRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const isInteractive = useIsDesktopMotionEligible();

  const [activeIdx, setActiveIdx] = useState(0);
  const [pct, setPct] = useState(0);

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start start", "end end"],
  });

  // Floating frosted ticker card parallax
  const cardLeftY = useTransform(scrollYProgress, [0, 1], [28, -76]);
  const cardRightY = useTransform(scrollYProgress, [0, 1], [-18, 68]);
  const cardBottomY = useTransform(scrollYProgress, [0, 1], [44, -44]);

  // Scrub video.currentTime & flip active reel object with scroll progress
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const clamped = Math.max(0, Math.min(1, latest));
    const nextPct = Math.round(clamped * 100);
    const nextIdx = Math.min(
      items.length - 1,
      Math.floor(clamped * items.length),
    );
    setPct((prev) => (prev === nextPct ? prev : nextPct));
    setActiveIdx((prev) => (prev === nextIdx ? prev : nextIdx));

    const v = videoRef.current;
    if (isInteractive && v && Number.isFinite(v.duration) && v.duration > 0) {
      v.currentTime = clamped * v.duration;
    }
  });

  const handleSelectReel = useCallback(
    (idx: number) => {
      setActiveIdx(idx);
      const frac = items.length > 1 ? idx / (items.length - 1) : 0;
      setPct(Math.round(frac * 100));

      const wrapper = wrapperRef.current;
      if (isInteractive && wrapper) {
        const top = wrapper.getBoundingClientRect().top + window.scrollY;
        const scrollable = Math.max(1, wrapper.offsetHeight - window.innerHeight);
        const targetY = top + scrollable * ((idx + 0.2) / items.length);
        window.scrollTo({ top: targetY, behavior: "smooth" });
      }
    },
    [isInteractive, items.length],
  );

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (!isInteractive || e.pointerType !== "mouse" || !glowRef.current) return;
      const r = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      glowRef.current.style.setProperty("--mx", `${x.toFixed(1)}%`);
      glowRef.current.style.setProperty("--my", `${y.toFixed(1)}%`);
    },
    [isInteractive],
  );

  const active = items[activeIdx] ?? items[0];
  const activeMeta = PLATFORM_META[active.platform];

  return (
    <section
      ref={wrapperRef}
      className="relative bg-[#0d0d0d] py-24 text-[#f4f0e8] lg:h-[380vh] lg:py-0"
    >
      <div
        onPointerMove={handlePointerMove}
        className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:sticky lg:top-0 lg:flex lg:h-screen lg:max-w-none lg:items-center lg:overflow-hidden lg:px-0"
      >
        {/* Background Layer 1: Scroll-scrubbed video + atmospheric key art */}
        {isInteractive && (
          <div className="pointer-events-none absolute inset-0">
            <Image
              src="/images/hero-signal-horizon.jpg"
              alt=""
              fill
              priority
              className="object-cover opacity-35"
            />
            <video
              ref={videoRef}
              muted
              playsInline
              preload="auto"
              poster="/reels/world-conflict-smoke.jpg"
              aria-hidden="true"
              className="absolute inset-0 size-full object-cover opacity-40 mix-blend-screen"
            >
              <source src="/reels/hero-loop.mp4" type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(13,13,13,0.18),rgba(13,13,13,0.92)_78%)]" />
          </div>
        )}

        {/* Background Layer 2: Real-time cursor-reactive ambient glow */}
        {isInteractive && (
          <div
            ref={glowRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(520px circle at var(--mx, 50%) var(--my, 42%), rgba(246,188,83,0.16), rgba(78,184,159,0.10) 42%, transparent 72%)",
            }}
          />
        )}

        {/* Scrub hairline */}
        {isInteractive && (
          <motion.div
            aria-hidden="true"
            style={{ scaleX: scrollYProgress, transformOrigin: "0% 50%" }}
            className="absolute inset-x-0 top-0 z-30 h-[2px] bg-gradient-to-r from-[#4eb89f] via-[#f6bc53] to-[#f4f0e8]"
          />
        )}

        {/* Foreground Cinema Composition */}
        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.08fr_0.92fr]">
          {/* Left Narrative + Interactive Reel Flip Rail */}
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f6bc53] backdrop-blur-md">
              <Sparkles className="size-3.5" aria-hidden="true" />
              ZenCloudMedia · News Without the Noise
            </p>

            <h1 className="mt-6 text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              News without{" "}
              <span className="font-editorial italic font-normal text-[#f6bc53]">
                sensationalism.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-[#c8c2b7] sm:text-lg">
              For viewers committed to staying informed without the hype. We
              present balanced pros and cons on world news, energy, science, and
              tech—and list sources in every description so you can investigate
              further.
            </p>

            {/* Sample Reel selector pills */}
            <div
              role="tablist"
              aria-label="Sample reels"
              className="mt-7 flex flex-wrap gap-2"
            >
              {items.map((item, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={`${item.platform}-${item.title}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleSelectReel(idx)}
                    className={`max-w-[200px] truncate cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                      isSelected
                        ? "border-[#f6bc53] bg-[#f6bc53] text-[#0d0d0d]"
                        : "border-white/15 bg-white/5 text-[#d4cec2] hover:border-white/35"
                    }`}
                  >
                    {String(idx + 1).padStart(2, "0")} · {item.title}
                  </button>
                );
              })}
            </div>

            {/* High-contrast CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={active.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#f4f0e8] px-6 text-sm font-semibold text-[#0d0d0d] transition-colors hover:bg-[#f6bc53]"
              >
                {active.href.includes("/shorts/") || active.href.includes("/video/")
                  ? `Watch on ${activeMeta.label}`
                  : `Visit ${activeMeta.label} channel`}
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
              <Link
                href="/#story"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 text-sm font-semibold text-[#f4f0e8] backdrop-blur hover:border-[#4eb89f]"
              >
                Four phases
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/15 bg-transparent px-5 text-sm font-semibold text-[#d4cec2] hover:border-white/40 hover:text-white"
              >
                Dashboard demo
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right Centerpiece: Clickable 9:16 Flip Deck + Floating Frosted Chips */}
          <div className="relative flex min-h-[500px] items-center justify-center">
            {isInteractive && (
              <>
                <motion.div
                  aria-hidden="true"
                  style={{ y: cardLeftY }}
                  className="pointer-events-none absolute left-0 top-14 z-10 hidden rounded-2xl border border-white/20 bg-[#121212]/78 px-4 py-3 font-mono text-xs backdrop-blur-xl sm:block"
                >
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[#4eb89f]">
                    {active.tag}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#f4f0e8]">
                    9:16 · 1080×1920
                  </p>
                </motion.div>

                <motion.div
                  aria-hidden="true"
                  style={{ y: cardRightY }}
                  className="pointer-events-none absolute right-0 top-28 z-10 hidden rounded-2xl border border-[#f6bc53]/35 bg-[#121212]/78 px-4 py-3 font-mono text-xs backdrop-blur-xl sm:block"
                >
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[#f6bc53]">
                    Destination
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#f4f0e8]">
                    {activeMeta.label}
                  </p>
                </motion.div>

                <motion.div
                  aria-hidden="true"
                  style={{ y: cardBottomY }}
                  className="pointer-events-none absolute bottom-10 left-4 z-10 hidden rounded-2xl border border-white/20 bg-[#121212]/78 px-4 py-3 font-mono text-xs backdrop-blur-xl sm:block"
                >
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[#a69f93]">
                    Featured reel
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#f6bc53]">
                    {activeIdx + 1} of {items.length} · {pct}%
                  </p>
                </motion.div>
              </>
            )}

            {/* Flipping Stack of Clickable 9:16 Reel Cards */}
            <div className="relative h-[470px] w-[264px] sm:h-[490px] sm:w-[278px]">
              {items.map((item, idx) => {
                const offset = idx - activeIdx;
                const isActive = offset === 0;
                const meta = PLATFORM_META[item.platform];
                const Icon = meta.Icon;
                const abs = Math.abs(offset);

                // Keep nearby cards fanned behind the active clickable card
                const translateX = offset === 0 ? 0 : Math.sign(offset) * Math.min(abs, 2) * 26;
                const translateY = Math.min(abs, 2) * 14;
                const rotateDeg = offset === 0 ? 0 : Math.sign(offset) * Math.min(abs, 2) * 4.5;
                const scale = isActive ? 1 : Math.max(0.84, 1 - abs * 0.08);
                const opacity = isActive ? 1 : abs === 1 ? 0.52 : abs === 2 ? 0.24 : 0;
                const zIndex = isActive ? 30 : Math.max(1, 20 - abs * 5);

                return (
                  <a
                    key={`${item.platform}-${item.title}-${idx}`}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${item.title} on ${meta.label}`}
                    data-reel-card={idx}
                    data-active={isActive ? "true" : "false"}
                    style={{
                      transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotateDeg}deg) scale(${scale})`,
                      opacity,
                      zIndex,
                    }}
                    className={`group absolute inset-0 block cursor-pointer overflow-hidden rounded-[34px] border bg-[#0d0d0d] shadow-[0_32px_100px_rgba(0,0,0,0.82)] transition-[transform,opacity,border-color] duration-500 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f6bc53] ${
                      isActive
                        ? "border-[#f6bc53]/70 pointer-events-auto"
                        : abs <= 2
                          ? "border-white/20 pointer-events-auto"
                          : "border-white/10 pointer-events-none"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt={item.title}
                      className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d0d0d]/95 via-[#0d0d0d]/25 to-[#0d0d0d]/55" />

                    {/* Top badge row */}
                    <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.08em] ${item.platformClass}`}
                      >
                        <Icon className="size-3" aria-hidden="true" />
                        {meta.label}
                      </span>
                      <span className="rounded-full border border-white/25 bg-black/50 px-2.5 py-1 font-mono text-[10px] font-bold text-[#f6bc53] backdrop-blur">
                        {String(idx + 1).padStart(2, "0")}/{String(items.length).padStart(2, "0")}
                      </span>
                    </div>

                    {/* Bottom title + external link cue */}
                    <div className="pointer-events-none absolute inset-x-5 bottom-5">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#4eb89f]">
                        {item.tag}
                      </p>
                      <p className="mt-1 line-clamp-2 text-2xl font-bold leading-tight text-[#f4f0e8]">
                        {item.title}
                      </p>
                      <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#f4f0e8] backdrop-blur transition-colors group-hover:border-[#f6bc53] group-hover:bg-[#f6bc53] group-hover:text-[#0d0d0d]">
                        Open reel site
                        <ExternalLink className="size-3" aria-hidden="true" />
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
