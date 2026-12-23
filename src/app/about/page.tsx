import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Cpu,
  Layers,
  ShieldCheck,
  UserCheck,
  Workflow,
} from "lucide-react";
import { FaFacebookF, FaTiktok, FaYoutube } from "react-icons/fa6";
import EditorialProofStrip from "../components/EditorialProofStrip";
import InteractiveArtwork from "../components/InteractiveArtwork";
import StudioFooter from "../components/StudioFooter";

export const metadata: Metadata = {
  title: "About",
  alternates: { canonical: "/about" },
  description:
    "About ZenCloudMedia: independent short-form news reels combining editorial accountability, LLM synthesis, and deterministic Remotion video engineering.",
};

const STUDIO_METRICS = [
  { label: "Format Target", value: "9:16", note: "Typical vertical mobile canvas" },
  { label: "Workflow", value: "08", note: "Stages from intake to review" },
  { label: "Channels", value: "03", note: "Shorts · TikTok · Reels" },
  { label: "Final Cut", value: "Human", note: "Editor-reviewed before publish" },
];

const PILLARS = [
  {
    title: "LLM Synthesis",
    accent: "text-[var(--teal)]",
    iconBg: "bg-[var(--teal)]/12 text-[var(--teal)]",
    Icon: Bot,
    summary: "Speeds up drafting and creative ideation where language flexibility matters most.",
    points: [
      "Distills public reporting into tight 45-second briefs",
      "Explores hook angles and structured beat sheets",
      "Drafts scene-matched visual direction prompts",
      "Flags duplicate storylines across daily feeds",
    ],
  },
  {
    title: "Deterministic Code",
    accent: "text-[var(--amber)]",
    iconBg: "bg-[var(--amber)]/12 text-[var(--amber)]",
    Icon: Cpu,
    summary: "Enforces repeatable layout and audio checks so output stays consistent across runs.",
    points: [
      "Word-level caption timing and placement checks",
      "Repeatable 1080×1920 vertical frame layouts",
      "Normalized -16 LUFS narration loudness",
      "Automated pre-render and post-render gates",
    ],
  },
  {
    title: "Human Accountability",
    accent: "text-[var(--ink)]",
    iconBg: "bg-[var(--surface-alt)] text-[var(--ink)]",
    Icon: UserCheck,
    summary: "Keeps editorial taste, source verification, and publishing judgment firmly human.",
    points: [
      "Verifies source trails and neutral framing",
      "Edits scripts, captions, and visual prompts",
      "Reviews flagged runs and error recovery rules",
      "Owns the final publish decision on every reel",
    ],
  },
];

const METHOD_STEPS = [
  {
    num: "01",
    title: "Source & Frame",
    detail:
      "Public reporting and market releases are collected, deduplicated, and shaped into a sourced episode brief.",
  },
  {
    num: "02",
    title: "Voice & Timing",
    detail:
      "Narration is synthesized, loudness-normalized, and aligned with word-level caption timestamps.",
  },
  {
    num: "03",
    title: "9:16 Assembly",
    detail:
      "Hero frames, B-roll, motion typography, and music lock into a consistent tall-format composition.",
  },
  {
    num: "04",
    title: "Audit & Ship",
    detail:
      "Automated checks review contrast, margins, and audio before publication on the selected channels.",
  },
];

