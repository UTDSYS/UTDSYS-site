import Image from "next/image";
import Link from "next/link";
import Showcase from "@/components/showcase/Showcase";
import RobustInstrument from "@/components/showcase/RobustInstrument";
import ReportInstrument from "@/components/showcase/ReportInstrument";
import MarketMakingInstrument from "@/components/showcase/MarketMakingInstrument";
import content from "@/lib/content";

const { work, desks, paper } = content.hero;
const { studies, marketMaking: mm } = content.quantResearch;
const { reports } = content.fundamentalResearch;
const [quantDesk, fundDesk] = desks;

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** One desk's part of the work: its name and line, then its showcases. */
function Desk({
  id,
  name,
  body,
  children,
}: {
  id: string;
  name: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="mt-20 scroll-mt-28 first:mt-14"
    >
      <div className="border-t border-white/15 pt-6">
        <h3
          id={`${id}-heading`}
          className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-tight tracking-[-0.01em]"
        >
          {name}
        </h3>
        <p className="mt-1.5 text-base text-white/60">{body}</p>
      </div>
      <div className="mt-8 space-y-8">{children}</div>
    </section>
  );
}

/** The headline: UTDSYS at AAAI 2027, with the paper itself, above both desks. */
function Paper() {
  return (
    <article
      id="paper"
      aria-labelledby="paper-heading"
      className="mt-14 grid scroll-mt-28 items-center gap-10 border border-white/15 bg-white/[0.03] p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-14"
    >
      <div>
        <span className="bg-signal px-2 py-0.5 font-mono text-[0.75rem] uppercase tracking-[0.12em] text-white">
          {paper.badge}
        </span>
        <h3
          id="paper-heading"
          className="mt-6 text-balance font-display text-[clamp(2.75rem,6.5vw,5.25rem)] font-semibold leading-[0.92] tracking-[-0.015em]"
        >
          {paper.heading}
        </h3>
        <p className="mt-5 max-w-2xl text-lg text-white/75 sm:text-xl">
          {paper.intro}
        </p>
        <div className="mt-8 border-t border-white/15 pt-6">
          <p className="font-mono text-[0.75rem] uppercase tracking-[0.16em] text-white/55">
            {mm.name}
          </p>
          <p className="mt-2 max-w-2xl text-balance font-display text-xl leading-snug text-[#a9bbff] sm:text-2xl">
            {mm.title}
          </p>
          <p className="mt-3 text-sm text-white/55">{mm.authors.join(", ")}</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={mm.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-signal px-7 py-3 text-sm font-medium tracking-tight text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-[#050b1c]"
          >
            {paper.readLabel} (PDF)
          </a>
          <Link
            href={`/quantitative-research/${mm.slug}`}
            className="inline-flex items-center justify-center rounded-full border border-white/35 px-7 py-3 text-sm font-medium tracking-tight text-white transition hover:border-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-[#050b1c]"
          >
            {paper.studyLabel}
          </Link>
        </div>
      </div>
      {/* the paper itself: its first page, with the next sheet peeking out
          behind it; opens the PDF */}
      <a
        href={mm.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${paper.readLabel}: ${mm.title} (PDF)`}
        className="group relative mx-auto block w-full max-w-[22rem] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 translate-x-2.5 translate-y-2.5 bg-white/80 shadow-xl"
        />
        <Image
          src={mm.page}
          alt=""
          width={1275}
          height={1650}
          sizes="(min-width: 1024px) 22rem, 90vw"
          className="relative block h-auto w-full bg-white shadow-2xl shadow-black/50 transition duration-300 group-hover:-translate-y-1"
        />
      </a>
    </article>
  );
}

/**
 * Our Work: the quantitative desk's studies, then the fundamental desk's
 * reports, each project a showcase with the story on one side and its data
 * on the other, alternating within a desk. On the home page it follows the
 * landscape; at /work (`page`) it is the page the nav links to, so going
 * there never replays the landscape. On the home page it can slide up under
 * the end of the ride (About overlaps the ride's last screen), so it sits
 * above the ride's stage (relative z-10) rather than behind it.
 */
export default function OurWork({ page = false }: { page?: boolean }) {
  const Heading = page ? "h1" : "h2";
  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className={`relative z-10 scroll-mt-8 bg-[#050b1c] px-6 pb-24 text-white sm:px-10 ${page ? "pt-32 sm:pt-40" : "pt-24 sm:pt-32"}`}
    >
      <div className="mx-auto max-w-6xl">
        <Heading
          id="work-heading"
          className="font-display text-[clamp(3rem,7vw,5.5rem)] font-semibold leading-[0.9] tracking-[-0.015em]"
        >
          {work.heading}
        </Heading>

        <Paper />

        <Desk id="quantitative" name={quantDesk.name} body={quantDesk.body}>
          {/* the AAAI 2027 paper first, then the portfolio studies */}
          <Showcase
            desk={quantDesk.name}
            status={mm.status}
            title={mm.name}
            subtitle={mm.tagline}
            body={[mm.finding]}
            people={`Authors · ${mm.authors.join(", ")}`}
            href={`/quantitative-research/${mm.slug}`}
            linkLabel={studies.readLabel}
          >
            <MarketMakingInstrument />
          </Showcase>
          {studies.items.map((s, i) => (
            <Showcase
              key={s.slug}
              flip={i % 2 === 0}
              desk={quantDesk.name}
              status={s.status}
              title={s.name}
              subtitle={s.tagline}
              body={s.overview}
              href={`/quantitative-research/${s.slug}`}
              linkLabel={studies.readLabel}
            >
              {/* the market it paper trades in */}
              <RobustInstrument market={s.markets[s.markets.length - 1]} />
            </Showcase>
          ))}
        </Desk>

        <Desk id="fundamental" name={fundDesk.name} body={fundDesk.body}>
          {reports.map((r, i) => (
            <Showcase
              key={r.slug}
              flip={i % 2 === 1}
              desk={fundDesk.name}
              status={`${r.rating} · ${dateFmt.format(new Date(`${r.date}T00:00:00Z`))}`}
              title={r.company}
              subtitle={r.headline}
              body={[r.summary]}
              people={`Analyst · ${r.analysts.join(", ")}`}
              href={`/fundamental-research/${r.slug}`}
              linkLabel={work.readReport}
            >
              <ReportInstrument report={r} />
            </Showcase>
          ))}
        </Desk>
      </div>
    </section>
  );
}
