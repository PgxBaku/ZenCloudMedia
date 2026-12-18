import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Compass,
  FileSearch,
  Mail,
  UserCheck,
} from "lucide-react";
import InteractiveConceptArt from "@/app/components/InteractiveConceptArt";
import PublicPageShell from "@/app/components/PublicPageShell";
import ScrollReveal from "@/app/components/ScrollReveal";
import { contactEmail } from "@/app/lib/constants";

export const metadata: Metadata = {
  title: "Editorial Policy | ZenCloudMedia",
  description:
    "ZenCloudMedia editorial standards for sourcing, AI assistance, corrections, and short-form explainer production.",
};

const standards = [
  {
    number: "01",
    title: "Topic selection",
    body: "ZenCloudMedia prioritizes stories where a short explainer adds practical context: fast-moving news, science developments, technology shifts, market pressure, and visual topics suited to motion design. Relevance and clarity come before outrage or clickbait.",
    Icon: Compass,
  },
  {
    number: "02",
    title: "Sourcing and verification",
    body: "Scripts are built from public reporting, official releases, data sources, and primary documents when available. Claims should trace back to a source—never speculation dressed up as fact. Developing stories state uncertainty plainly.",
    Icon: FileSearch,
  },
  {
    number: "03",
    title: "AI-assisted production",
    body: "AI tools assist with research organization, script drafts, word-timed captions, visual prompts, and pipeline automation. They accelerate production but never replace editorial verification or final judgment.",
    Icon: Bot,
  },
  {
    number: "04",
    title: "Human editorial review",
    body: "Topic framing, factual accuracy checks, tone, visual appropriateness, and final publication decisions remain human-led by the site owner.",
    Icon: UserCheck,
  },
];

const aiAssits = [
  "Summarizing and structuring multi-source research notes",
  "Drafting tight vertical narration hooks and scene beats",
  "Generating caption timing JSON and visual prompt drafts",
  "Running automated loudness, asset, and render checks",
];

const humanOwns = [
  "Selecting which stories deserve coverage and framing",
  "Verifying key claims, numbers, dates, and primary context",
  "Approving visuals, tone, and sensitive topic handling",
  "Final publish decisions, clarifications, and corrections",
];

const correctionSteps = [
  "Include the page or reel URL",
  "Add the timestamp if it appears in a video",
  "Attach a supporting source or primary link",
];

