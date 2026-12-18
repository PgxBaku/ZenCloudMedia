"use client";

import { useSyncExternalStore } from "react";

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onStoreChange);
      return () => mql.removeEventListener("change", onStoreChange);
    },
    () => (typeof window !== "undefined" ? window.matchMedia(query).matches : false),
    () => false,
  );
}

export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

export function useMotionAllowed(): boolean {
  return useMediaQuery("(prefers-reduced-motion: no-preference)");
}

export function useIsDesktopMotionEligible(): boolean {
  return useMediaQuery(
    "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
  );
}

export function useIsPipeline3DEligible(): boolean {
  return useMediaQuery(
    "(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)",
  );
}
