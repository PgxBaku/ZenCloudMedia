"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const ELIGIBILITY_QUERY =
  "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

export default function SmoothScrollProvider({
  children,
}: {
  children: ReactNode;
}) {
  useEffect(() => {
    const mm = window.matchMedia(ELIGIBILITY_QUERY);

    let lenis: Lenis | null = null;
    let unsubscribeScroll: (() => void) | null = null;

    const onTick = (time: number) => {
      lenis?.raf(time * 1000);
    };

    const onRefresh = () => {
      lenis?.resize();
    };

    const teardown = () => {
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      gsap.ticker.remove(onTick);
      if (unsubscribeScroll) {
        unsubscribeScroll();
        unsubscribeScroll = null;
      }
      if (lenis) {
        lenis.destroy();
        lenis = null;
      }
    };

    const setup = () => {
      if (lenis || !mm.matches) return;

      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        autoResize: true,
      });

      const maybeUnsub = lenis.on("scroll", ScrollTrigger.update);
      unsubscribeScroll =
        typeof maybeUnsub === "function"
          ? maybeUnsub
          : () => lenis?.off("scroll", ScrollTrigger.update);

      ScrollTrigger.addEventListener("refresh", onRefresh);
      gsap.ticker.add(onTick);
      ScrollTrigger.refresh();
    };

    const handleChange = () => {
      if (mm.matches) {
        setup();
      } else {
        teardown();
      }
    };

    if (mm.matches) {
      setup();
    }

    mm.addEventListener("change", handleChange);

    return () => {
      mm.removeEventListener("change", handleChange);
      teardown();
    };
  }, []);

  return <>{children}</>;
}
