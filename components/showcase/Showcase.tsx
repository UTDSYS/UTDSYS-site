import Link from "next/link";

const label = "font-mono text-[0.75rem] uppercase tracking-[0.1em]";

type Props = {
  /** which desk the work comes from; left out where a section already says */
  desk?: string;
  /** where it stands now, e.g. "Paper trading on Alpaca" or "Buy · 17 Jul 2026" */
  status: string;
  title: string;
  subtitle: string;
  body: readonly string[];
  /** e.g. "Analyst · Bosco Yu"; omitted when the content has no names */
  people?: string;
  href: string;
  linkLabel: string;
  /** the instrument: a live figure of the project's own data */
  children: React.ReactNode;
  /** put the instrument on the left, so a run of showcases alternates */
  flip?: boolean;
};

/**
 * One project, shown the way an instrument panel would show it: the story on
 * one side, its own data on the other. Built for the dark ground of the home
 * page and the quant page's work band.
 */
export default function Showcase({ desk, status, title, subtitle, body, people, href, linkLabel, children, flip }: Props) {
  return (
    <article className="grid border border-white/12 bg-white/[0.025] lg:grid-cols-2">
      <div className={`flex flex-col p-7 sm:p-10 ${flip ? "lg:order-2 lg:border-l lg:border-white/12" : "lg:border-r lg:border-white/12"}`}>
        <div className={`${label} flex flex-wrap items-center justify-between gap-3 text-white/55`}>
          <span>{desk}</span>
          <span className="inline-flex items-center gap-2 text-white/80">
            <span aria-hidden="true" className="h-1.5 w-1.5 bg-signal" />
            {status}
          </span>
        </div>
        <h3 className="mt-8 font-display text-[clamp(2.25rem,4.4vw,3.5rem)] font-semibold leading-[0.95] tracking-[-0.015em] text-white">
          {title}
        </h3>
        <p className="mt-3 max-w-[30rem] text-balance font-display text-xl leading-snug text-[#a9bbff]">{subtitle}</p>
        <div className="mt-6 max-w-[34rem] space-y-4 text-[1.0625rem] leading-relaxed text-white/68">
          {body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-10">
          {people ? <p className={`${label} text-white/50`}>{people}</p> : <span />}
          <Link
            href={href}
            className={`${label} group inline-flex items-center gap-2 text-white transition hover:text-[#a9bbff] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal`}
          >
            {linkLabel}
            <span aria-hidden="true" className="transition group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>
      </div>
      <div className={`flex min-w-0 flex-col border-t border-white/12 lg:border-t-0 ${flip ? "lg:order-1" : ""}`}>{children}</div>
    </article>
  );
}

/** The instrument's frame: a parameter bar on top, the figure, a formula bar underneath. */
export function Instrument({
  top,
  controls,
  bottom,
  formula,
  children,
}: {
  top: React.ReactNode;
  controls?: React.ReactNode;
  bottom: React.ReactNode;
  formula: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <>
      <div className={`${label} flex min-h-12 flex-wrap items-center justify-between gap-3 border-b border-white/12 px-5 py-2 text-white/55 sm:px-6`}>
        <span>{top}</span>
        {controls}
      </div>
      <div className="flex flex-1 flex-col justify-center px-5 py-7 sm:px-6">{children}</div>
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-white/12 px-5 py-2.5 sm:px-6">
        <span className={`${label} text-white/50`}>{bottom}</span>
        <span className="font-display text-base italic text-white/90">{formula}</span>
      </div>
    </>
  );
}

/** A two-way switch for an instrument's top bar. */
export function Toggle<T extends string>({
  options,
  value,
  onChange,
  label: name,
}: {
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={name} className="flex border border-white/25">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={`${label} px-3 py-1.5 transition focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-signal ${
            value === o.id ? "bg-white text-offwhite" : "text-white/70 hover:text-white"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
