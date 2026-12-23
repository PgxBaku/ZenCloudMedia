"use client";

import { useEffect, useState } from "react";
import { readConsent } from "./CookieNotice";

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

type AdUnitProps = {
  /** AdSense ad unit slot ID from your Google AdSense dashboard */
  slot: string;
  format?: "auto" | "fluid" | "rectangle" | "horizontal" | "vertical";
  responsive?: boolean;
  className?: string;
};

/**
 * Reusable consent-gated Google AdSense unit.
 * Renders only after explicit "Accept all" consent and when a real slot ID is provided.
 */
export default function AdUnit({
  slot,
  format = "auto",
  responsive = true,
  className = "",
}: AdUnitProps) {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const sync = () => setAllowed(readConsent() === "accepted");
    sync();
    window.addEventListener("zcm-consent-change", sync);
    return () => window.removeEventListener("zcm-consent-change", sync);
  }, []);

  useEffect(() => {
    if (!allowed || !slot) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // ignore duplicate or blocked ad push errors
    }
  }, [allowed, slot]);

  if (!allowed || !slot) return null;

  const client =
    process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID ?? "ca-pub-3651454000211352";

  return (
    <div
      className={`my-6 flex min-h-[100px] w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]/50 p-2 ${className}`}
    >
      <span className="mb-1 self-end pr-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[var(--muted)]">
        Advertisement
      </span>
      <ins
        className="adsbygoogle block w-full"
        style={{ display: "block" }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive={responsive ? "true" : "false"}
      />
    </div>
  );
}
