import Showcase from "@/components/showcase/Showcase";
import RobustInstrument from "@/components/showcase/RobustInstrument";
import ReportInstrument from "@/components/showcase/ReportInstrument";
import content from "@/lib/content";

const { work, desks } = content.hero;
const { studies } = content.quantResearch;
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
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Heading
            id="work-heading"
            className="font-display text-[clamp(3rem,7vw,5.5rem)] font-semibold leading-[0.9] tracking-[-0.015em]"
          >
            {work.heading}
          </Heading>
          <p className="max-w-[24rem] text-lg leading-relaxed text-white/65 sm:text-right">
            {work.intro}
          </p>
        </div>

        <Desk id="quantitative" name={quantDesk.name} body={quantDesk.body}>
          {studies.items.map((s, i) => (
            <Showcase
              key={s.slug}
              flip={i % 2 === 1}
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
