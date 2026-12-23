import { reelTracks, type ResolvedTrack } from "./reels";
import { fetchYouTubeVideos } from "./fetchYouTubeVideos";
import { fetchTikTokVideos } from "./fetchTikTokVideos";

function formatShortTikTokTitle(raw: string): string {
  const cleaned = raw
    .replace(/#[\w-]+/g, "")
    .replace(/\s*-\s*\d{4}-\d{2}-\d{2}(?:-v\d+)?.*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "";
  return cleaned.length > 36 ? `${cleaned.slice(0, 33).trimEnd()}…` : cleaned;
}

export async function getLiveReels(): Promise<ResolvedTrack[]> {
  try {
    const [youtubeVideos, tiktokVideos] = await Promise.all([
      fetchYouTubeVideos(),
      fetchTikTokVideos(),
    ]);

    return reelTracks.map((track) => {
      if (track.source === "youtube") {
        const lower = track.titleKeyword.toLowerCase();
        const match = youtubeVideos.find((v) =>
          v.title.toLowerCase().includes(lower),
        );
        return {
          title: track.title,
          tag: track.tag,
          platform: track.platform,
          platformClass: track.platformClass,
          href: match?.url ?? "https://www.youtube.com/@ZenCloud1Media/shorts",
          image: match?.thumbnail || track.fallbackImage,
        };
      }
      if (track.source === "tiktok") {
        const latest = tiktokVideos[0];
        if (!latest?.url) {
          return {
            title: "ZenCloudMedia on TikTok",
            tag: "Channel",
            platform: track.platform,
            platformClass: track.platformClass,
            href: "https://www.tiktok.com/@baku_retsu",
            image: "/images/concept-reels-archive.jpg",
          };
        }
        const shortTitle = formatShortTikTokTitle(latest.title ?? "");
        return {
          title: shortTitle || "Latest on TikTok",
          tag: "Video",
          platform: track.platform,
          platformClass: track.platformClass,
          href: latest.url,
          image: latest.thumbnail || "/images/concept-reels-archive.jpg",
        };
      }
      return {
        title: track.title,
        tag: track.tag,
        platform: track.platform,
        platformClass: track.platformClass,
        href: track.videoUrl,
        image: track.image,
      };
    });
  } catch {
    return reelTracks.map((track) => {
      if (track.source === "tiktok") {
        return {
          title: "ZenCloudMedia on TikTok",
          tag: "Channel",
          platform: track.platform,
          platformClass: track.platformClass,
          href: "https://www.tiktok.com/@baku_retsu",
          image: "/images/concept-reels-archive.jpg",
        };
      }
      return {
        title: track.title,
        tag: track.tag,
        platform: track.platform,
        platformClass: track.platformClass,
        href:
          track.source === "manual"
            ? track.videoUrl
            : "https://www.youtube.com/@ZenCloud1Media/shorts",
        image: track.source === "manual" ? track.image : track.fallbackImage,
      };
    });
  }
}
