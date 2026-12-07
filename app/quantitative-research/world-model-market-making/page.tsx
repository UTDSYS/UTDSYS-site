import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Button from "@/components/ui/Button";
import content from "@/lib/content";

const { studies, disclaimer, join, marketMaking: mm } = content.quantResearch;
const { paper } = content.hero;

export const metadata: Metadata = {
  title: `${mm.name} — UofT Decision Systems`,
  description: `${mm.venue}. ${mm.finding}`,
};

const rail = "lg:grid-cols-[15rem_minmax(0,1fr)]";
const label = "font-mono text-[0.8rem] uppercase tracking-[0.08em]";

/** A section of the report: its name on the left rail, its body to the right. */
function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className={`mx-auto mt-20 grid max-w-6xl grid-cols-1 gap-6 px-6 sm:mt-24 ${rail} lg:gap-0`}
    >
      <h2
        id={id}
        className="font-display text-2xl font-semibold tracking-[-0.01em] text-ink lg:pr-10"
      >
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

// one scale across every strategy and model, in $k per day
const MAX = Math.max(...mm.pnl.flatMap((p) => p.values.map(Math.abs)));
const money = (v: number) => `${v < 0 ? "−" : "+"}$${Math.abs(v).toFixed(1)}k`;

/**
 * The AAAI 2027 paper as a quantitative study, laid out like the other study
 * pages (/quantitative-research/[slug]): overview, findings, the execution-
 * model grid, then the paper itself.
 */
