import type { ReactNode } from "react";

/**
 * Shared pieces inside surfaces. They read colours from the surface's own
 * tokens, so the same markup works on paper and on a dark screen.
 */

const LABEL = "font-mono text-[10px] font-medium uppercase tracking-[0.08em]";

/** An outlined screen region with its label set into the top rule, top left. */
export function TermBox({
  label,
  labelAs: Label = "span",
  children,
  className = "",
}: {
  label: string;
  labelAs?: "span" | "h2" | "h3";
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`relative border px-4 pb-4 pt-5 ${className}`} style={{ borderColor: "var(--paper-faint)" }}>
      <Label
        className={`absolute -top-[0.6em] left-3 px-1.5 leading-none ${LABEL}`}
        style={{ background: "var(--bg-app)", color: "var(--text-secondary)" }}
      >
        {label}
      </Label>
      {children}
    </section>
  );
}

/** A label and value joined by a dotted leader: ROLE ........ UX DESIGNER. */
export function FieldRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline gap-2 py-1.5">
      <dt className={`shrink-0 ${LABEL} text-[11px]`} style={{ color: "var(--text-tertiary)" }}>
        {label}
      </dt>
      <span aria-hidden className="min-w-4 flex-1 border-b border-dotted" style={{ borderColor: "var(--paper-faint)" }} />
      <dd className="min-w-0 text-right">{children}</dd>
    </div>
  );
}

/** A missing picture: a soft card with a caption. */
export function ImagePlaceholder({ label = "No image", className = "" }: { label?: string; className?: string }) {
  return (
    <div className={`img-placeholder ${className}`}>
      <span className="img-placeholder-label">{label}</span>
    </div>
  );
}

/** A keyboard-menu index: [01]. */
export function MenuIndex({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span aria-hidden className={`shrink-0 font-mono text-[11px] font-medium tabular-nums ${className}`} style={{ color: "var(--text-tertiary)" }}>
      [{String(n).padStart(2, "0")}]
    </span>
  );
}
