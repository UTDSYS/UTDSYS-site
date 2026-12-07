"use client";

import { useEffect, useRef } from "react";
import Button from "@/components/ui/Button";
import content from "@/lib/content";

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Skip plays the rest of the ride by itself, quickly, then moves on to the
// next section: SKIP_MS for the whole ride, less if it was partway through.
const SKIP_MS = 1500;

/**
 * The home page: a scroll runway over a lit 3D loss surface. The canvas
 * sticks to the screen while the page scrolls; the camera rides one
 * optimizer down into the deepest valley, climbs out to show a run stuck in
 * a shallow one, then rises to a top-down contour map. No captions: like the
 * object in any good hero, the landscape is left to speak for itself. At the
 * end the wordmark returns over the dimmed map, and the frame scrolls away as
 * one block into Who we are (components/About.tsx).
 */
export default function LandscapeHero() {
  const { eyebrow, primary, paper, lede, landscapeNote, scrollCue, skipLabel, checkpointsHeading, checkpoints } = content.hero;
  const runway = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const stat = useRef<HTMLParagraphElement>(null);
  const note = useRef<HTMLParagraphElement>(null);
  const cue = useRef<HTMLDivElement>(null);
  const stages = useRef<HTMLDivElement>(null);
  const readout = useRef<HTMLDivElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const fade = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const stageRows = useRef<(HTMLLIElement | null)[]>([]);
  // set while Skip is playing the ride: where it started from, and when
  const skipping = useRef<{ from: number; start: number } | null>(null);

  // how far the page has scrolled through the ride (0 to 1)
  const scrolled = () => {
    const el = runway.current;
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    const span = r.height - window.innerHeight;
    return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
  };

  useEffect(() => {
    let disposed = false;
    let landscape: { dispose: () => void } | null = null;

    // the ride follows the scroll, unless Skip is playing it
    const progress = () => {
      const run = skipping.current;
      if (run) {
        const t = (performance.now() - run.start) / (SKIP_MS * (1 - run.from));
        if (t < 1.1) return run.from + (1 - run.from) * smooth(0, 1, t);
        // played out, with a beat on the map: on to the next section
        skipping.current = null;
        const about = document.getElementById("about");
        if (about) window.scrollTo({ top: about.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
        return 1;
      }
      return scrolled();
    };

    // Fade the opening copy with the camera's smoothed progress, not the raw scroll.
    const onFrame = (p: number, s: string) => {
      // At the end the map dims and the wordmark comes back over it as a
      // title card; then the stage lets go and the whole frame scrolls up
      // as one block, with Who we are following below.
      const end = smooth(0.8, 0.92, p);
      const intro = 1 - smooth(0, 0.05, p);
      const o = Math.max(intro, end);
      if (copy.current) {
        copy.current.style.opacity = String(o);
        // it leaves upward at the start and rises back into place at the end
        copy.current.style.transform = `translateY(${p < 0.5 ? (1 - intro) * -24 : (1 - end) * 24}px)`;
        copy.current.style.visibility = o < 0.01 ? "hidden" : "visible";
      }
      if (cue.current) cue.current.style.opacity = String(1 - smooth(0, 0.02, p));
      if (note.current) note.current.style.opacity = String(1 - smooth(0.02, 0.06, p));
      if (fade.current) fade.current.style.opacity = String(0.6 * end);
      // and its lower part runs out into the page, so the frame has no bottom edge as it leaves
      if (foot.current) foot.current.style.opacity = String(end);
      if (readout.current) readout.current.style.opacity = String(1 - end);
      if (skip.current) skip.current.style.opacity = String(1 - end);
      // the checkpoints take the wordmark's place while it is gone
      if (stages.current) stages.current.style.opacity = String(smooth(0.05, 0.09, p) * (1 - smooth(0.74, 0.8, p)));
      let current = 0;
      checkpoints.forEach((c, i) => {
        if (p >= c.from) current = i;
      });
      stageRows.current.forEach((row, i) => row?.toggleAttribute("data-current", i === current));
      if (s && stat.current) stat.current.textContent = s;
    };

    // three.js is loaded only on the client, after the page has painted.
    import("@/lib/landscape/scene").then(({ createLandscape }) => {
      if (disposed || !canvas.current) return;
      try {
        landscape = createLandscape(canvas.current, progress, onFrame);
      } catch {
        // No WebGL: the copy and the work below still work without the scene.
      }
    });
    return () => {
      disposed = true;
      landscape?.dispose();
    };
  }, [checkpoints]);

  return (
    <>
      <section ref={runway} className="landscape-runway relative h-[600svh] bg-[#050b1c] text-white">
        <div className="sticky top-0 h-svh overflow-hidden">
          <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 block h-full w-full" />
          {/* dims the map behind the title card at the end of the ride */}
          <div ref={fade} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] bg-[#050b1c] opacity-0" />
          <div
            ref={foot}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[55%] bg-gradient-to-b from-[#050b1c]/0 via-[#050b1c]/80 to-[#050b1c] opacity-0"
          />

          <div
            ref={copy}
            className="pointer-events-none absolute bottom-[clamp(32px,9vh,96px)] left-6 right-6 z-10 max-w-[40rem] sm:left-10 lg:left-[clamp(40px,5vw,80px)]"
          >
            {/* the headline: the AAAI-27 paper, featured at the top of Our work */}
            <a
              href="#paper"
              className="pointer-events-auto mb-6 inline-flex items-center gap-3 border border-white/20 bg-[#050b1c]/60 py-1.5 pl-1.5 pr-4 text-sm text-white/90 backdrop-blur-sm transition hover:border-white/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
            >
              <span className="bg-signal px-2 py-0.5 font-mono text-[0.75rem] uppercase tracking-[0.12em] text-white">
                {paper.badge}
              </span>
              <span>{paper.announcement}</span>
              <span aria-hidden="true">→</span>
            </a>
            <p className="font-display text-base font-semibold text-white/70">{eyebrow}</p>
            <h1 className="landscape-wordmark mt-4 font-display text-[clamp(4rem,10.5vw,10.5rem)] font-semibold leading-[0.86] tracking-[-0.015em]">
              Decision
              <br />
              Systems
            </h1>
            <p className="mt-6 max-w-[29rem] text-[1.0625rem] leading-relaxed text-white/80 sm:text-lg">{lede}</p>
            <div className="pointer-events-auto mt-7 flex flex-wrap gap-3">
              <Button href={primary.href} variant="signal" className="focus-visible:ring-offset-[#050b1c]">
                {primary.label}
              </Button>
              <Button href="#work" variant="outline-light" className="focus-visible:ring-offset-[#050b1c]">
                See the research
              </Button>
            </div>
          </div>


          <div
            ref={readout}
            className="pointer-events-none absolute right-6 top-24 z-10 text-right sm:top-auto sm:bottom-[clamp(32px,9vh,96px)] sm:right-10"
          >
            <p className="font-display text-[clamp(1.375rem,2.2vw,2rem)] italic text-white/90">θ ← θ − η∇L(θ)</p>
            <p ref={stat} className="mt-2 text-sm tabular-nums text-white/65">
              step 0
            </p>
            <p ref={note} className="mt-1 hidden max-w-[22rem] text-[0.8125rem] text-white/50 sm:block">
              {landscapeNote}
            </p>
          </div>

          {/* where the ride is: one line per checkpoint, the current one lit */}
          <div
            ref={stages}
            className="pointer-events-none absolute bottom-[clamp(32px,9vh,96px)] left-6 z-10 opacity-0 sm:left-10 lg:left-[clamp(40px,5vw,80px)]"
          >
            <p className="font-mono text-[0.75rem] uppercase tracking-[0.16em] text-white/55">{checkpointsHeading}</p>
            <ol className="mt-4 space-y-2.5">
              {checkpoints.map((c, i) => (
                <li
                  key={c.label}
                  ref={(el) => {
                    stageRows.current[i] = el;
                  }}
                  className="landscape-stage grid grid-cols-[0.5rem_7.5rem_minmax(0,1fr)] items-baseline gap-x-3 text-white/45 transition-colors duration-300"
                >
                  <span aria-hidden="true" className="landscape-stage-mark h-2 w-2 translate-y-[-1px] bg-white/25 transition-colors duration-300" />
                  <span className="font-mono text-[0.8125rem] uppercase tracking-[0.12em]">{c.label}</span>
                  <span className="text-sm">{c.note}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* the one instruction on the page: scroll, and the camera follows the ball down */}
          <div
            ref={cue}
            className="pointer-events-none absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 sm:flex"
          >
            <span className="font-mono text-[0.75rem] uppercase tracking-[0.16em] text-white/75">{scrollCue}</span>
            <span aria-hidden="true" className="landscape-cue h-10 w-px" />
          </div>

          {/* for anyone who doesn't want to scroll it: the rest plays by itself, quickly */}
          <button
            ref={skip}
            type="button"
            onClick={() => {
              if (!skipping.current) skipping.current = { from: scrolled(), start: performance.now() };
            }}
            className="absolute bottom-4 right-4 z-20 px-3 py-2 font-mono text-[0.75rem] uppercase tracking-[0.16em] text-white/65 transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal sm:right-7"
          >
            {skipLabel} ↓
          </button>
        </div>
      </section>

    </>
  );
}
