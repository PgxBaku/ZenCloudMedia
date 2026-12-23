import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Check,
  Compass,
  FileSearch,
  RefreshCcw,
  UserCheck,
  X,
} from "lucide-react";
import EditorialGateChecklist from "../components/EditorialGateChecklist";
import InteractiveArtwork from "../components/InteractiveArtwork";
import StudioFooter from "../components/StudioFooter";

export const metadata: Metadata = {
  title: "Editorial Policy",
  alternates: { canonical: "/editorial" },
  description:
    "How ZenCloudMedia selects topics, verifies sources, integrates AI responsibly, enforces pre-publish gates, and handles corrections.",
};

const COMMITMENTS = [
  { label: "Sourcing", value: "Primary", note: "Traceable public reporting & filings" },
  { label: "Review Gate", value: "Human", note: "Owner approves every final cut" },
  { label: "Corrections", value: "Open", note: "Updated or pulled promptly on error" },
];

const STANDARDS = [
  {
    num: "01",
    title: "Topic Selection",
    body: "We prioritize stories where crisp visual context helps busy viewers understand real-world shifts quickly.",
    doText: "Focus on consequential news, markets, science, and tech signal.",
    dontText: "Chase outrage bait, rumors, or manufactured controversy.",
    Icon: Compass,
  },
  {
    num: "02",
    title: "Sourcing & Verification",
    body: "Claims are grounded in primary documents, official announcements, and reputable public reporting before scripting.",
    doText: "Cross-check key numbers and preserve attribution language.",
    dontText: "Present unverified social media posts as confirmed fact.",
    Icon: FileSearch,
  },
  {
    num: "03",
    title: "AI-Assisted Production",
    body: "Automation accelerates drafting, caption timing, and visual direction—never truth-checking or editorial judgment.",
    doText: "Use LLMs for tight summaries, pacing, and prompt drafts.",
    dontText: "Publish raw unreviewed AI output without verification.",
    Icon: Bot,
  },
  {
    num: "04",
    title: "Human Accountability",
    body: "Tone, balance, framing, and publish clearance remain the responsibility of the human studio operator.",
    doText: "Review final audio, captions, and visual accuracy side by side.",
    dontText: "Hide behind automation when a reel needs a correction.",
    Icon: UserCheck,
  },
];

const CORRECTION_STEPS = [
  {
    num: "01",
    title: "Flag & Triage",
    detail:
      "Send a link, timestamp, and source reference to our editorial inbox. Flagged reels are reviewed as a priority.",
  },
  {
    num: "02",
    title: "Verify & Correct",
    detail:
      "If a material error is confirmed, we clarify, re-render with updated narration and captions, or take the reel down.",
  },
  {
    num: "03",
    title: "Capture & Prevent",
    detail:
      "We use confirmed errors to improve our checks and prevent repeats.",
  },
];

export default function EditorialPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <main id="main-content" className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8">
        {/* Hero */}
        <section className="max-w-4xl">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--teal)]">
            Editorial Standards &amp; Transparency
          </p>
          <h1 className="mt-3 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
            Source-first{" "}
            <span className="font-editorial italic font-normal text-[var(--amber)]">
              accountability.
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">
            How we verify sources, use AI responsibly, and correct mistakes.
          </p>
        </section>

        {/* Commitment Strip */}
        <section className="mt-10 grid gap-3 sm:grid-cols-3">
          {COMMITMENTS.map((c) => (
            <div
              key={c.label}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                {c.label}
              </p>
              <p className="mt-1.5 font-mono text-2xl font-bold text-[var(--ink)]">
                {c.value}
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">{c.note}</p>
            </div>
          ))}
        </section>

        {/* Interactive Concept Artwork */}
        <div className="mt-10">
          <InteractiveArtwork
            src="/images/concept-editorial-desk.jpg"
            alt="Human figure holding an amber optical compass across a glass bridge with teal verification threads"
            captionLeft="Guiding the Future · Source-First Verification"
            captionRight="Human-Led Accountability"
            spots={[
              { id: "e-l", label: "Source Trails", note: "Primary reporting anchors every beat.", xPercent: 26, yPercent: 60, tone: "teal" },
              { id: "e-c", label: "Human Review", note: "Owner approves every final cut.", xPercent: 48, yPercent: 52, tone: "amber" },
              { id: "e-r", label: "Open Corrections", note: "Errors are clarified or replaced quickly.", xPercent: 74, yPercent: 44, tone: "teal" },
            ]}
          />
        </div>

        {/* 4 Core Standards with Do / Never Do */}
        <section className="mt-16">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--amber)]">
            The Four Standards
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            How we choose, verify, and ship
          </h2>

          <div className="mt-7 grid gap-5 md:grid-cols-2">
            {STANDARDS.map(({ num, title, body, doText, dontText, Icon }) => (
              <article
                key={num}
                className="flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="grid size-11 place-items-center rounded-2xl bg-[var(--teal)]/15 text-[var(--teal)]">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-[var(--muted)]">
                      {num} / 04
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    {body}
                  </p>
                </div>

                <div className="mt-5 space-y-2 border-t border-[var(--border)] pt-4 text-xs">
                  <p className="flex items-start gap-2 text-[var(--ink)]">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-[var(--teal)]" aria-hidden="true" />
                    <span>
                      <strong className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--teal)]">
                        We do:
                      </strong>{" "}
                      {doText}
                    </span>
                  </p>
                  <p className="flex items-start gap-2 text-[var(--muted)]">
                    <X className="mt-0.5 size-3.5 shrink-0 text-[var(--amber)]" aria-hidden="true" />
                    <span>
                      <strong className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--amber)]">
                        Never:
                      </strong>{" "}
                      {dontText}
                    </span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Interactive Pre-Publish Gate */}
        <section id="checklist" className="mt-16 scroll-mt-24">
          <EditorialGateChecklist />
        </section>

        {/* Corrections & Transparency Loop */}
        <section className="mt-16 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--teal)]">
                <RefreshCcw className="size-3.5" aria-hidden="true" />
                Corrections Policy
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight">
                When we miss something, we fix it openly
              </h2>
            </div>
            <a
              href="mailto:zen1cloud1@gmail.com?subject=ZenCloudMedia%20Correction%20Request"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--accent-bg)] px-6 text-sm font-semibold text-[var(--accent-ink)]"
            >
              Report a correction
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {CORRECTION_STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-[var(--border)] bg-[var(--bg)]/60 p-5"
              >
                <p className="font-mono text-xs font-bold text-[var(--amber)]">
                  Step {step.num}
                </p>
                <h3 className="mt-2 text-lg font-bold text-[var(--ink)]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap gap-3 border-t border-[var(--border)] pt-6">
            <Link
              href="/about"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 text-sm font-semibold text-[var(--ink)] hover:border-[var(--amber)]"
            >
              About the studio
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 text-sm font-semibold text-[var(--ink)] hover:border-[var(--teal)]"
            >
              Explore the dashboard demo
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <StudioFooter />
    </div>
  );
}
