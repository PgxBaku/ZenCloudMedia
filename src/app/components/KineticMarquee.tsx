const ITEMS = [
  "WORLD NEWS",
  "OIL PRICE PULSE",
  "SCIENCE & SPACE",
  "AI & TECH",
  "9:16 VERTICAL",
  "1080×1920 H.264",
  "DETERMINISTIC + LLM",
  "WHISPER WORD TIMING",
];

export default function KineticMarquee() {
  const repeated = [...ITEMS, ...ITEMS];
  return (
    <div
      aria-label="Studio topics marquee"
      className="overflow-hidden border-y border-[var(--border)] bg-[var(--accent-bg)] py-3.5 text-[var(--accent-ink)]"
    >
      <div className="marquee-track flex w-max items-center gap-8 font-mono text-xs font-semibold uppercase tracking-[0.18em]">
        {repeated.map((label, idx) => (
          <span key={`${label}-${idx}`} className="flex items-center gap-8">
            <span>{label}</span>
            <span className="size-1.5 rounded-full bg-[var(--amber)]" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}
