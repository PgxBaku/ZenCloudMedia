import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Cpu,
  Globe2,
  Layers,
  Mail,
  Rocket,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import InteractiveConceptArt from "@/app/components/InteractiveConceptArt";
import PublicPageShell from "@/app/components/PublicPageShell";
import ScrollReveal from "@/app/components/ScrollReveal";
import { contactEmail } from "@/app/lib/constants";

export const metadata: Metadata = {
  title: "About | ZenCloudMedia",
  description:
    "About ZenCloudMedia, an independent short-form news and explainers studio built around original research, Remotion, and AI-assisted production.",
};

const studioPillars = [
  { label: "Format", value: "9:16 Vertical", note: "1080×1920 built for the scroll" },
  { label: "Engine", value: "Deterministic + LLM", note: "Remotion code + AI synthesis" },
  { label: "Review", value: "Human-Led", note: "Owner owns every final cut" },
  { label: "Home", value: "Permanent Archive", note: "Beyond algorithmic feeds" },
];

const coverageAreas = [
  {
    title: "World News",
    body: "Fast-moving conflict, diplomacy, and policy stories distilled into readable context without assuming prior background.",
    Icon: Globe2,
  },
  {
    title: "Oil & Markets",
    body: "Short pulse explainers connecting crude prices, shipping routes, geopolitics, and consumer impact.",
    Icon: TrendingUp,
  },
  {
    title: "Science & Space",
    body: "Visual updates on research breakthroughs, astronomy, climate, and discoveries that shine in motion.",
    Icon: Rocket,
  },
  {
    title: "AI & Tech Systems",
    body: "Practical context on automation, models, software architecture, and the evolving creator workflow.",
    Icon: Cpu,
  },
];

const llmTasks = [
  "Synthesizing public reporting into tight research briefs",
  "Drafting hooks and 45-second narration beats",
  "Generating per-scene visual prompts matched to each line",
];

const deterministicTasks = [
  "Word-level Whisper caption timing synced to the beat",
  "Repeatable 9:16 Remotion brand layout and typography",
  "Loudnorm audio targets, asset gates, and output audits",
];

