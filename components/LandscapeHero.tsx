"use client";

import { useEffect, useRef } from "react";
import Button from "@/components/ui/Button";
import content from "@/lib/content";

// The ride plays once on load: a beat on the opening shot, then the move in,
// the descent and the rise to the map, ending there.
const HOLD_MS = 1200;
const RIDE_MS = 14000;

/**
 * The home page's first screen: a matte 3D loss surface behind the wordmark.
 * On load the camera follows one optimizer down into the deepest valley,
 * then rises to a top-down contour map, playing by itself (RIDE_MS) while
 * the copy stays put. No captions: like the object in any good hero, the
 * landscape is left to speak for itself. Reduced motion keeps the opening
 * shot. The page scrolls on to who we are and the work below.
 */
export default function LandscapeHero() {
  const { eyebrow, primary, lede, landscapeNote, scrollCue } = content.hero;
  const canvas = useRef<HTMLCanvasElement>(null);
  const stat = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    let disposed = false;
    let landscape: { dispose: () => void } | null = null;

    // the ride's progress is time since the scene started, not scroll
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let started = 0;
    const progress = () => {
      if (reduce) return 0;
      if (!started) started = performance.now();
      return Math.min(1, Math.max(0, (performance.now() - started - HOLD_MS) / RIDE_MS));
    };

    const onFrame = (_p: number, s: string) => {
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
  }, []);

  return (
    <section className="relative h-svh overflow-hidden bg-[#050b1c] text-white">
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 block h-full w-full" />

      <div className="pointer-events-none absolute bottom-[clamp(32px,9vh,96px)] left-6 right-6 z-10 max-w-[40rem] sm:left-10 lg:left-[clamp(40px,5vw,80px)]">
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

      <div className="pointer-events-none absolute right-6 top-24 z-10 text-right sm:top-auto sm:bottom-[clamp(32px,9vh,96px)] sm:right-10">
        <p className="font-display text-[clamp(1.375rem,2.2vw,2rem)] italic text-white/90">θ ← θ − η∇L(θ)</p>
        <p ref={stat} className="mt-2 text-sm tabular-nums text-white/65">
          step 0
        </p>
        <p className="mt-1 hidden max-w-[22rem] text-[0.8125rem] text-white/50 sm:block">{landscapeNote}</p>
      </div>

      {/* there is more below the ride */}
      <div className="pointer-events-none absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 sm:flex">
        <span className="font-mono text-[0.75rem] uppercase tracking-[0.16em] text-white/75">{scrollCue}</span>
        <span aria-hidden="true" className="landscape-cue h-10 w-px" />
      </div>
    </section>
  );
}
