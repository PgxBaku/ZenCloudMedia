import { CheckCircle2, FileSearch, Scale, ShieldCheck } from "lucide-react";

const PROOFS = [
  {
    label: "Tone",
    value: "No Sensationalism",
    note: "Calm reporting without outrage or hype",
    Icon: ShieldCheck,
    tone: "text-[var(--teal)]",
  },
  {
    label: "Balance",
    value: "Pros & Cons",
    note: "Key trade-offs weighed on every topic",
    Icon: Scale,
    tone: "text-[var(--amber)]",
  },
  {
    label: "Transparency",
    value: "Sources Listed",
    note: "Links in descriptions to dig deeper",
    Icon: FileSearch,
    tone: "text-[var(--teal)]",
  },
  {
    label: "Accountability",
    value: "Human-Reviewed",
    note: "AI helps draft; editors check the cut",
    Icon: CheckCircle2,
    tone: "text-[var(--amber)]",
  },
];

export default function EditorialProofStrip() {
  return (
    <section
      aria-label="Editorial and production standards"
      className="border-b border-[var(--border)] bg-[var(--surface)]/70 px-5 py-6 sm:px-8"
    >
      <div className="mx-auto grid max-w-7xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PROOFS.map(({ label, value, note, Icon, tone }) => (
          <div
            key={label}
            className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5"
          >
            <span className={`mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--surface-alt)] ${tone}`}>
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                {label}
              </p>
              <p className="mt-0.5 text-base font-bold leading-tight text-[var(--ink)]">
                {value}
              </p>
              <p className="mt-0.5 text-xs text-[var(--muted)]">{note}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
