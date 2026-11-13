"use client";

import { useEffect, useRef } from "react";
import content from "@/lib/content";

const { about } = content.hero;

/**
 * "Who we are" on the home page: one large statement across the full width.
 * It follows the landscape ride once the ride's last frame has scrolled away,
 * and the statement brightens from dim to full as it rises into view.
 */
export default function About() {
  const statement = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = statement.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      // dim while its top is low on the screen, full by the time it is mid-screen
      const t = Math.min(1, Math.max(0, (0.9 - el.getBoundingClientRect().top / window.innerHeight) / 0.35));
      el.style.opacity = String(0.25 + 0.75 * t * t * (3 - 2 * t));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section id="about" aria-labelledby="about-heading" className="relative z-10 px-6 pt-16 text-ink sm:px-10 sm:pt-24">
      <div className="mx-auto max-w-6xl">
        <h2 id="about-heading" className="font-mono text-[0.75rem] uppercase tracking-[0.1em] text-navy/55">
          {about.heading}
        </h2>
        <p
          ref={statement}
          className="mt-6 font-display text-[clamp(1.875rem,3.6vw,3.25rem)] font-semibold leading-[1.12] tracking-[-0.012em]"
        >
          {about.statement}
        </p>
      </div>
    </section>
  );
}
