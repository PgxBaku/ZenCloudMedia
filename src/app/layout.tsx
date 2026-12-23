import type { Metadata, Viewport } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import Script from "next/script";
import { SpeedInsights } from "@vercel/speed-insights/next";
import CookieNotice from "./components/CookieNotice";
import StudioHeader from "./components/StudioHeader";
import { ThemeProvider } from "./components/ThemeProvider";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const siteUrl = "https://www.zencloudweb.com";

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "ZenCloudMedia",
    url: siteUrl,
    logo: `${siteUrl}/zencloudmedia-logo.png`,
    email: "zen1cloud1@gmail.com",
    sameAs: [
      "https://www.youtube.com/@ZenCloud1Media",
      "https://www.tiktok.com/@baku_retsu",
      "https://www.facebook.com/61573241866709",
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "ZenCloudMedia",
    url: siteUrl,
  },
];

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4ee" },
    { media: "(prefers-color-scheme: dark)", color: "#080908" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "/" },
  title: {
    default: "ZenCloudMedia | News Without Sensationalism",
    template: "%s | ZenCloudMedia",
  },
  description:
    "For viewers who want to stay informed without the hype: short news videos with balanced pros and cons and sources listed in every description.",
  icons: {
    icon: "/zencloudmedia-logo.png",
    apple: "/zencloudmedia-logo.png",
  },
  openGraph: {
    title: "ZenCloudMedia | News Without Sensationalism",
    description:
      "Balanced short-form news with pros and cons and sources listed in every description so you can investigate further.",
    images: [
      {
        url: "/images/hero-signal-horizon.jpg",
        width: 1200,
        height: 675,
        alt: "ZenCloudMedia twilight architectural horizon",
      },
    ],
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${instrument.variable} ${jetbrains.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <link
          rel="alternate"
          type="text/plain"
          href="/llms.txt"
          title="LLM Summary"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('zcm-v4-theme');if(t!=='light'){document.documentElement.classList.add('dark');}}catch(e){document.documentElement.classList.add('dark');}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full bg-[var(--bg)] text-[var(--ink)] text-base leading-relaxed">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[var(--amber)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#080908]"
        >
          Skip to main content
        </a>
        <ThemeProvider>
          <StudioHeader />
          {children}
          <CookieNotice />
        </ThemeProvider>
        <SpeedInsights />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-ST9XEYEMVS"
          strategy="afterInteractive"
        />
        <Script src="/ga4-init.js" strategy="afterInteractive" />
        <Script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID ?? "ca-pub-3651454000211352"}`}
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
