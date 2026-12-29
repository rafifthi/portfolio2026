import type { ReactNode } from "react";

/** Shared pieces inside windows, after macOS System Settings: titled groups of rows. */

/** A titled group: the heading above, its rows on a soft panel. */
export function TermBox({
  label,
  labelAs: Label = "h2",
  children,
  className = "",
}: {
  label: string;
  labelAs?: "span" | "h2" | "h3";
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={className}>
      <Label className="mb-2 block text-[13px] font-semibold">{label}</Label>
      <div className="rounded-[10px] px-4 py-3" style={{ background: "var(--bg-card)" }}>
        {children}
      </div>
    </section>
  );
}

/** One settings row: the name on the left, its value on the right. */
export function FieldRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b py-2.5 text-[13px] first:pt-0.5 last:border-b-0 last:pb-0.5" style={{ borderColor: "var(--border-subtle)" }}>
      <dt className="shrink-0">{label}</dt>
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
