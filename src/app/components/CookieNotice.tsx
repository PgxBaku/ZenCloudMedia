"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";

const CONSENT_KEY = "zcm-consent-v2";
const CONSENT_EVENT = "zcm-consent-change";

export type ConsentChoice = "accepted" | "essential" | null;

export function readConsent(): ConsentChoice {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === "accepted" || v === "essential" ? v : null;
  } catch {
    return null;
  }
}

export function openConsentBanner(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: "open" }));
}

export default function CookieNotice() {
  const pathname = usePathname();
  const [choice, setChoice] = useState<ConsentChoice>(null);
  const [ready, setReady] = useState(false);
  const [forceOpen, setForceOpen] = useState(false);

  const isStandaloneApp =
    pathname.startsWith("/pgx/resume") ||
    pathname.startsWith("/resume") ||
    pathname.startsWith("/divination") ||
    pathname.startsWith("/admin");

  useEffect(() => {
    setChoice(readConsent());
    setReady(true);

    const onEvent = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail === "open") {
        setForceOpen(true);
      } else {
        setChoice(readConsent());
      }
    };
    window.addEventListener(CONSENT_EVENT, onEvent);
    return () => window.removeEventListener(CONSENT_EVENT, onEvent);
  }, []);

  const choose = (next: "accepted" | "essential") => {
    try {
      window.localStorage.setItem(CONSENT_KEY, next);
    } catch {
      // keep choice in memory if storage is unavailable
    }
    setChoice(next);
    setForceOpen(false);
    window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: next }));
  };

  const publisherId =
    process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID ?? "ca-pub-3651454000211352";

  const showBanner = ready && !isStandaloneApp && (choice === null || forceOpen);

  return (
    <>
      {/* Only load GA4 & Google AdSense after explicit opt-in */}
      {ready && choice === "accepted" && (
        <>
          <Script
            src="https://www.googletagmanager.com/gtag/js?id=G-ST9XEYEMVS"
            strategy="afterInteractive"
          />
          <Script src="/ga4-init.js" strategy="afterInteractive" />
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisherId}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        </>
      )}

      {showBanner && (
        <aside
          role="region"
          aria-label="Privacy and cookie notice"
          className="fixed bottom-4 left-4 right-4 z-40 max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 p-4 shadow-2xl shadow-black/25 backdrop-blur-xl sm:left-auto sm:right-5 sm:max-w-md"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-[var(--teal)]/15 text-[var(--teal)]">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[var(--ink)]">
                Privacy &amp; cookies
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                We use browser storage for your theme. With your permission, we
                also load Google Analytics and Google AdSense to measure traffic
                and display ads.{" "}
                <Link
                  href="/privacy"
                  className="font-medium text-[var(--teal)] underline underline-offset-2 hover:text-[var(--amber)]"
                >
                  Privacy policy
                </Link>
              </p>
              <div className="mt-3 flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => choose("essential")}
                  className="min-h-[34px] cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface-alt)] px-3.5 font-mono text-[11px] font-semibold text-[var(--ink)] transition-colors hover:border-[var(--muted)]"
                >
                  Essential only
                </button>
                <button
                  type="button"
                  onClick={() => choose("accepted")}
                  className="min-h-[34px] cursor-pointer rounded-full bg-[var(--accent-bg)] px-4 font-mono text-[11px] font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90"
                >
                  Accept all
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
