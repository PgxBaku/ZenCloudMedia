import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ReelsDashboardDemo from "../components/ReelsDashboardDemo";
import StudioFooter from "../components/StudioFooter";

export const metadata: Metadata = {
  title: "Studio Dashboard Demo",
  alternates: { canonical: "/dashboard" },
  description:
    "Studio dashboard demo showing queue management, schedules, simulated render preview, audit logs, run history, error recovery rules, and an episode file editor.",
};

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <main id="main-content" className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--amber)]">
              Studio dashboard demo
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
              How a sample reel moves{" "}
              <span className="font-editorial italic font-normal text-[var(--teal)]">
                through production.
              </span>
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-[var(--muted)]">
              Preview how episodes move through the studio—queue management,
              recurring schedules, render previews, audit logs, run history,
              error recovery rules, and an episode file editor.
            </p>
          </div>
          <Link
            href="/#simulator"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--amber)]"
          >
            Open 8-step simulator
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10">
          <ReelsDashboardDemo />
        </div>
      </main>
      <StudioFooter />
    </div>
  );
}
