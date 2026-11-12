"use client";

import { useMemo, useRef, useState } from "react";
import { Instrument, Toggle } from "@/components/showcase/Showcase";
import data from "@/lib/data/robust-portfolios-etf.json";

type View = "growth" | "decline";
// Decline first: falling less is the study's finding
const VIEWS = [
  { id: "decline", label: "Decline" },
  { id: "growth", label: "Growth" },
] as const;

// Robust in the group's blue; the two simple alternatives in white, one dashed.
const STYLE: Record<string, { stroke: string; dash?: string; width: number }> =
  {
    Robust: { stroke: "#5b7cff", width: 2.2 },
    "Equal weighting": { stroke: "rgba(255,255,255,0.78)", width: 1.4 },
    "Lowest volatility": {
      stroke: "rgba(255,255,255,0.4)",
      dash: "4 4",
      width: 1.2,
    },
  };

const W = 600;
const H = 260;
const PAD = { t: 10, r: 6, b: 6, l: 6 };

const monthFmt = new Intl.DateTimeFormat("en-CA", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const [y0, m0] = data.start.split("-").map(Number);
const monthAt = (i: number) =>
  monthFmt.format(new Date(Date.UTC(y0, m0 - 1 + i, 1)));

type Market = {
  name: string;
  period: string;
  rows: {
    name: string;
    vol: string;
    maxdd: string;
    sharpe: string;
    ratio: number;
    ci: number[] | null;
  }[];
};

/**
 * The robust portfolios instrument: each portfolio's decline from its previous
 * high over 22 years of backtests in nine sector ETFs, or growth of $10,000.
 * Hover (or drag on a phone) to read any month.
 */
export default function RobustInstrument({ market }: { market: Market }) {
  const [view, setView] = useState<View>("decline");
  const [hover, setHover] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const n = data.series[0].values.length;

  const series = useMemo(
    () =>
      data.series.map((s) => {
        let peak = -Infinity;
        const decline = s.values.map((v) => {
          peak = Math.max(peak, v);
          return v / peak - 1;
        });
        return { name: s.name, growth: s.values, decline };
      }),
    [],
  );

  // growth on a log scale, so a 10% move looks the same in 2005 and in 2025
  const { ys, ticks } = useMemo(() => {
    const all = series.flatMap((s) => s[view]);
    if (view === "growth") {
      const lo = Math.log(Math.min(...all) * 0.95);
      const hi = Math.log(Math.max(...all) * 1.05);
      const y = (v: number) =>
        PAD.t + (1 - (Math.log(v) - lo) / (hi - lo)) * (H - PAD.t - PAD.b);
      return {
        ys: y,
        ticks: [1, 2, 4, 8].map((v) => ({ y: y(v), label: `$${v * 10}k` })),
      };
    }
    const lo = Math.min(...all) * 1.08;
    const y = (v: number) => PAD.t + (v / lo) * (H - PAD.t - PAD.b);
    return {
      ys: y,
      ticks: [0, -0.2, -0.4].map((v) => ({
        y: y(v),
        label: `${Math.round(v * 100)}%`,
      })),
    };
  }, [series, view]);
  const xs = (i: number) => PAD.l + (i / (n - 1)) * (W - PAD.l - PAD.r);

  const paths = series.map((s) => ({
    name: s.name,
    d: s[view]
      .map((v, i) => `${i ? "L" : "M"}${xs(i).toFixed(1)},${ys(v).toFixed(1)}`)
      .join(""),
  }));

  const pick = (clientX: number) => {
    const r = svg.current?.getBoundingClientRect();
    if (!r) return;
    const f = (clientX - r.left) / r.width;
    setHover(
      Math.max(
        0,
        Math.min(
          n - 1,
          Math.round(((f * W - PAD.l) / (W - PAD.l - PAD.r)) * (n - 1)),
        ),
      ),
    );
  };
  // at rest the readout sits where the comparison is clearest: the worst month
  // for equal weighting in the Decline view, the latest month in Growth
  const worst = useMemo(() => {
    const ew = series.find((x) => x.name === "Equal weighting")!.decline;
    return ew.indexOf(Math.min(...ew));
  }, [series]);
  const at = hover ?? (view === "decline" ? worst : n - 1);
  const read = (v: number) =>
    view === "growth" ? `$${(v * 10).toFixed(1)}k` : `${(v * 100).toFixed(1)}%`;

  const robust = market.rows.find((r) => r.name === "Robust")!;
  const equal = market.rows.find((r) => r.name === "Equal weighting")!;
  const order = ["Robust", "Equal weighting", "Lowest volatility"];

  return (
    <Instrument
      top={`${market.name} · ${market.period}`}
      controls={
        <Toggle label="Chart" options={VIEWS} value={view} onChange={setView} />
      }
      bottom="Volatility, robust ÷ equal weighting"
      formula={
        <>
          σ<sub>R</sub> / σ<sub>EW</sub> = {robust.ratio.toFixed(3)}{" "}
          <span className="not-italic text-white/55">
            [{robust.ci?.[0].toFixed(2)}, {robust.ci?.[1].toFixed(2)}]
          </span>
        </>
      }
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-sm">
        <span className="font-mono text-[0.75rem] uppercase tracking-[0.1em] text-white/55">
          {view === "growth"
            ? "Growth of $10,000"
            : "Decline from previous high"}{" "}
          · {monthAt(at)}
        </span>
        <span className="flex flex-wrap gap-x-5 gap-y-1">
          {order.map((name) => {
            const s = series.find((x) => x.name === name)!;
            return (
              <span
                key={name}
                className="inline-flex items-center gap-2 tabular-nums"
              >
                <svg width="16" height="6" aria-hidden="true">
                  <line
                    x1="0"
                    x2="16"
                    y1="3"
                    y2="3"
                    stroke={STYLE[name].stroke}
                    strokeWidth="2"
                    strokeDasharray={STYLE[name].dash}
                  />
                </svg>
                <span className="text-white/60">{name}</span>
                <span className="text-white">{read(s[view][at])}</span>
              </span>
            );
          })}
        </span>
      </div>

      <div className="relative mt-4 pl-11">
        {/* axis values as text beside the plot, so they stay legible at any width */}
        {ticks.map((t) => (
          <span
            key={t.label}
            className="absolute left-0 -translate-y-1/2 text-[0.7rem] tabular-nums text-white/45"
            style={{ top: `${(t.y / H) * 100}%` }}
          >
            {t.label}
          </span>
        ))}
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full touch-pan-y select-none"
          role="img"
          aria-label={`Backtested ${view === "growth" ? "growth of $10,000" : "decline from previous high"} for the robust, equal-weighted and lowest-volatility portfolios, ${market.period}.`}
          onPointerMove={(e) => pick(e.clientX)}
          onPointerDown={(e) => pick(e.clientX)}
          onPointerLeave={() => setHover(null)}
        >
          {ticks.map((t) => (
            <line
              key={t.label}
              x1={PAD.l}
              x2={W - PAD.r}
              y1={t.y}
              y2={t.y}
              stroke="rgba(255,255,255,0.09)"
              strokeDasharray="2 4"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {[...paths].reverse().map((p) => (
            <path
              key={p.name}
              d={p.d}
              fill="none"
              stroke={STYLE[p.name].stroke}
              strokeWidth={STYLE[p.name].width}
              strokeDasharray={STYLE[p.name].dash}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <line
            x1={xs(at)}
            x2={xs(at)}
            y1={PAD.t}
            y2={H - PAD.b}
            stroke="rgba(255,255,255,0.35)"
            vectorEffect="non-scaling-stroke"
          />
          <circle
            cx={xs(at)}
            cy={ys(series[0][view][at])}
            r="4"
            fill="#5b7cff"
            stroke="#050b1c"
            strokeWidth="2"
          />
        </svg>
        <div className="mt-2 flex justify-between text-[0.7rem] text-white/45">
          {[0, Math.round((n - 1) / 2), n - 1].map((i) => (
            <span key={i}>{monthAt(i)}</span>
          ))}
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-white/10 pt-5">
        {[
          { k: "Volatility", r: robust.vol, e: equal.vol },
          { k: "Largest decline", r: robust.maxdd, e: equal.maxdd },
          { k: "Sharpe ratio", r: robust.sharpe, e: equal.sharpe },
        ].map((m) => (
          <div key={m.k}>
            <dt className="font-mono text-[0.7rem] uppercase tracking-[0.1em] text-white/50">
              {m.k}
            </dt>
            <dd className="mt-1.5 font-display text-2xl font-semibold tabular-nums text-white">
              {m.r}
            </dd>
            <dd className="text-xs tabular-nums text-white/50">
              vs {m.e} equal
            </dd>
          </div>
        ))}
      </dl>
    </Instrument>
  );
}
