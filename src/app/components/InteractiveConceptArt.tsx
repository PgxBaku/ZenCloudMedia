"use client";

import { useCallback, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import { useIsDesktopMotionEligible } from "@/app/lib/useMotionEligibility";

export type ConceptHotspot = {
  id: string;
  label: string;
  note: string;
  xPercent: number;
  yPercent: number;
  tone?: "teal" | "amber";
};

type InteractiveConceptArtProps = {
  src: string;
  alt: string;
  captionLeft: string;
  captionRight: string;
  captionTone?: "teal" | "amber";
  hotspots?: ConceptHotspot[];
};

export default function InteractiveConceptArt({
  src,
  alt,
  captionLeft,
  captionRight,
  captionTone = "amber",
  hotspots = [],
}: InteractiveConceptArtProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const imgWrapRef = useRef<HTMLDivElement | null>(null);
  const isInteractive = useIsDesktopMotionEligible();
  const [hovered, setHovered] = useState(false);
  const [activeSpot, setActiveSpot] = useState<string | null>(null);

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (!isInteractive || e.pointerType !== "mouse" || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width; // 0..1
      const ny = (e.clientY - rect.top) / rect.height; // 0..1
      const dx = nx - 0.5; // -0.5..0.5
      const dy = ny - 0.5; // -0.5..0.5

      cardRef.current.style.setProperty("--spot-x", `${(nx * 100).toFixed(1)}%`);
      cardRef.current.style.setProperty("--spot-y", `${(ny * 100).toFixed(1)}%`);
      cardRef.current.style.setProperty("--tilt-x", `${(-dy * 6).toFixed(2)}deg`);
      cardRef.current.style.setProperty("--tilt-y", `${(dx * 7).toFixed(2)}deg`);

      if (imgWrapRef.current) {
        imgWrapRef.current.style.setProperty("--pan-x", `${(-dx * 22).toFixed(1)}px`);
        imgWrapRef.current.style.setProperty("--pan-y", `${(-dy * 14).toFixed(1)}px`);
      }
    },
    [isInteractive],
  );

  const handlePointerEnter = useCallback(() => {
    if (isInteractive) setHovered(true);
  }, [isInteractive]);

  const handlePointerLeave = useCallback(() => {
    setHovered(false);
    setActiveSpot(null);
    if (cardRef.current) {
      cardRef.current.style.removeProperty("--tilt-x");
      cardRef.current.style.removeProperty("--tilt-y");
    }
    if (imgWrapRef.current) {
      imgWrapRef.current.style.removeProperty("--pan-x");
      imgWrapRef.current.style.removeProperty("--pan-y");
    }
  }, []);

  return (
    <figure
      className="group relative"
      style={isInteractive ? { perspective: "1200px" } : undefined}
    >
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        className={`relative aspect-[16/9] w-full overflow-hidden rounded-3xl border border-[#141414]/15 bg-[#111210] shadow-xl shadow-black/20 dark:border-[#f0ece4]/15 ${
          isInteractive
            ? "transition-[transform,box-shadow,border-color] duration-200 ease-out [transform:rotateX(var(--tilt-x,0deg))_rotateY(var(--tilt-y,0deg))] hover:border-[#f6bc53]/45 hover:shadow-[0_28px_70px_rgba(35,107,93,0.3)]"
            : ""
        }`}
      >
        {/* Parallax artwork layer */}
        <div
          ref={imgWrapRef}
          className={`absolute inset-0 ${
            isInteractive
              ? "transition-transform duration-200 ease-out [transform:scale(1.06)_translate3d(var(--pan-x,0px),var(--pan-y,0px),0)]"
              : ""
          }`}
        >
          <Image
            src={src}
            alt={alt}
            fill
            priority
            sizes="(min-width: 1024px) 920px, 100vw"
            className="pointer-events-none select-none object-cover"
          />
        </div>

        {/* Cursor-following radial illumination spotlight */}
        {isInteractive && (
          <>
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                hovered ? "opacity-100" : "opacity-0"
              }`}
              style={{
                background:
                  "radial-gradient(360px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(246, 188, 83, 0.30), rgba(78, 184, 159, 0.16) 40%, transparent 72%)",
                mixBlendMode: "screen",
              }}
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                hovered ? "opacity-100" : "opacity-0"
              }`}
              style={{
                background:
                  "radial-gradient(140px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(255, 250, 241, 0.24), transparent 70%)",
              }}
            />
          </>
        )}

        {/* Base bottom gradient for crisp caption readability */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111210]/78 via-transparent to-transparent" />

        {/* Interactive gesture hint */}
        {isInteractive && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute right-3 top-3 rounded-full border border-white/20 bg-[#111210]/70 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f3efe6]/85 backdrop-blur-md transition-opacity duration-300 sm:right-4 sm:top-4 ${
              hovered ? "opacity-0" : "opacity-90"
            }`}
          >
            Move cursor to explore
          </div>
        )}

        {/* Interactive glowing hotspot nodes */}
        {hotspots.map((spot) => {
          const isActive = activeSpot === spot.id;
          const isTeal = spot.tone === "teal";
          return (
            <div
              key={spot.id}
              className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
            >
              <button
                type="button"
                aria-label={`${spot.label}: ${spot.note}`}
                aria-expanded={isActive}
                onMouseEnter={() => setActiveSpot(spot.id)}
                onMouseLeave={() => setActiveSpot(null)}
                onFocus={() => setActiveSpot(spot.id)}
                onBlur={() => setActiveSpot(null)}
                onClick={() => setActiveSpot((prev) => (prev === spot.id ? null : spot.id))}
                className={`relative grid size-6 cursor-pointer place-items-center rounded-full border backdrop-blur-md transition duration-200 ${
                  isTeal
                    ? "border-[#4eb89f]/80 bg-[#162420]/75 hover:bg-[#4eb89f]/35"
                    : "border-[#f6bc53]/85 bg-[#2a2113]/75 hover:bg-[#f6bc53]/35"
                } ${isActive ? "scale-125 ring-2 ring-white/60" : "hover:scale-110"}`}
              >
                <span
                  className={`size-2 rounded-full ${
                    isTeal ? "bg-[#4eb89f]" : "bg-[#f6bc53]"
                  }`}
                />
              </button>

              {isActive && (
                <div
                  role="tooltip"
                  className={`pointer-events-none absolute bottom-8 left-1/2 z-30 w-44 -translate-x-1/2 rounded-xl border bg-[#111210]/94 p-2.5 text-left shadow-2xl backdrop-blur-md sm:w-52 ${
                    isTeal ? "border-[#4eb89f]/45" : "border-[#f6bc53]/45"
                  }`}
                >
                  <p
                    className={`font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${
                      isTeal ? "text-[#4eb89f]" : "text-[#f6bc53]"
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

        {/* Bottom caption strip */}
        <figcaption className="pointer-events-none absolute bottom-3 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#f3efe6]/92 sm:bottom-4 sm:left-5 sm:right-5">
          <span>{captionLeft}</span>
          <span className={captionTone === "teal" ? "text-[#4eb89f]" : "text-[#f6bc53]"}>
            {captionRight}
          </span>
        </figcaption>
      </div>
    </figure>
  );
}
