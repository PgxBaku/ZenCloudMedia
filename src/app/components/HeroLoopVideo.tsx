"use client";

import { useEffect, useRef } from "react";
import {
  useMotionAllowed,
  usePrefersReducedMotion,
} from "@/app/lib/useMotionEligibility";

export default function HeroLoopVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const motionAllowed = useMotionAllowed();
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (motionAllowed) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [motionAllowed]);

  return (
    <video
      ref={videoRef}
      muted
      loop
      playsInline
      poster="/reels/world-conflict-smoke.jpg"
      aria-hidden="true"
      className={`absolute inset-0 size-full object-cover opacity-40 motion-reduce:hidden ${
        prefersReducedMotion ? "hidden" : ""
      }`}
    >
      <source src="/reels/hero-loop.mp4" type="video/mp4" />
    </video>
  );
}
