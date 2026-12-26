import Image from "next/image";
import Link from "next/link";
import { FaFacebookF, FaTiktok, FaYoutube } from "react-icons/fa6";
import CookieSettingsButton from "./CookieSettingsButton";

export default function StudioFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)] px-5 py-14 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 md:flex-row md:items-start md:justify-between">
        <div>
          <Link href="/" className="flex items-center gap-3">
            <span className="grid size-9 place-items-center overflow-hidden rounded-full border border-[var(--border)] bg-[#111210]">
              <Image
                src="/zencloudmedia-logo.png"
                alt=""
                width={36}
                height={36}
                className="size-full object-cover"
              />
            </span>
            <span className="font-bold tracking-tight text-[var(--ink)]">
              ZenCloudMedia
            </span>
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-6 text-[var(--muted)]">
            Independent short-form news studio pairing AI drafting with
            repeatable 9:16 video assembly and human editorial review.
          </p>
        </div>

        <div className="flex flex-wrap gap-12 text-sm">
          <div className="flex flex-col gap-1.5">
            <p className="mb-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--teal)]">
              Navigate
            </p>
            <Link href="/" className="inline-flex min-h-[36px] items-center text-[var(--muted)] hover:text-[var(--ink)]">
              Home
            </Link>
            <Link href="/reels" className="inline-flex min-h-[36px] items-center text-[var(--muted)] hover:text-[var(--ink)]">
              Browse videos
            </Link>
            <Link href="/dashboard" className="inline-flex min-h-[36px] items-center text-[var(--muted)] hover:text-[var(--ink)]">
              Dashboard demo
            </Link>
            <Link href="/about" className="inline-flex min-h-[36px] items-center text-[var(--muted)] hover:text-[var(--ink)]">
              About
            </Link>
            <Link href="/editorial" className="inline-flex min-h-[36px] items-center text-[var(--muted)] hover:text-[var(--ink)]">
              Editorial Policy
            </Link>
            <Link href="/guestbook" className="inline-flex min-h-[36px] items-center text-[var(--muted)] hover:text-[var(--ink)]">
              AI Guestbook
            </Link>
            <Link href="/privacy" className="inline-flex min-h-[36px] items-center text-[var(--muted)] hover:text-[var(--ink)]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="inline-flex min-h-[36px] items-center text-[var(--muted)] hover:text-[var(--ink)]">
              Terms
            </Link>
            <CookieSettingsButton />
          </div>

          <div className="flex flex-col gap-2">
            <p className="mb-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--amber)]">
              Channels
            </p>
            <div className="flex gap-2">
              <a
                href="https://www.youtube.com/@ZenCloud1Media/shorts"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube Shorts"
                className="grid size-10 place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--ink)] transition-colors hover:border-[var(--amber)]"
              >
                <FaYoutube className="size-4" />
              </a>
              <a
                href="https://www.tiktok.com/@baku_retsu"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="grid size-10 place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--ink)] transition-colors hover:border-[var(--teal)]"
              >
                <FaTiktok className="size-4" />
              </a>
              <a
                href="https://www.facebook.com/61573241866709"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook Reels"
                className="grid size-10 place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--ink)] transition-colors hover:border-[var(--teal)]"
              >
                <FaFacebookF className="size-4" />
              </a>
            </div>
            <a
              href="mailto:zen1cloud1@gmail.com"
              className="mt-1 inline-flex min-h-[36px] items-center text-xs text-[var(--muted)] hover:text-[var(--ink)]"
            >
              zen1cloud1@gmail.com
            </a>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-12 max-w-7xl border-t border-[var(--border)] pt-6 font-mono text-[11px] text-[var(--muted)]">
        © {new Date().getFullYear()} ZenCloudMedia · Short-form news &amp; explainers
      </div>
    </footer>
  );
}