const CHANNELS = [
  {
    name: "YouTube Shorts",
    handle: "@ZenCloud1Media",
    href: "https://www.youtube.com/@ZenCloud1Media/shorts",
    Icon: FaYoutube,
    tone: "hover:border-[#ff0033]/60",
  },
  {
    name: "TikTok",
    handle: "@baku_retsu",
    href: "https://www.tiktok.com/@baku_retsu",
    Icon: FaTiktok,
    tone: "hover:border-[var(--ink)]/50",
  },
  {
    name: "Facebook Reels",
    handle: "ZenCloudMedia",
    href: "https://www.facebook.com/61573241866709",
    Icon: FaFacebookF,
    tone: "hover:border-[#1877f2]/60",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <main id="main-content" className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8">
        {/* Hero */}
        <section className="max-w-4xl">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--amber)]">
            About the studio
          </p>
          <h1 className="mt-3 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
            Deterministic + LLM ={" "}
            <span className="font-editorial italic font-normal text-[var(--teal)]">
              Best of Both Worlds.
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">
            AI helps draft. Software assembles the video. Editors check the
            story. ZenCloudMedia combines fast synthesis with repeatable
            vertical video production and human editorial judgment.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--accent-bg)] px-6 text-sm font-semibold text-[var(--accent-ink)]"
            >
              Browse featured videos
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-6 text-sm font-semibold text-[var(--ink)] hover:border-[var(--amber)]"
            >
              Try the dashboard demo
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Studio KPI Strip */}
        <section className="mt-12 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {STUDIO_METRICS.map((m) => (
            <div
              key={m.label}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                {m.label}
              </p>
              <p className="mt-2 font-mono text-3xl font-bold text-[var(--ink)]">
                {m.value}
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">{m.note}</p>
            </div>
          ))}
        </section>

        {/* Interactive Concept Artwork */}
        <div className="mt-10">
          <InteractiveArtwork
            src="/images/concept-about-studio.jpg"
            alt="Human silhouette stepping into the future beside tall 9:16 monolith screens"
            captionLeft="Breaching the Future · Human Curiosity + 9:16 Systems"
            captionRight="Human-Led · 9:16 Systems"
            spots={[
              { id: "a-h", label: "Editorial judgment", note: "Editors choose the angle and approve the final cut.", xPercent: 50, yPercent: 58, tone: "amber" },
              { id: "a-l", label: "Research & Ingest", note: "Public sources become structured episode briefs.", xPercent: 24, yPercent: 46, tone: "teal" },
              { id: "a-r", label: "Deterministic Render", note: "Exact timing and audited MP4 output.", xPercent: 76, yPercent: 46, tone: "amber" },
            ]}
          />
        </div>

        {/* Three-Pillar Architecture */}
        <section className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--teal)]">
                Operating Philosophy
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Why three layers outperform a single prompt
              </h2>
            </div>
            <Link
              href="/editorial"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[var(--amber)] hover:underline"
            >
              Read editorial policy
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-7 grid gap-5 lg:grid-cols-3">
            {PILLARS.map(({ title, accent, iconBg, Icon, summary, points }) => (
              <article
                key={title}
                className="flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6"
              >
                <span className={`grid size-11 place-items-center rounded-2xl ${iconBg}`}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className={`mt-4 text-xl font-bold ${accent}`}>{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  {summary}
                </p>
                <ul className="mt-5 space-y-2.5 border-t border-[var(--border)] pt-4 text-sm text-[var(--muted)]">
                  {points.map((pt) => (
                    <li key={pt} className="flex gap-2">
                      <CheckCircle2
                        className={`mt-0.5 size-4 shrink-0 ${accent}`}
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* Proof Strip */}
        <div className="mt-14 overflow-hidden rounded-3xl border border-[var(--border)]">
          <EditorialProofStrip />
        </div>

        {/* 4-Stage Studio Method */}
        <section className="mt-16 rounded-3xl border border-[var(--border)] bg-[#0e100e] p-7 text-[#f3efe6] sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#f6bc53]">
                <Workflow className="size-3.5" aria-hidden="true" />
                Production Method
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight">
                From headline to audited vertical reel
              </h2>
            </div>
            <Link
              href="/#simulator"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 font-mono text-xs font-semibold text-[#f3efe6] hover:border-[#f6bc53]"
            >
              Open 8-step simulator
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {METHOD_STEPS.map((s) => (
              <div
                key={s.num}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"
              >
                <p className="font-mono text-xs font-bold text-[#4eb89f]">
                  {s.num} / 04
                </p>
                <h3 className="mt-2 text-lg font-bold text-[#f3efe6]">
                  {s.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#b8b1a5]">
                  {s.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Where We Publish + Contact */}
        <section className="mt-16 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7">
            <p className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--teal)]">
              <Layers className="size-3.5" aria-hidden="true" />
              Where we publish
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight">
              Follow the daily feeds
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {CHANNELS.map(({ name, handle, href, Icon, tone }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg)]/60 p-4 transition-colors ${tone}`}
                >
                  <div className="flex items-center justify-between">
                    <Icon className="size-4 text-[var(--ink)]" aria-hidden="true" />
                    <ArrowUpRight className="size-3.5 text-[var(--muted)]" aria-hidden="true" />
                  </div>
                  <div className="mt-4">
                    <p className="text-sm font-bold text-[var(--ink)]">{name}</p>
                    <p className="font-mono text-[11px] text-[var(--muted)]">{handle}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--amber)]">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                Direct contact
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight">
                Questions, tips, or feedback?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                Reach the studio directly for corrections, source suggestions,
                or collaborations.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="mailto:zen1cloud1@gmail.com"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--accent-bg)] px-5 text-sm font-semibold text-[var(--accent-ink)]"
              >
                zen1cloud1@gmail.com
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </main>
      <StudioFooter />
    </div>
  );
}
