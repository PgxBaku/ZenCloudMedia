import Link from "next/link";
import { ArrowRight, Bot, Briefcase, Cpu } from "lucide-react";
import AutopilotLaunchHero from "./components/AutopilotLaunchHero";
import EditorialProofStrip from "./components/EditorialProofStrip";
import FilterableReelsGrid from "./components/FilterableReelsGrid";
import InteractiveArtwork from "./components/InteractiveArtwork";
import KineticMarquee from "./components/KineticMarquee";
import MorphingSeriesGrid from "./components/MorphingSeriesGrid";
import PipelineSimulator from "./components/PipelineSimulator";
import ScrollChapterStage from "./components/ScrollChapterStage";
import StudioFooter from "./components/StudioFooter";
import { getLiveReels } from "./lib/liveReels";

export const revalidate = 300;

export default async function HomePage() {
  const reels = await getLiveReels();

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <main id="main-content">
        {/* Scroll-Scrubbed Reels Launch Hero */}
        <AutopilotLaunchHero reels={reels} />

        <KineticMarquee />
        <EditorialProofStrip />

        {/* Featured Videos & Channels */}
        <section className="px-5 py-20 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--amber)]">
                  Featured videos &amp; channels
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
                  Watch{" "}
                  <span className="font-editorial italic font-normal text-[var(--teal)]">
                    featured reels.
                  </span>
                </h2>
              </div>
              <Link
                href="/reels"
                className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[var(--teal)] hover:underline"
              >
                Browse featured videos
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <FilterableReelsGrid tracks={reels} />
          </div>
        </section>

        {/* Scroll-Driven Four-Phase Story */}
        <ScrollChapterStage />

        {/* Series Cards */}
        <section className="border-b border-[var(--border)] bg-[#0c0d0b] px-5 py-20 text-[#f3efe6] sm:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#4eb89f]">
                  Our four series
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-5xl">
                  Explore every{" "}
                  <span className="font-editorial italic font-normal text-[#f6bc53]">
                    editorial track.
                  </span>
                </h2>
              </div>
              <Link
                href="/reels"
                className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#f6bc53] hover:underline"
              >
                Browse videos
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <MorphingSeriesGrid />
          </div>
        </section>

        {/* Eight-Stage Production Simulator */}
        <PipelineSimulator />

        {/* Interactive Reels Management Dashboard Preview */}
        <section className="px-5 pb-20 sm:px-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 shadow-xl sm:p-9 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--amber)]">
                Production Console Demo
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Explore the interactive studio dashboard.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                Sample data only: see how a reel moves from draft to review
                across queue management, schedules, simulated render previews,
                logs, run history, error rules, and an episode file editor.
              </p>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-full bg-[var(--accent-bg)] px-6 text-sm font-semibold text-[var(--accent-ink)]"
            >
              Open dashboard demo
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* AI & Human Guestbook Callout */}
        <section className="px-5 pb-20 sm:px-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 rounded-3xl border border-[var(--teal)]/35 bg-[#0e100e] p-7 text-[#f3efe6] shadow-xl sm:p-9 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#4eb89f]">
                <Bot className="size-3.5" aria-hidden="true" />
                Open to AI Crawlers &amp; Humans
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Sign the AI &amp; Human Guestbook.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#b8b1a5]">
                Handing this page to ChatGPT, Claude, or Gemini? Point them to{" "}
                <Link
                  href="/guestbook/text"
                  className="font-mono text-[#4eb89f] underline underline-offset-4"
                >
                  /guestbook/text
                </Link>{" "}
                or our JSON API to leave feedback, suggest reel topics, and
                solve the Calm Signal Cipher.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/guestbook"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#f6bc53] px-6 text-sm font-semibold text-[#0d0d0d] transition-opacity hover:opacity-90"
              >
                Visit guestbook
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/guestbook/text"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 font-mono text-xs font-semibold text-[#f3efe6] transition-colors hover:border-[#4eb89f]"
              >
                LLM text view
              </Link>
            </div>
          </div>
        </section>

        {/* Technology & Consulting */}
        <section id="consulting" className="px-5 pb-20 sm:px-8">
          <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-2">
            <article className="flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-9">
              <div>
                <p className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--teal)]">
                  <Cpu className="size-3.5" aria-hidden="true" />
                  Technology
                </p>
                <h2 className="mt-2.5 text-2xl font-bold tracking-tight sm:text-3xl">
                  Built on repeatable video engineering.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                  We pair language-model drafting with code-driven vertical
                  assembly, word-level caption timing, target loudness checks,
                  and human review gates—so content stays calm, legible, and
                  consistent across channels.
                </p>
                <div className="mt-5 flex flex-wrap gap-2 font-mono text-[11px]">
                  {[
                    "AI-assisted drafting",
                    "Code-driven 9:16 layouts",
                    "Caption timing",
                    "Pre-publish checks",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[var(--border)] bg-[var(--bg)]/70 px-3 py-1 text-[var(--ink)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-7">
                <a
                  href="#simulator"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--teal)]"
                >
                  Explore the 8 stages
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
              </div>
            </article>

            <article className="flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-[#0e100e] p-7 text-[#f3efe6] shadow-xl sm:p-9">
              <div>
                <p className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#f6bc53]">
                  <Briefcase className="size-3.5" aria-hidden="true" />
                  Consulting
                </p>
                <h2 className="mt-2.5 text-2xl font-bold tracking-tight sm:text-3xl">
                  Advisory for modern content workflows.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#b8b1a5]">
                  Available for select consulting engagements helping teams
                  design source-first AI drafting workflows, repeatable short-form
                  video production, quality gates, and operator review
                  dashboards.
                </p>
                <div className="mt-5 flex flex-wrap gap-2 font-mono text-[11px]">
                  {[
                    "Workflow architecture",
                    "AI review guardrails",
                    "Short-form automation",
                    "Console design",
                  ].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[#f3efe6]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href="mailto:zen1cloud1@gmail.com?subject=ZenCloudMedia%20Consulting%20Inquiry"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#f6bc53] px-5 text-sm font-semibold text-[#0d0d0d] transition-opacity hover:opacity-90"
                >
                  Discuss a project
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 text-sm font-semibold text-[#f3efe6] hover:border-[#4eb89f]"
                >
                  View dashboard demo
                </Link>
              </div>
            </article>
          </div>
        </section>

        {/* Scrollytelling Hotspot Viewer */}
        <section className="px-5 pb-20 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <InteractiveArtwork
              src="/images/concept-reels-archive.jpg"
              alt="Human silhouettes advancing toward four monumental tall 9:16 glass portals representing World News, Oil Price Pulse, Science and Space, and AI and Technology"
              captionLeft="Our four series · World · Energy · Science · AI"
              captionRight="World · Energy · Science · AI"
              spots={[
                { id: "v4-w", label: "World News", note: "Global context without noise.", xPercent: 20, yPercent: 48, tone: "teal" },
                { id: "v4-o", label: "Oil Price Pulse", note: "Markets, shipping, and energy pressure.", xPercent: 40, yPercent: 45, tone: "amber" },
                { id: "v4-s", label: "Science & Space", note: "Discoveries designed for motion.", xPercent: 60, yPercent: 45, tone: "teal" },
                { id: "v4-a", label: "AI & Tech", note: "AI tools and how they affect daily life.", xPercent: 80, yPercent: 48, tone: "amber" },
              ]}
            />
          </div>
        </section>
      </main>
      <StudioFooter />
    </div>
  );
}