export default function EditorialPolicyPage() {
  return (
    <PublicPageShell
      eyebrow="Editorial standards"
      title="How ZenCloudMedia selects, researches, and publishes short-form stories."
      intro="These standards govern both our automated Remotion pipeline and the human editorial judgment behind every published reel."
    >
      {/* Interactive Editorial Verification Concept Art Banner */}
      <InteractiveConceptArt
        src="/images/concept-editorial-desk.jpg"
        alt="Human silhouette carrying a warm amber optical compass across a translucent glass bridge aligned with glowing teal verification threads toward a luminous future horizon"
        captionLeft="Guiding the Future · Source-First Editorial Verification"
        captionRight="Human-Led Accountability"
        captionTone="teal"
        hotspots={[
          {
            id: "ed-lens",
            label: "Human Verification",
            note: "Every claim, date, and frame passes owner review before publishing.",
            xPercent: 48,
            yPercent: 52,
            tone: "amber",
          },
          {
            id: "ed-left",
            label: "Source Trails",
            note: "Public reporting and primary documents anchor every script.",
            xPercent: 26,
            yPercent: 60,
            tone: "teal",
          },
          {
            id: "ed-right",
            label: "Transparent Updates",
            note: "Errors are clarified, replaced, or removed with supporting links.",
            xPercent: 74,
            yPercent: 44,
            tone: "teal",
          },
        ]}
      />

      {/* 4 Core Standards Bento */}
      <section aria-label="Core editorial standards" className="grid gap-4 md:grid-cols-2">
        {standards.map(({ number, title, body, Icon }, idx) => (
          <ScrollReveal key={title} delay={idx * 0.07}>
            <article className="h-full rounded-2xl border border-[#141414]/10 bg-[#fffaf1] p-6 shadow-sm dark:border-[#f0ece4]/10 dark:bg-white/5">
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-[#e3f0ea] text-[#236b5d] dark:bg-[#162420] dark:text-[#4eb89f]">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs font-semibold text-[#685f55] dark:text-[#9e968c]">
                  {number} / 04
                </span>
              </div>
              <h2 className="mt-4 text-xl font-semibold text-[#141414] dark:text-[#f0ece4]">
                {title}
              </h2>
              <p className="mt-2.5 text-sm leading-6 text-[#5b534a] dark:text-[#b8b0a6]">
                {body}
              </p>
            </article>
          </ScrollReveal>
        ))}
      </section>

      {/* AI vs Human Responsibility Matrix */}
      <section className="rounded-3xl border border-[#141414]/10 bg-white/60 p-6 dark:border-[#f0ece4]/10 dark:bg-white/5 sm:p-7">
        <div className="mb-5">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#236b5d] dark:text-[#4eb89f]">
            Transparency matrix
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-[#141414] dark:text-[#f0ece4]">
            What AI assists with vs. what humans own
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#236b5d]/20 bg-[#e3f0ea]/50 p-5 dark:border-[#4eb89f]/25 dark:bg-[#162420]/70">
            <h3 className="flex items-center gap-2 text-base font-semibold text-[#1c4b42] dark:text-[#4eb89f]">
              <Bot className="size-4" aria-hidden="true" />
              AI-assisted workflow
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-[#35443f] dark:text-[#d0dcd8]">
              {aiAssits.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-1 size-4 shrink-0 text-[#236b5d] dark:text-[#4eb89f]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#c4943e]/30 bg-[#fbf0d9]/60 p-5 dark:border-[#f6bc53]/25 dark:bg-[#2a2113]/70">
            <h3 className="flex items-center gap-2 text-base font-semibold text-[#7b510d] dark:text-[#f6bc53]">
              <UserCheck className="size-4" aria-hidden="true" />
              Human-led accountability
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-[#4d3f28] dark:text-[#e3dacb]">
              {humanOwns.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-1 size-4 shrink-0 text-[#b67a16] dark:text-[#f6bc53]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Corrections & Accountability */}
      <section className="rounded-2xl border border-[#141414]/10 bg-[#fffaf1] p-6 dark:border-[#f0ece4]/10 dark:bg-white/5 sm:p-7">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl bg-[#fbf0d9] text-[#b67a16] dark:bg-[#2a2113] dark:text-[#f6bc53]">
            <AlertCircle className="size-5" aria-hidden="true" />
          </span>
          <div className="flex-1">
            <h2 className="text-2xl font-semibold text-[#141414] dark:text-[#f0ece4]">
              Corrections &amp; updates
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#5b534a] dark:text-[#b8b0a6]">
              If a published item contains an error, send a clear note. Depending
              on severity, corrections are handled by updating the written page,
              adding a clarification, replacing a reel, or removing the item.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 font-mono text-xs text-[#4d463e] dark:text-[#d0c8bd]">
              {correctionSteps.map((step, idx) => (
                <span
                  key={step}
                  className="rounded-full border border-[#141414]/12 bg-white/80 px-3 py-1.5 dark:border-[#f0ece4]/15 dark:bg-black/25"
                >
                  {idx + 1}. {step}
                </span>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${contactEmail}`}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#141414] px-5 py-2.5 text-sm font-semibold text-[#f3efe6] transition hover:bg-[#2f3f3a] dark:bg-[#f0ece4] dark:text-[#141414] dark:hover:bg-[#d9d5cc]"
              >
                <Mail className="size-4" aria-hidden="true" />
                Report a correction
              </a>
              <Link
                href="/about"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#141414]/15 px-5 py-2.5 text-sm font-semibold transition hover:bg-[#141414]/5 dark:border-[#f0ece4]/20 dark:hover:bg-white/5"
              >
                About the studio
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}
