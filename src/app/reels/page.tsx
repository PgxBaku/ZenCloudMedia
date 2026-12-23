import type { Metadata } from "next";
import FilterableReelsGrid from "../components/FilterableReelsGrid";
import InteractiveArtwork from "../components/InteractiveArtwork";
import MorphingSeriesGrid from "../components/MorphingSeriesGrid";
import StudioFooter from "../components/StudioFooter";
import { getLiveReels } from "../lib/liveReels";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Featured Videos",
  alternates: { canonical: "/reels" },
  description:
    "Browse featured videos and channels across YouTube Shorts, TikTok, and Facebook Reels from ZenCloudMedia.",
};

export default async function ReelsPage() {
  const reels = await getLiveReels();

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <main id="main-content" className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--teal)]">
          Videos and channels
        </p>
        <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
          Featured{" "}
          <span className="font-editorial italic font-normal text-[var(--amber)]">
            videos
          </span>{" "}
          by topic.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-[var(--muted)]">
          Browse featured videos and channels on YouTube, TikTok, and Facebook.
        </p>

        <div className="mt-10">
          <FilterableReelsGrid tracks={reels} />
        </div>

        <div className="mt-14">
          <InteractiveArtwork
            src="/images/concept-reels-archive.jpg"
            alt="Four tall 9:16 monolith portals representing recurring news series"
            captionLeft="Our four series · World · Energy · Science · AI"
            captionRight="9:16 · 1080×1920"
            spots={[
              { id: "r-w", label: "World News", note: "Global context clearly explained.", xPercent: 20, yPercent: 48, tone: "teal" },
              { id: "r-o", label: "Oil Price Pulse", note: "Crude markets and geopolitics.", xPercent: 40, yPercent: 45, tone: "amber" },
              { id: "r-s", label: "Science & Space", note: "Visual explainers in motion.", xPercent: 60, yPercent: 45, tone: "teal" },
              { id: "r-a", label: "AI & Tech", note: "Automation and software craft.", xPercent: 80, yPercent: 48, tone: "amber" },
            ]}
          />
        </div>

        <div className="mt-14 rounded-3xl bg-[#0c0d0b] p-6 text-[#f3efe6] sm:p-8">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#4eb89f]">
            Series breakdown
          </p>
          <MorphingSeriesGrid />
        </div>
      </main>
      <StudioFooter />
    </div>
  );
}
