"use client";

interface TitleStackProps {
  /** The small line above the title (the "series" line); its words share one line. */
  kicker?: string[];
  /** The title; it wraps at its natural width. */
  title: string;
  /** Mono data under the title: index, counts, facts. */
  data?: string[];
  /** Heading level for the title when the stack is real page content. */
  as?: "h1" | "p";
  /** Smaller title scale, for headers that sit above long content. */
  size?: "card" | "header";
}

/**
 * The title stack of a title card: the title set large and tight, left aligned,
 * with a small line above and the data line below.
 */
export function TitleStack({ kicker, title, data, as: Title = "p", size = "card" }: TitleStackProps) {
  return (
    <div>
      {kicker && kicker.length > 0 && (
        <p
          aria-hidden={Title === "p" || undefined}
          className="mb-2 text-[clamp(1rem,1.8vw,1.375rem)] font-bold uppercase leading-none tracking-[-0.01em]"
          style={{ fontFamily: "var(--font-title)" }}
        >
          {kicker.join(" ")}
        </p>
      )}
      <Title
        className={`title-print font-display font-bold uppercase leading-[0.88] tracking-[-0.035em] ${
          size === "card" ? "text-[clamp(4rem,12vw,10rem)]" : "text-[clamp(3rem,8vw,6.5rem)]"
        }`}
        style={{ overflowWrap: "anywhere", textWrap: "balance" }}
      >
        {title}
      </Title>
      {data && data.length > 0 && (
        <p
          className="mt-4 text-[clamp(1.0625rem,1.6vw,1.3125rem)] italic leading-snug tabular-nums"
          style={{ color: "var(--signal)", fontFamily: "var(--font-newsreader), Georgia, serif" }}
        >
          {data.join("  ·  ")}
        </p>
      )}
    </div>
  );
}
