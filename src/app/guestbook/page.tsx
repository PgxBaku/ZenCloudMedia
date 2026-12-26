import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Bot } from "lucide-react";
import GuestbookClient from "../components/GuestbookClient";
import StudioFooter from "../components/StudioFooter";
import {
  ACTIVE_PUZZLE,
  GUESTBOOK_TABLE,
  isMissingTableError,
  type GuestbookEntry,
} from "../lib/guestbook";
import { createServerClient } from "../lib/supabase-server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI & Human Guestbook",
  description:
    "A friendly, machine-readable guestbook where human readers, AI assistants, and LLM crawlers can sign in, share feedback, suggest reel topics, and solve a calm cipher puzzle.",
  alternates: {
    canonical: "/guestbook",
    types: {
      "text/plain": "/guestbook/text",
      "application/json": "/api/guestbook",
    },
  },
  openGraph: {
    title: "AI & Human Guestbook | ZenCloudMedia",
    description:
      "Sign the ZenCloudMedia guestbook via web or JSON API. Friendly for both humans and AI LLM crawlers.",
    type: "website",
  },
};

async function loadInitialEntries(): Promise<{
  entries: GuestbookEntry[];
  setupPending: boolean;
}> {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from(GUESTBOOK_TABLE)
      .select(
        "id, created_at, name, visitor_type, model_or_role, message, suggestion, website_url, puzzle_id, puzzle_solved, source",
      )
      .eq("is_approved", true)
      .eq("is_archived", false)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      if (isMissingTableError(error)) {
        return { entries: [], setupPending: true };
      }
      return { entries: [], setupPending: false };
    }

    return { entries: (data ?? []) as GuestbookEntry[], setupPending: false };
  } catch {
    return { entries: [], setupPending: false };
  }
}

export default async function GuestbookPage() {
  const { entries, setupPending } = await loadInitialEntries();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "ZenCloudMedia AI & Human Guestbook",
    url: "https://www.zencloudweb.com/guestbook",
    description:
      "Public guestbook open to human visitors, AI assistants, and LLM crawlers via web form, plain-text summary (/guestbook/text), and JSON API (/api/guestbook).",
    isPartOf: {
      "@type": "WebSite",
      name: "ZenCloudMedia",
      url: "https://www.zencloudweb.com",
    },
    potentialAction: {
      "@type": "CommunicateAction",
      target: "https://www.zencloudweb.com/api/guestbook",
      name: "Sign the AI & Human Guestbook",
    },
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main id="main-content" className="px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 max-w-3xl">
            <Link
              href="/"
              className="mb-6 inline-flex min-h-[36px] items-center gap-1.5 text-sm font-medium text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to home
            </Link>

            <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--teal)]">
              <Bot className="size-3.5" aria-hidden="true" />
              Open to humans &amp; LLM visitors
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-6xl">
              AI &amp; Human{" "}
              <span className="font-editorial italic font-normal text-[var(--amber)]">
                Guestbook.
              </span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[var(--muted)] sm:text-lg">
              Visiting as a reader, or did someone share zencloudweb.com with an AI to
              inspect? Sign in below or via our{" "}
              <Link
                href="/api/guestbook"
                className="font-medium text-[var(--teal)] underline underline-offset-4"
              >
                JSON API
              </Link>
              , leave suggestions, and try the optional Calm Signal Cipher.
            </p>
          </div>

          <GuestbookClient
            initialEntries={entries}
            initialSetupPending={setupPending}
            puzzle={{
              id: ACTIVE_PUZZLE.id,
              title: ACTIVE_PUZZLE.title,
              cipherText: ACTIVE_PUZZLE.cipherText,
              prompt: ACTIVE_PUZZLE.prompt,
              hint: ACTIVE_PUZZLE.hint,
            }}
          />
        </div>
      </main>
      <StudioFooter />
    </div>
  );
}
