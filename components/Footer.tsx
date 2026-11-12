import Image from "next/image";
import Link from "next/link";
import content from "@/lib/content";

const { brand, nav, footer, contactPage } = content;
const label = "font-mono text-[0.75rem] uppercase tracking-[0.1em] text-navy/55";

/**
 * Site-wide footer: the group's name and line on the left, every page and
 * every channel on the right, and the note that this is student research.
 */
export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-offwhite text-ink">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 pb-10 pt-16 sm:pt-20 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-3 font-display text-lg font-semibold tracking-tight transition hover:text-signal-soft"
          >
            <Image src="/logo.png" alt="" width={40} height={40} className="h-10 w-10 shrink-0" />
            {brand.name}
          </Link>
          <p className="mt-5 max-w-[22rem] font-display text-2xl font-semibold leading-snug tracking-[-0.01em] text-balance">
            {brand.full}
          </p>
          <p className="mt-3 max-w-[22rem] text-base text-navy/65">{footer.line}</p>
        </div>

        <nav aria-label="Footer">
          <h2 className={label}>{footer.pagesHeading}</h2>
          <ul className="mt-5 space-y-3">
            <li>
              <Link href="/" className="text-base text-navy/85 transition hover:text-signal-soft">
                Home
              </Link>
            </li>
            {nav.links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-base text-navy/85 transition hover:text-signal-soft">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className={label}>{footer.reachHeading}</h2>
          <ul className="mt-5 space-y-3">
            {contactPage.channels.map((c) => (
              <li key={c.label} className="flex flex-wrap items-baseline gap-x-3">
                <span className="w-20 text-sm text-navy/50">{c.label}</span>
                <a
                  href={c.href}
                  {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="break-all text-base text-navy/85 transition hover:text-signal-soft"
                >
                  {c.value}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-x-8 gap-y-2 border-t border-white/10 px-6 py-6 text-sm text-navy/50">
        <span>© {new Date().getFullYear()} {brand.full}</span>
        <span>{footer.note}</span>
      </div>
    </footer>
  );
}
