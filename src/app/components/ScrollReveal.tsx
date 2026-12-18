"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/app/lib/useMotionEligibility";

type ScrollRevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
};

export default function ScrollReveal({
  children,
  className,
  delay = 0,
  yOffset = 20,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.95) {
      return;
    }

    let animation: Animation | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            animation = el.animate(
              [
                { opacity: 0.35, transform: `translateY(${yOffset}px)` },
                { opacity: 1, transform: "translateY(0)" },
              ],
              {
                duration: 500,
                delay: delay * 1000,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                fill: "both",
              },
            );
            observer.disconnect();
          }
        }
      },
      { threshold: 0.12 },
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      animation?.cancel();
    };
  }, [prefersReducedMotion, delay, yOffset]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