export default function AboutPage() {
  return (
    <PublicPageShell
      eyebrow="About the studio"
      title="Independent short-form explainers with source-first discipline."
      intro="ZenCloudMedia is the publishing home for short-form video projects that turn fast-moving stories into clearer, more useful context."
    >
      {/* Interactive Studio Concept Art Banner */}
      <InteractiveConceptArt
        src="/images/concept-about-studio.jpg"
        alt="Human silhouette stepping through an architectural threshold toward a luminous future horizon, flanked by tall 9:16 glass monoliths representing world news, markets, and science connected by teal and amber conduits"
        captionLeft="Breaching the Future · Human Curiosity + 9:16 Media Systems"
        captionRight="Deterministic + LLM"
        captionTone="amber"
        hotspots={[
          {
            id: "about-horizon",
            label: "Human-Led Horizon",
            note: "Editorial judgment sets direction before automation runs.",
            xPercent: 50,
            yPercent: 58,
            tone: "amber",
          },
          {
            id: "about-left",
            label: "Research & Ingest",
            note: "Public sources synthesized into structured NewsItem briefs.",
            xPercent: 24,
            yPercent: 46,
            tone: "teal",
          },
          {
            id: "about-right",
            label: "9:16 Render Engine",
            note: "Deterministic Remotion code locks timing, captions, and audits.",
            xPercent: 76,
            yPercent: 46,
            tone: "amber",
          },
        ]}
      />

      {/* Studio Snapshot Bento */}
      <section aria-label="Studio overview" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {studioPillars.map((item, idx) => (
          <ScrollReveal key={item.label} delay={idx * 0.06}>
            <div className="h-full rounded-2xl border border-[#141414]/10 bg-white/70 p-4 dark:border-[#f0ece4]/10 dark:bg-white/5">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#236b5d] dark:text-[#4eb89f]">
                {item.label}
              </p>
              <p className="mt-2 text-lg font-semibold text-[#141414] dark:text-[#f0ece4]">
                {item.value}
              </p>
              <p className="mt-1 text-sm leading-6 text-[#5b534a] dark:text-[#9e968c]">
                {item.note}
              </p>
            </div>
          </ScrollReveal>
        ))}
      </section>

      {/* What ZenCloudMedia Publishes */}
      <section>
        <div className="mb-5">
          <h2 className="text-2xl font-semibold text-[#141414] dark:text-[#f0ece4] sm:text-3xl">
            What ZenCloudMedia publishes
          </h2>
          <p className="mt-2 max-w-3xl text-base leading-7 text-[#5b534a] dark:text-[#b8b0a6]">
            The goal is not to chase every headline. The goal is to make selected
            stories easier to understand through a tight script, readable motion
            design, and a clear explanation of why the story matters.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {coverageAreas.map(({ title, body, Icon }, idx) => (
            <ScrollReveal key={title} delay={idx * 0.07}>
              <article className="h-full rounded-2xl border border-[#141414]/10 bg-[#fffaf1] p-5 shadow-sm dark:border-[#f0ece4]/10 dark:bg-white/5">
                <span className="grid size-10 place-items-center rounded-xl bg-[#e3f0ea] text-[#236b5d] dark:bg-[#162420] dark:text-[#4eb89f]">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-xl font-semibold text-[#141414] dark:text-[#f0ece4]">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#5b534a] dark:text-[#b8b0a6]">
                  {body}
                </p>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Deterministic + LLM Split */}
      <section className="rounded-3xl border border-[#141414]/10 bg-white/60 p-6 dark:border-[#f0ece4]/10 dark:bg-white/5 sm:p-7">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#236b5d] dark:text-[#4eb89f]">
              <Layers className="size-4" aria-hidden="true" />
              Production philosophy
            </p>
            <h2 className="mt-1 text-2xl font-semibold text-[#141414] dark:text-[#f0ece4]">
              Deterministic + LLM = Best of Both Worlds.
            </h2>
          </div>
          <Link
            href="/#pipeline"
            className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-semibold text-[#236b5d] transition hover:opacity-80 dark:text-[#4eb89f]"
          >
            View 3D pipeline
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#236b5d]/20 bg-[#e3f0ea]/50 p-5 dark:border-[#4eb89f]/25 dark:bg-[#162420]/70">
            <h3 className="flex items-center gap-2 text-base font-semibold text-[#1c4b42] dark:text-[#4eb89f]">
              <Bot className="size-4" aria-hidden="true" />
              Where LLMs accelerate
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-[#35443f] dark:text-[#d0dcd8]">
              {llmTasks.map((task) => (
                <li key={task} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-1 size-4 shrink-0 text-[#236b5d] dark:text-[#4eb89f]" aria-hidden="true" />
                  <span>{task}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#c4943e]/30 bg-[#fbf0d9]/60 p-5 dark:border-[#f6bc53]/25 dark:bg-[#2a2113]/70">
            <h3 className="flex items-center gap-2 text-base font-semibold text-[#7b510d] dark:text-[#f6bc53]">
              <ShieldCheck className="size-4" aria-hidden="true" />
              What deterministic code locks in
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-[#4d3f28] dark:text-[#e3dacb]">
              {deterministicTasks.map((task) => (
                <li key={task} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-1 size-4 shrink-0 text-[#b67a16] dark:text-[#f6bc53]" aria-hidden="true" />
                  <span>{task}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Why this site exists + Navigation CTAs */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-[#141414] dark:text-[#f0ece4]">
          Why this site exists
        </h2>
        <p className="max-w-3xl">
          Social platforms are great for distribution, but they are not enough as
          a permanent home. ZenCloudMedia keeps the archive, editorial standards,
          contact information, and publishing context in one place so viewers can
          understand the craft behind every reel instead of only catching a clip
          in a feed.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/reels"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#141414] px-5 py-2.5 text-sm font-semibold text-[#f3efe6] transition hover:bg-[#2f3f3a] dark:bg-[#f0ece4] dark:text-[#141414] dark:hover:bg-[#d9d5cc]"
          >
            Browse reels archive
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/editorial-policy"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#141414]/15 px-5 py-2.5 text-sm font-semibold transition hover:bg-[#141414]/5 dark:border-[#f0ece4]/20 dark:hover:bg-white/5"
          >
            Read editorial policy
          </Link>
        </div>
      </section>

      {/* Contact card */}
      <section className="flex flex-col gap-4 rounded-2xl border border-[#141414]/10 bg-[#fffaf1] p-6 dark:border-[#f0ece4]/10 dark:bg-white/5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#141414] dark:text-[#f0ece4]">
            Questions, corrections, or collaborations
          </h2>
          <p className="mt-1 text-sm leading-6 text-[#5b534a] dark:text-[#b8b0a6]">
            Reach out directly for notes on published reels, sourcing, or rights.
          </p>
        </div>
        <a
          href={`mailto:${contactEmail}`}
          className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full border border-[#236b5d]/25 bg-[#e3f0ea] px-5 py-2.5 text-sm font-semibold text-[#1c4b42] transition hover:opacity-90 dark:border-[#4eb89f]/30 dark:bg-[#162420] dark:text-[#4eb89f]"
        >
          <Mail className="size-4" aria-hidden="true" />
          {contactEmail}
        </a>
      </section>
    </PublicPageShell>
  );
}
