"use client";

import { useCallback, useEffect, useState } from "react";

/** The splash holds at least this long, and until the page and its fonts are ready. */
const SPLASH_MIN_MS = 1200;
/** ...but never longer than this, even on a slow connection. */
const SPLASH_MAX_MS = 3500;

/** Set once the splash has played, so client-side returns to the home page skip it. */
let splashPlayed = false;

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
 * The title stack of a title card: bold capitals (a condensed serif in Manga,
 * Helvetica in Retro Anime), left aligned, tight leading; a small Helvetica
 * line above and the data line below.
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

/**
 * A full-screen title card: ink ground, the stack at left, a held frame, a hard
 * cut out. Any click or key skips it. Decorative: the page names itself.
 */
function TitleCard({ children, onDone }: { children: React.ReactNode; onDone: () => void }) {
  useEffect(() => {
    const skip = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
      onDone();
    };
    // Capture so a skipping key (Escape included) doesn't also act on the page underneath.
    window.addEventListener("keydown", skip, true);
    return () => window.removeEventListener("keydown", skip, true);
  }, [onDone]);

  return (
    <div
      aria-hidden
      onPointerDown={onDone}
      className="title-card-ground fixed inset-0 z-[9500] flex flex-col items-start justify-center px-[8vw]"
      style={{ background: "var(--ink)", color: "var(--paper)" }}
    >
      {children}
    </div>
  );
}

/**
 * The splash on first load, set like a broadcast title card: the role in the
 * title face, the name huge under it, then the episode line in bold Helvetica.
 * It shows from the first paint (rendered on the server), holds until the page
 * and its fonts are ready (between SPLASH_MIN_MS and SPLASH_MAX_MS), then cuts
 * to the site. Once per visit; a click or key skips it. A still frame with no
 * animation, so it also shows when motion is paused.
 */
export function Splash({ role, name, episode }: { role: string; name: string; episode: string }) {
  const [on, setOn] = useState(() => !splashPlayed);
  const end = useCallback(() => {
    splashPlayed = true;
    setOn(false);
  }, []);

  useEffect(() => {
    if (!on) return;
    const started = performance.now();
    const loaded = new Promise<void>((resolve) => {
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", () => resolve(), { once: true });
    });
    let cancelled = false;
    Promise.all([loaded, document.fonts?.ready]).then(() => {
      const wait = Math.max(0, SPLASH_MIN_MS - (performance.now() - started));
      window.setTimeout(() => !cancelled && end(), wait);
    });
    const cap = window.setTimeout(end, SPLASH_MAX_MS);
    return () => {
      cancelled = true;
      window.clearTimeout(cap);
    };
  }, [on, end]);

  if (!on) return null;
  return (
    <TitleCard onDone={end}>
      <p className="font-display text-[clamp(2rem,5.5vw,4.5rem)] font-bold leading-[0.95]">{role}</p>
      <p
        className="title-print font-display text-[clamp(4rem,12vw,10rem)] font-bold uppercase leading-[0.88]"
        style={{ overflowWrap: "anywhere" }}
      >
        {name}
      </p>
      <p
        className="mt-3 text-[clamp(1.25rem,2.6vw,2.125rem)] font-bold leading-none"
        style={{ fontFamily: "var(--font-title)" }}
      >
        {episode}
      </p>
    </TitleCard>
  );
}
