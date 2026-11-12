import content from "@/lib/content";

const { about } = content.hero;

/**
 * "Who we are" on the home page: one large statement across the full width.
 */
export default function About() {
  return (
    <section id="about" aria-labelledby="about-heading" className="bg-offwhite px-6 pt-24 text-ink sm:px-10 sm:pt-32">
      <div className="mx-auto max-w-6xl border-t border-white/15 pt-10">
        <h2 id="about-heading" className="font-mono text-[0.75rem] uppercase tracking-[0.1em] text-navy/55">
          {about.heading}
        </h2>
        <p className="mt-6 font-display text-[clamp(1.875rem,3.6vw,3.25rem)] font-semibold leading-[1.12] tracking-[-0.012em]">
          {about.statement}
        </p>
      </div>
    </section>
  );
}
