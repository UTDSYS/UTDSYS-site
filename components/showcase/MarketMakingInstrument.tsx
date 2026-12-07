"use client";

import { useState } from "react";
import { Instrument, Toggle } from "@/components/showcase/Showcase";
import content from "@/lib/content";

const { models, pnl } = content.quantResearch.marketMaking;
type Strategy = (typeof pnl)[number]["name"];
const OPTIONS = pnl.map((p) => ({ id: p.name, label: p.name }));

// one scale for every strategy, so switching shows the sizes honestly
const MAX = Math.max(...pnl.flatMap((p) => p.values.map(Math.abs)));
const money = (v: number) => `${v < 0 ? "−" : "+"}$${Math.abs(v).toFixed(1)}k`;

/**
 * The market-making instrument: one strategy's profit per day under four
 * execution models, as bars either side of zero. Only the execution model
 * changes, and the sign of the result goes with it.
 */
export default function MarketMakingInstrument() {
  const [name, setName] = useState<Strategy>("Ladder d2");
  const strategy = pnl.find((p) => p.name === name)!;

  return (
    <Instrument
      top="ES futures · P&L per day"
      controls={
        <Toggle
          options={OPTIONS}
          value={name}
          onChange={setName}
          label="Strategy"
        />
      }
      bottom={`${strategy.label} · 27 training days`}
      formula="same strategy, four fill rules"
    >
      <ul
        className="space-y-5"
        aria-label={`${strategy.label}: profit per day under each execution model`}
      >
        {models.map((m, i) => {
          const v = strategy.values[i];
          const w = (Math.abs(v) / MAX) * 50;
          return (
            <li key={m.id}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-mono text-[0.75rem] uppercase tracking-[0.1em] text-white/80">
                  {m.name}
                </span>
                <span
                  className={`font-display text-xl font-semibold tabular-nums ${v < 0 ? "text-white/70" : "text-[#a9bbff]"}`}
                >
                  {money(v)}
                </span>
              </div>
              <div className="relative mt-2 h-3 bg-white/[0.04]">
                <span
                  aria-hidden="true"
                  className="absolute inset-y-[-4px] left-1/2 w-px bg-white/35"
                />
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 transition-all duration-500 ${v < 0 ? "bg-white/40" : "bg-[#5b7cff]"}`}
                  style={
                    v < 0
                      ? { right: "50%", width: `${w}%` }
                      : { left: "50%", width: `${w}%` }
                  }
                />
              </div>
              <p className="mt-1.5 text-xs text-white/45">{m.note}</p>
            </li>
          );
        })}
      </ul>
      <div className="mt-4 flex justify-between text-[0.7rem] text-white/40">
        <span>Loses</span>
        <span>0</span>
        <span>Makes</span>
      </div>
    </Instrument>
  );
}
