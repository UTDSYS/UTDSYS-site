"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import content from "@/lib/content";
import Image from "next/image";

/**
 * Fixed site nav, the same on every page: a translucent bar over the dark
 * ground, so any page is one click from any other.
 *
 * Desktop shows the links inline; below lg they collapse behind a menu
 * toggle so the links + wordmark never overflow a narrow viewport.
 */
export default function Nav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // A section stays lit on its sub-pages, e.g. a single research report.
  const inSection = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  // Close the menu when Escape is pressed. (Tapping a link closes it via the
  // link's own onClick.)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <nav className="site-nav fixed inset-x-0 top-0 z-30 border-b border-white/10 bg-offwhite/75 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 sm:py-5">
        <Link
          href="/"
          // on the home page itself, go back to the very top: the start of the ride
          onClick={(e) => {
            if (pathname !== "/") return;
            e.preventDefault();
            setOpen(false);
            window.scrollTo({ top: 0, behavior: "instant" });
          }}
          className="flex items-center gap-3 font-display text-lg font-semibold tracking-tight text-ink transition hover:text-signal-soft"
        >
          <Image src="/logo.png" alt="" width={40} height={40} priority className="h-10 w-10 shrink-0" />
          {content.brand.name}
        </Link>

        {/* Desktop links */}
        <div className="nav-links hidden items-center gap-8 lg:flex">
          {content.nav.links.map((l) =>
            "cta" in l ? (
              <Link
                key={l.label}
                href={l.href}
                aria-current={pathname === l.href ? "page" : undefined}
                className="nav-cta rounded-full bg-signal-deep px-4 py-2 font-mono text-[0.8rem] uppercase tracking-[0.08em] text-white shadow-[0_6px_20px_-6px_rgb(29_63_184/0.6)] transition hover:bg-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              >
                {l.label}
              </Link>
            ) : (
              <Link
                key={l.label}
                href={l.href}
                className={`font-mono text-[0.8rem] uppercase tracking-[0.08em] transition hover:text-signal-soft ${
                  inSection(l.href) ? "text-signal-soft" : "text-navy/70"
                }`}
              >
                {l.label}
              </Link>
            ),
          )}
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="relative z-30 flex h-9 w-9 items-center justify-center rounded-full text-ink transition hover:text-signal-soft lg:hidden"
        >
          <span className="sr-only">Menu</span>
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <line
              x1="2"
              x2="18"
              y1={open ? "10" : "6"}
              y2={open ? "10" : "6"}
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="origin-center transition-transform duration-300"
              style={{ transform: open ? "rotate(45deg)" : "none" }}
            />
            <line
              x1="2"
              x2="18"
              y1="14"
              y2="14"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              className="origin-center transition-transform duration-300"
              style={{
                transform: open ? "translateY(-4px) rotate(-45deg)" : "none",
              }}
            />
          </svg>
        </button>
      </div>

      {/* Mobile dropdown panel */}
      <div
        className={`overflow-hidden border-white/10 lg:hidden ${open ? "border-t" : ""}`}
        style={{
          maxHeight: open ? "24rem" : "0",
          transition: "max-height 0.35s cubic-bezier(0.22,0.7,0.24,1)",
        }}
      >
        <div className="flex flex-col px-6 py-2">
          {content.nav.links.map((l) =>
            "cta" in l ? (
              <Link
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className="my-3 rounded-full bg-signal-deep py-3 text-center font-mono text-xs uppercase tracking-[0.08em] text-white transition hover:bg-signal"
              >
                {l.label}
              </Link>
            ) : (
              <Link
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`border-b border-navy/5 py-3.5 font-mono text-xs uppercase tracking-[0.08em] transition hover:text-signal-soft ${
                  inSection(l.href) ? "text-signal-soft" : "text-navy/70"
                }`}
              >
                {l.label}
              </Link>
            ),
          )}
        </div>
      </div>
    </nav>
  );
}
