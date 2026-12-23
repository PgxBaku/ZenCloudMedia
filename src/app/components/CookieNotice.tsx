"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";

const NOTICE_KEY = "zcm-privacy-notice";

export default function CookieNotice() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  const isStandaloneApp =
    pathname.startsWith("/pgx/resume") ||
    pathname.startsWith("/resume") ||
    pathname.startsWith("/divination") ||
    pathname.startsWith("/admin");

  useEffect(() => {
    try {
      if (window.localStorage.getItem(NOTICE_KEY) !== "dismissed") {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const dismiss = () => {
    try {
      window.localStorage.setItem(NOTICE_KEY, "dismissed");
    } catch {
      // ignore storage errors in restricted browsing contexts
    }
    setVisible(false);
  };

  if (!visible || isStandaloneApp) return null;

  return (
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
            This site uses browser storage for your theme and uses analytics and
            advertising services (such as Google Analytics and AdSense).{" "}
            <Link
              href="/privacy"
              className="font-medium text-[var(--teal)] underline underline-offset-2 hover:text-[var(--amber)]"
            >
              Privacy policy
            </Link>
          </p>
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={dismiss}
              className="min-h-[34px] cursor-pointer rounded-full bg-[var(--accent-bg)] px-4 font-mono text-[11px] font-semibold text-[var(--accent-ink)] transition-opacity hover:opacity-90"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
