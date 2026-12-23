import Link from "next/link";
import StudioFooter from "./components/StudioFooter";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <main id="main-content" className="mx-auto flex min-h-[70vh] max-w-7xl flex-col items-center justify-center px-5 pt-28 text-center">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--teal)]">
          404
        </p>
        <h1 className="mt-3 text-4xl font-bold">Frame not found.</h1>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-[var(--accent-bg)] px-6 text-sm font-semibold text-[var(--accent-ink)]"
        >
          Back home
        </Link>
      </main>
      <StudioFooter />
    </div>
  );
}
