import type { ReactNode } from "react";
import { ExternalIcon } from "./Icons";

export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-ink-700 px-3 py-1 text-xs font-medium text-cream">
      {children}
    </span>
  );
}

export function SubHeading({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h3 id={id} className="font-display text-lg font-bold text-cream">
      {children}
    </h3>
  );
}

export function Eyebrow({ children, color }: { children: ReactNode; color?: string }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: color ?? "#c9c3d8" }}>
      {children}
    </p>
  );
}

export function ExternalLink({
  href,
  children,
  primary = false,
}: {
  href: string;
  children: ReactNode;
  primary?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={
        primary
          ? "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-rickshaw px-4 text-sm font-semibold text-ink-900 hover:bg-rickshaw-light"
          : "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-cream/25 px-4 text-sm font-semibold text-cream hover:border-cream/50 hover:bg-cream/5"
      }
    >
      {children}
      <ExternalIcon size={14} />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
