import type { ReactNode } from "react";

/**
 * Shared pieces inside windows. They read colours from the window's own tokens,
 * so the same markup prints black on the white caption box in Manga and light on
 * the dark gel sheet in Retro Anime.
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

/** A missing picture, drawn for the mode (screentone in Manga, a soft card in Retro Anime). */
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

/**
 * Ordered-dither filters: a 4x4 Bayer matrix in 1px cells, dithering between a
 * few printed tones (ink, two greys, paper) rather than pure black and white, so
 * a picture still reads as a printed comic halftone but faces and edges hold up.
 * `.dither` in globals.css picks the filter for the mode. Rendered once.
 */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const CELL = 1;
const BAYER_TILE = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${4 * CELL}" height="${4 * CELL}" shape-rendering="crispEdges">${BAYER.map((m, i) => {
    const v = Math.round(((m + 0.5) / 16) * 255);
    return `<rect x="${(i % 4) * CELL}" y="${Math.floor(i / 4) * CELL}" width="${CELL}" height="${CELL}" fill="rgb(${v},${v},${v})"/>`;
  }).join("")}</svg>`,
)}`;
/** Tones from dark to light; the dither spreads between neighbouring tones. */
const TONES: Record<string, string[]> = {
  "dither-ink": ["#000000", "#4b4a47", "#a4a29d", "#f3f1ec"],
};
const channel = (hex: string, i: number) => (parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255).toFixed(3);

export function DitherFilters() {
  return (
    <svg aria-hidden width="0" height="0" style={{ position: "absolute" }}>
      {Object.entries(TONES).map(([id, tones]) => {
        // Each step between tones gets one full sweep of the Bayer pattern.
        const step = 1 / (tones.length - 1);
        return (
          <filter key={id} id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0.23 0.77 0.08 0 -0.04  0.23 0.77 0.08 0 -0.04  0.23 0.77 0.08 0 -0.04  0 0 0 1 0"
              result="grey"
            />
            <feImage href={BAYER_TILE} x="0" y="0" width={4 * CELL} height={4 * CELL} result="cell" />
            <feTile in="cell" result="bayer" />
            <feComposite in="grey" in2="bayer" operator="arithmetic" k2="1" k3={step} k4={-step / 2} result="lit" />
            <feComponentTransfer in="lit">
              {(["R", "G", "B"] as const).map((c, i) => {
                const Func = `feFunc${c}` as "feFuncR";
                return <Func key={c} type="discrete" tableValues={tones.map((t) => channel(t, i)).join(" ")} />;
              })}
              <feFuncA type="discrete" tableValues="1" />
            </feComponentTransfer>
          </filter>
        );
      })}
    </svg>
  );
}
