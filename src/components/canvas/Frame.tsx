"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { useTheme } from "@/components/ThemeProvider";
import { siteConfig, siteLinks } from "@/lib/site";

export const FRAME_TOP = 56;
export const FRAME_BOTTOM = 48;

const SOCIALS = [
  { label: "LinkedIn", href: siteLinks.linkedin },
  { label: "GitHub", href: siteLinks.github },
  { label: "Email", href: siteLinks.email },
];

function ControlButton({
  label,
  pressed,
  onClick,
  icon,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  icon: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      className="ink-control flex size-8 items-center justify-center"
    >
      <Icon name={icon} size={16} />
    </button>
  );
}

/** Name, socials and the three sky controls. The name always returns home. */
export function TopFrame({ onHome, hidden }: { onHome: () => void; hidden?: boolean }) {
  const { motionPaused, setMotionPaused, mode, setMode } = useTheme();
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const sync = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.().catch(() => {});
  };

  return (
    <header
      className="top-frame pointer-events-none fixed inset-x-0 top-0 z-30 grid grid-cols-[1fr_auto_1fr] items-center px-3 sm:px-5"
      style={{ height: FRAME_TOP, opacity: hidden ? 0 : 1, transition: hidden ? "opacity var(--dur-slow) ease, visibility 0s linear var(--dur-slow)" : "opacity var(--dur-slow) ease", visibility: hidden ? "hidden" : "visible" }}
    >
      <nav aria-label="Elsewhere" className="pointer-events-auto hidden items-center gap-5 font-mono text-[11px] font-medium uppercase tracking-[0.04em] sm:flex">
        {SOCIALS.map((social) => (
          <a
            key={social.label}
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors duration-150 hover:text-[var(--text-primary)]"
            style={{ color: "var(--text-secondary)" }}
          >
            {social.label}
          </a>
        ))}
      </nav>
      <span className="sm:hidden" />

      <button
        type="button"
        onClick={onHome}
        className="pointer-events-auto font-display text-[20px] font-bold uppercase leading-none tracking-[-0.01em]"
        style={{ color: "var(--text-primary)" }}
        aria-label={`${siteConfig.name}, back to the start`}
      >
        {siteConfig.name}
      </button>

      <div className="pointer-events-auto flex items-center justify-end gap-1.5">
        {/* Manga (ink, two values) or Retro Anime (painted); pressed means Retro Anime. */}
        <ControlButton
          label="Retro anime colours"
          icon="Palette"
          pressed={mode === "anime"}
          onClick={() => setMode(mode === "anime" ? "ink" : "anime")}
        />
        <ControlButton
          label={motionPaused ? "Resume motion" : "Pause motion"}
          icon={motionPaused ? "Play" : "Pause"}
          pressed={motionPaused}
          onClick={() => setMotionPaused(!motionPaused)}
        />
        <span className="hidden sm:inline-flex">
          <ControlButton
            label={fullscreen ? "Exit full screen" : "Full screen"}
            icon={fullscreen ? "Minimize" : "Maximize"}
            onClick={toggleFullscreen}
          />
        </span>
      </div>
    </header>
  );
}

function useJakartaClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

/** A hard 1px dark edge plus a tight shadow, so white footer text holds over bright clouds. */
const FOOTER_SHADOW = "0 1px 0 rgb(0 0 0 / 0.9), 0 0 3px rgb(0 0 0 / 0.85)";

/** Where and when Rafif is, and what he does. */
export function StatusFooter({ hidden }: { hidden?: boolean }) {
  const time = useJakartaClock();
  return (
    <footer
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 grid grid-cols-[1fr_auto] items-center gap-4 px-4 pb-[env(safe-area-inset-bottom)] font-mono text-[11px] font-medium uppercase tracking-[0.04em] sm:px-5"
      style={{ height: FRAME_BOTTOM, color: "var(--text-secondary)", opacity: hidden ? 0 : 1, transition: hidden ? "opacity var(--dur-slow) ease, visibility 0s linear var(--dur-slow)" : "opacity var(--dur-slow) ease", visibility: hidden ? "hidden" : "visible" }}
    >
      {/* Plain white text, no boxes; a tight dark shadow keeps it readable over the planet's clouds. */}
      <p className="flex min-w-0 items-center gap-3 justify-self-start" style={{ color: "#ffffff", textShadow: FOOTER_SHADOW }}>
        <span className="hidden md:inline">6.21°S 106.85°E</span>
        <span>
          Jakarta <time suppressHydrationWarning>{time || "--:--:--"}</time> WIB
        </span>
      </p>
      <p className="justify-self-end" style={{ color: "#ffffff", textShadow: FOOTER_SHADOW }}>
        UX Designer
      </p>
    </footer>
  );
}
