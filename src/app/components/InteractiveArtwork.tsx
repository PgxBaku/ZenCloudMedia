"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import Image from "next/image";
import { useIsDesktopMotionEligible } from "@/app/lib/useMotionEligibility";

export type ArtworkSpot = {
  id: string;
  label: string;
  note: string;
  xPercent: number;
  yPercent: number;
  tone?: "teal" | "amber";
};

export default function InteractiveArtwork({
  src,
  alt,
  captionLeft,
  captionRight,
  spots = [],
}: {
  src: string;
  alt: string;
  captionLeft: string;
  captionRight: string;
  spots?: ArtworkSpot[];
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const isInteractive = useIsDesktopMotionEligible();
  const hasScrollLock = spots.length > 1;
  const activeScrollLock = isInteractive && hasScrollLock;

  const [hovered, setHovered] = useState(false);
  const [active, setActive] = useState<string | null>(
    spots.length > 0 ? spots[0].id : null,
  );
  const [progress, setProgress] = useState(0);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  // Sync spotlight position and active hotspot dot to scroll progress
  useEffect(() => {
    if (!activeScrollLock) return;

    let rafId = 0;
    const syncToScroll = () => {
      const track = trackRef.current;
      if (!track || window.innerWidth < 1024) return;

      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const passed = Math.min(scrollable, Math.max(0, -rect.top));
      const ratio = passed / scrollable;
      setProgress(ratio);

      const nextIdx = Math.min(
        spots.length - 1,
        Math.floor(ratio * spots.length * 0.999),
      );
      const nextSpot = spots[nextIdx];
      if (!nextSpot) return;

      setActive((prev) => (prev === nextSpot.id ? prev : nextSpot.id));

      if (!hovered && frameRef.current) {
        frameRef.current.style.setProperty("--sx", `${nextSpot.xPercent}%`);
        frameRef.current.style.setProperty("--sy", `${nextSpot.yPercent}%`);
      }
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        syncToScroll();
      });
    };

    syncToScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [activeScrollLock, hovered, spots]);

  const onMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (!isInteractive || e.pointerType !== "mouse" || !frameRef.current) return;
      const r = frameRef.current.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width;
      const ny = (e.clientY - r.top) / r.height;
      frameRef.current.style.setProperty("--sx", `${(nx * 100).toFixed(1)}%`);
      frameRef.current.style.setProperty("--sy", `${(ny * 100).toFixed(1)}%`);
      setParallax({
        x: (0.5 - nx) * 2.2,
        y: (0.5 - ny) * 1.8,
      });
    },
    [isInteractive],
  );

  const onLeave = useCallback(() => {
    setHovered(false);
    setParallax({ x: 0, y: 0 });
    if (!activeScrollLock) {
      setActive(null);
    } else if (active && frameRef.current) {
      const currentSpot = spots.find((s) => s.id === active);
      if (currentSpot) {
        frameRef.current.style.setProperty("--sx", `${currentSpot.xPercent}%`);
        frameRef.current.style.setProperty("--sy", `${currentSpot.yPercent}%`);
      }
    }
  }, [active, activeScrollLock, spots]);

  const handleSelectSpot = useCallback(
    (spot: ArtworkSpot, idx: number) => {
      setActive(spot.id);
      if (frameRef.current) {
        frameRef.current.style.setProperty("--sx", `${spot.xPercent}%`);
        frameRef.current.style.setProperty("--sy", `${spot.yPercent}%`);
      }
      if (activeScrollLock && trackRef.current && window.innerWidth >= 1024) {
        const trackTop =
          trackRef.current.getBoundingClientRect().top + window.scrollY;
        const scrollable = Math.max(
          1,
          trackRef.current.offsetHeight - window.innerHeight,
        );
        const targetY =
          trackTop + scrollable * ((idx + 0.35) / spots.length);
        window.scrollTo({ top: targetY, behavior: "smooth" });
      }
    },
    [activeScrollLock, spots.length],
  );

  const activeIdx = Math.max(
    0,
    spots.findIndex((s) => s.id === active),
  );
  const activeSpot = spots[activeIdx];

  // Camera pan & zoom math (clamped so image edges never expose black bars)
  const camZoom = activeScrollLock && activeSpot ? 1.14 : 1.05;
  const rawPanX = activeSpot ? (50 - activeSpot.xPercent) * 0.16 : 0;
  const rawPanY = activeSpot ? (50 - activeSpot.yPercent) * 0.14 : 0;
  const panX = activeScrollLock
    ? Math.max(-5.5, Math.min(5.5, rawPanX + parallax.x))
    : parallax.x;
  const panY = activeScrollLock
    ? Math.max(-4.5, Math.min(4.5, rawPanY + parallax.y))
    : parallax.y;

  return (
    <div
      ref={trackRef}
      data-artwork-lock={hasScrollLock ? "on" : "off"}
      className={hasScrollLock ? "relative lg:h-[220vh]" : "relative"}
    >
      <div className={hasScrollLock ? "lg:sticky lg:top-24" : ""}>
        <figure className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[#111210] shadow-xl">
          <div
            ref={frameRef}
            onPointerMove={onMove}
            onPointerEnter={() => isInteractive && setHovered(true)}
            onPointerLeave={onLeave}
            className="relative aspect-[16/9] w-full overflow-hidden"
          >
            {/* Camera-guided Pan & Zoom layer */}
            <div
              style={{
                transform: `scale(${camZoom}) translate3d(${panX.toFixed(2)}%, ${panY.toFixed(2)}%, 0)`,
              }}
              className="absolute inset-0 transition-transform duration-700 ease-out will-change-transform"
            >
              <Image
                src={src}
                alt={alt}
                fill
                priority
                className="pointer-events-none object-cover"
              />

              {/* Subtle animated SVG constellation paths connecting hotspots */}
              {spots.length > 1 && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 size-full"
                >
                  {spots.slice(0, -1).map((spot, idx) => {
                    const next = spots[idx + 1];
                    const lit = idx < activeIdx;
                    const current = idx === activeIdx;
                    return (
                      <line
                        key={`${spot.id}-${next.id}`}
                        x1={spot.xPercent}
                        y1={spot.yPercent}
                        x2={next.xPercent}
                        y2={next.yPercent}
                        stroke={lit || current ? "#f6bc53" : "rgba(244,240,232,0.28)"}
                        strokeWidth={lit || current ? 0.35 : 0.2}
                        strokeDasharray={lit ? "0" : "1.2 1.2"}
                        className="transition-all duration-500"
                      />
                    );
                  })}
                </svg>
              )}

              {/* Hotspot Dots locked to the exact same camera pan/zoom space */}
              {spots.map((spot, idx) => {
                const open = active === spot.id;
                const teal = spot.tone === "teal";
                return (
                  <div
                    key={spot.id}
                    style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
                    className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                  >
                    {open && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 rounded-full animate-ping opacity-55 ${
                          teal ? "bg-[#4eb89f]/60" : "bg-[#f6bc53]/60"
                        }`}
                      />
                    )}
                    <button
                      type="button"
                      data-artwork-dot={spot.id}
                      aria-label={`${spot.label}: ${spot.note}`}
                      aria-expanded={open}
                      onMouseEnter={() => {
                        setActive(spot.id);
                        frameRef.current?.style.setProperty(
                          "--sx",
                          `${spot.xPercent}%`,
                        );
                        frameRef.current?.style.setProperty(
                          "--sy",
                          `${spot.yPercent}%`,
                        );
                      }}
                      onFocus={() => setActive(spot.id)}
                      onClick={() => handleSelectSpot(spot, idx)}
                      className={`relative grid size-9 cursor-pointer place-items-center rounded-full border backdrop-blur-md transition-transform duration-300 ${
                        teal
                          ? "border-[#4eb89f] bg-black/75"
                          : "border-[#f6bc53] bg-black/75"
                      } ${open ? "scale-120 ring-2 ring-white/85" : "hover:scale-110"}`}
                    >
                      <span
                        className={`size-2.5 rounded-full ${
                          teal ? "bg-[#4eb89f]" : "bg-[#f6bc53]"
                        }`}
                      />
                    </button>
                    {open && (
                      <div
                        role="tooltip"
                        className={`pointer-events-none absolute bottom-12 left-1/2 z-30 w-52 -translate-x-1/2 rounded-xl border bg-[#090a09]/95 p-3 shadow-2xl transition-all duration-300 ${
                          teal ? "border-[#4eb89f]/60" : "border-[#f6bc53]/60"
                        }`}
                      >
                        <p
                          className={`font-mono text-[10px] font-bold uppercase tracking-[0.12em] ${
                            teal ? "text-[#4eb89f]" : "text-[#f6bc53]"
                          }`}
                        >
                          {spot.label}
                        </p>
                        <p className="mt-1 text-xs leading-4 text-[#f3efe6]/90">
                          {spot.note}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Radial pointer/focus spotlight */}
            {isInteractive && (
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                  hovered || activeScrollLock ? "opacity-100" : "opacity-0"
                }`}
                style={{
                  background:
                    "radial-gradient(380px circle at var(--sx, 50%) var(--sy, 50%), rgba(246,188,83,0.34), rgba(78,184,159,0.18) 44%, transparent 72%)",
                  mixBlendMode: "screen",
                }}
              />
            )}

            {/* Cinematic vignette */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090a09]/88 via-transparent to-[#090a09]/35" />

            {/* Top scroll progress hairline + counter */}
            {hasScrollLock && (
              <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
                <div className="h-[2px] bg-white/15">
                  <div
                    className="h-full bg-gradient-to-r from-[#4eb89f] to-[#f6bc53] transition-[width] duration-200"
                    style={{
                      width: `${Math.max(
                        100 / spots.length,
                        Math.round(progress * 100),
                      )}%`,
                    }}
                  />
                </div>
                <div className="mt-3 flex items-center justify-end px-4 sm:px-6">
                  <span className="rounded-full border border-white/20 bg-black/55 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#f6bc53] backdrop-blur">
                    0{activeIdx + 1} / 0{spots.length}
                  </span>
                </div>
              </div>
            )}

            {/* Bottom Caption + Quick-Jump Hotspot Pills */}
            <figcaption className="absolute bottom-3 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 sm:bottom-4 sm:left-6 sm:right-6">
              <span className="pointer-events-none font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f3efe6]">
                {captionLeft}
              </span>

              {spots.length > 1 ? (
                <div className="hidden flex-wrap items-center gap-1.5 md:flex">
                  {spots.map((s, idx) => {
                    const isActive = active === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleSelectSpot(s, idx)}
                        className={`cursor-pointer rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                          isActive
                            ? "border-[#f6bc53] bg-[#f6bc53] text-[#0d0d0d]"
                            : "border-white/20 bg-black/50 text-[#f3efe6]/80 hover:border-white/50"
                        }`}
                      >
                        0{idx + 1} · {s.label}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <span className="pointer-events-none font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f6bc53]">
                  {captionRight}
                </span>
              )}
            </figcaption>
          </div>
        </figure>
      </div>
    </div>
  );
}
