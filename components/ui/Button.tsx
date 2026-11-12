import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "secondary" | "signal" | "deep" | "outline-light";

const base =
  "inline-flex items-center justify-center rounded-full px-7 py-3 text-sm font-medium tracking-tight transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal focus-visible:ring-offset-2 focus-visible:ring-offset-offwhite disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-offwhite hover:bg-signal hover:text-white",
  secondary:
    "border border-navy/25 text-navy hover:border-signal hover:text-signal-soft",
  signal: "bg-signal text-white hover:brightness-110",
  deep: "bg-signal-deep text-white hover:bg-signal",
  // for navy grounds
  "outline-light": "border border-white/35 text-white hover:border-white",
};

type Props = {
  variant?: Variant;
  href?: string;
  children: React.ReactNode;
  className?: string;
} & Omit<ComponentProps<"button">, "className" | "children">;

/** Shared CTA. Renders a Link when `href` is given (a new-tab anchor for
 *  external URLs), a button otherwise. */
export default function Button({
  variant = "primary",
  href,
  children,
  className = "",
  ...rest
}: Props) {
  const cls = `${base} ${variants[variant]} ${className}`;
  if (href && /^https?:/.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    );
  }
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button className={cls} {...rest}>
      {children}
    </button>
  );
}