export default function MarketMakingStudy() {
  return (
    <main className="relative min-h-screen pb-24">
      <header className="mx-auto max-w-6xl px-6 pt-28 sm:pt-36">
        <Link
          href="/work#quantitative"
          className={`${label} group inline-flex items-center gap-2 text-navy/50 transition hover:text-signal-soft`}
        >
          <span
            aria-hidden="true"
            className="transition group-hover:-translate-x-1"
          >
            ←
          </span>
          {studies.backLabel}
        </Link>
        <p className="mt-10 flex flex-wrap items-center gap-3 text-sm text-navy/70">
          <span className="bg-signal px-2 py-0.5 font-mono text-[0.75rem] uppercase tracking-[0.12em] text-white">
            {paper.badge}
          </span>
          {mm.venue}
        </p>
        <h1 className="font-display mt-6 text-balance text-[clamp(2.5rem,6vw,4.75rem)] font-semibold leading-[0.95] tracking-[-0.01em] text-ink">
          {mm.name}
        </h1>
        <p className="font-display mt-6 max-w-[46rem] text-balance text-xl leading-snug tracking-tight text-signal-soft sm:text-2xl">
          {mm.finding}
        </p>
        <p className="mt-6 text-sm text-navy/60">{mm.authors.join(", ")}</p>
      </header>

      <Section id="overview" title={mm.sections.overview}>
        <p className="font-display max-w-[44rem] text-balance text-xl leading-snug tracking-tight text-ink sm:text-2xl">
          {mm.question}
        </p>
        <div className="mt-6 max-w-[42rem] space-y-4 text-lg leading-relaxed text-navy/70">
          {mm.overview.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </Section>

      <Section id="findings" title={mm.sections.findings}>
        <ol className="max-w-[44rem] divide-y divide-navy/10 border-y border-navy/10">
          {mm.findings.map((f, i) => {
            const [lead, ...rest] = f.split(". ");
            return (
              <li
                key={f}
                className="grid grid-cols-[2.5rem_minmax(0,1fr)] py-5"
              >
                <span className="font-mono text-xs tabular-nums leading-7 text-signal-soft">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="text-base leading-relaxed text-navy/80 sm:text-lg">
                  <span className="font-medium text-ink">{lead}.</span>{" "}
                  {rest.join(". ")}
                </p>
              </li>
            );
          })}
        </ol>
      </Section>

      <Section id="models" title={mm.sections.models}>
        <figure className="border border-navy/15 bg-white/[0.03] p-6 sm:p-8">
          <p className="font-display text-xl font-semibold tracking-tight text-ink">
            {mm.chartTitle}
          </p>
          <div className="mt-6 space-y-8">
            {mm.pnl.map((p) => (
              <div key={p.name}>
                <p className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-navy/15 pb-2">
                  <span className="font-medium text-ink">{p.label}</span>
                  <span className={`${label} text-navy/50`}>{p.name}</span>
                </p>
                <ul className="mt-3 space-y-2">
                  {mm.models.map((m, i) => {
                    const v = p.values[i];
                    const w = (Math.abs(v) / MAX) * 50;
                    return (
                      <li
                        key={m.id}
                        className="grid grid-cols-[5rem_minmax(0,1fr)_4.5rem] items-center gap-3 text-sm"
                      >
                        <span className="text-navy/70">{m.name}</span>
                        <span className="relative h-2.5 bg-navy/[0.05]">
                          <span
                            aria-hidden="true"
                            className="absolute inset-y-[-3px] left-1/2 w-px bg-navy/30"
                          />
                          <span
                            aria-hidden="true"
                            className={`absolute inset-y-0 ${v < 0 ? "bg-navy/35" : "bg-signal"}`}
                            style={
                              v < 0
                                ? { right: "50%", width: `${w}%` }
                                : { left: "50%", width: `${w}%` }
                            }
                          />
                        </span>
                        <span className="text-right font-mono tabular-nums text-navy/80">
                          {money(v)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
          <figcaption className="mt-6 border-t border-navy/8 pt-4 text-sm leading-relaxed text-navy/60">
            {mm.chartCaption}
          </figcaption>
        </figure>

        <dl className="mt-8 grid gap-3 sm:grid-cols-2">
          {mm.models.map((m) => (
            <div key={m.id}>
              <dt className="text-sm font-medium text-ink">{m.name}</dt>
              <dd className="text-sm text-navy/65">{m.note}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 overflow-x-auto">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead>
              <tr className="border-b border-navy/15 text-navy/55">
                {mm.edge.columns.map((c, j) => (
                  <th
                    key={c}
                    scope="col"
                    className={`py-2.5 font-medium ${j > 0 ? "text-right" : ""}`}
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {mm.edge.rows.map(([name, ...vals]) => (
                <tr
                  key={name}
                  className="border-b border-navy/8 last:border-b-0"
                >
                  <th scope="row" className="py-2.5 font-medium text-navy/80">
                    {name}
                  </th>
                  {vals.map((v, k) => (
                    <td
                      key={k}
                      className="py-2.5 text-right font-mono text-navy/75"
                    >
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-sm leading-relaxed text-navy/60">
            {mm.edge.caption}
          </p>
        </div>
      </Section>

      <Section id="paper" title={mm.sections.paper}>
        <div className="grid items-center gap-10 border border-navy/15 bg-white/[0.03] p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_14rem]">
          <div>
            <p className="font-display text-balance text-2xl font-semibold leading-snug tracking-tight text-ink">
              {mm.title}
            </p>
            <p className="mt-3 text-base text-navy/70">
              {mm.authors.join(", ")}
            </p>
            <p className="mt-1 text-base text-navy/70">{mm.venue}</p>
            <p className="mt-5 max-w-[40rem] text-base leading-relaxed text-navy/70">
              {mm.summary}
            </p>
            <a
              href={mm.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex items-center justify-center rounded-full bg-signal px-7 py-3 text-sm font-medium tracking-tight text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-offwhite"
            >
              {paper.readLabel} (PDF)
            </a>
          </div>
          <a
            href={mm.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${paper.readLabel}: ${mm.title} (PDF)`}
            className="group relative mx-auto block w-full max-w-[14rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 translate-x-2 translate-y-2 border border-navy/15 bg-white"
            />
            <Image
              src={mm.page}
              alt=""
              width={1275}
              height={1650}
              sizes="14rem"
              className="relative block h-auto w-full border border-navy/15 bg-white shadow-lg transition duration-300 group-hover:-translate-y-1"
            />
          </a>
        </div>
      </Section>

      <footer
        className={`mx-auto mt-24 grid max-w-6xl grid-cols-1 gap-8 px-6 sm:mt-28 ${rail} lg:gap-0`}
      >
        <div />
        <div>
          <div className="flex flex-col gap-5 border-t border-navy/12 pt-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-display text-2xl font-semibold tracking-tight text-ink">
              {join.text}
            </p>
            <Button href={join.href} variant="signal">
              {join.label}
            </Button>
          </div>
          <p className="mt-6 text-xs leading-relaxed text-navy/50">
            {disclaimer}
          </p>
        </div>
      </footer>
    </main>
  );
}
