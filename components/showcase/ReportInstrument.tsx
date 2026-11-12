import { Instrument } from "@/components/showcase/Showcase";
import type { ResearchReport } from "@/lib/content";

const money = (r: ResearchReport, v: number) => `${r.currency}${v.toFixed(2)}`;

/**
 * A fundamental report's instrument: where the stock was when the report was
 * published, and where the report says it is worth, on one price scale, with
 * the report's own key numbers underneath.
 */
export default function ReportInstrument({ report }: { report: ResearchReport }) {
  const lo = Math.min(report.priceAtPublication, report.priceTarget) * 0.6;
  const hi = Math.max(report.priceAtPublication, report.priceTarget) * 1.12;
  const x = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const upside = report.priceTarget / report.priceAtPublication - 1;
  const pub = x(report.priceAtPublication);
  const tgt = x(report.priceTarget);

  return (
    <Instrument
      top={`${report.ticker} · ${report.exchange} · ${report.sector}`}
      controls={<span className="text-white/80">{report.rating}</span>}
      bottom={`${report.horizon} horizon`}
      formula={
        <>
          target ÷ price − 1 = {upside >= 0 ? "+" : "−"}
          {Math.abs(upside * 100).toFixed(0)}%
        </>
      }
    >
      <p className="font-mono text-[0.75rem] uppercase tracking-[0.1em] text-white/55">Price at publication and target</p>

      {/* one price scale: the gap between the two marks is the call */}
      <div className="relative mt-14 h-24" role="img" aria-label={`Published at ${money(report, report.priceAtPublication)}, target ${money(report, report.priceTarget)}.`}>
        <div className="absolute inset-x-0 top-1/2 h-px bg-white/20" />
        <div
          className="absolute top-1/2 h-2 -translate-y-1/2 bg-signal/70"
          style={{ left: `${Math.min(pub, tgt)}%`, width: `${Math.abs(tgt - pub)}%` }}
        />
        {[
          { v: report.priceAtPublication, at: pub, name: "Published", strong: false },
          { v: report.priceTarget, at: tgt, name: "Target", strong: true },
        ].map((m) => (
          <div key={m.name} className="absolute top-0 flex h-full -translate-x-1/2 flex-col items-center" style={{ left: `${m.at}%` }}>
            <span className={`text-xs ${m.strong ? "text-[#a9bbff]" : "text-white/55"}`}>{m.name}</span>
            <span className={`my-1.5 w-px flex-1 ${m.strong ? "bg-[#a9bbff]" : "bg-white/60"}`} />
            <span className={`font-display text-lg font-semibold tabular-nums ${m.strong ? "text-white" : "text-white/80"}`}>
              {money(report, m.v)}
            </span>
          </div>
        ))}
      </div>

      <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/10 pt-5">
        {report.metrics.map((m) => (
          <div key={m.label} className="min-w-0">
            <dt className="font-mono text-[0.7rem] uppercase tracking-[0.1em] text-white/50">{m.label}</dt>
            <dd className="mt-1.5 text-base font-semibold leading-snug text-white">{m.value}</dd>
          </div>
        ))}
      </dl>
    </Instrument>
  );
}
