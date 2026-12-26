import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,

  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.ytimg.com",
      },
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
      },
    ],
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        source: "/",
        headers: [
          {
            key: "X-AI-Guestbook",
            value: "https://www.zencloudweb.com/guestbook/text",
          },
        ],
      },
      {
        source: "/guestbook",
        headers: [
          {
            key: "Link",
            value:
              '</guestbook/text>; rel="alternate"; type="text/plain", </api/guestbook>; rel="alternate"; type="application/json", </api/guestbook/openapi.json>; rel="service-desc"; type="application/openapi+json"',
          },
        ],
      },
      {
        source: "/reels/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },

  async redirects() {
    return [
      {
        source: "/resume",
        destination: "/pgx/resume",
        permanent: true,
      },
      {
        source: "/launch",
        destination: "/",
        permanent: true,
      },
      {
        source: "/editorial-policy",
        destination: "/editorial",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
