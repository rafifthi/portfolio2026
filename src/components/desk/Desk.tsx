"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { useTheme } from "@/components/ThemeProvider";
import type { AboutData } from "@/lib/cms";
import { DESK_TOOLS, type DeskObjectData } from "@/lib/desk";
import { siteConfig, siteLinks } from "@/lib/site";
import { SOCIAL_MARKS } from "@/lib/tool-marks";
import DeskObject from "./DeskObject";
import DeskWidgets from "./DeskWidgets";
import ToolMark from "./ToolMark";

const SOCIALS = [
  { label: "LinkedIn", mark: SOCIAL_MARKS.linkedin, href: siteLinks.linkedin },
  { label: "GitHub", mark: SOCIAL_MARKS.github, href: siteLinks.github },
  { label: "Email", mark: null, href: siteLinks.email },
];

function useJakartaClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", hour12: false });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

interface DeskProps {
  about: AboutData;
  objects: DeskObjectData[];
  /** The case studies still need their password. */
  casesLocked: boolean;
  onOpen: (object: DeskObjectData, origin: DOMRect) => void;
  onOpenSurface: (appId: string, origin?: DOMRect) => void;
}

const MENU = [
  { label: "About", appId: "about" },
  { label: "Contact", appId: "contact" },
  { label: "How this works", appId: "readme" },
];

/**
 * The home screen: one desk, everything on it one click away. Sizes are fixed
 * pixels and only the spacing follows the window: a 38px bar, 103px objects four
 * to a row, a 300px widget column and a 75px tray with 48px tools.
 */
export default function Desk({ about, objects, casesLocked, onOpen, onOpenSurface }: DeskProps) {
  const { motionPaused, setMotionPaused, mode, setMode } = useTheme();
  const time = useJakartaClock();
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const still = motionPaused || reducedMotion;
  const openFrom = (appId: string) => (event: React.MouseEvent<HTMLElement>) => onOpenSurface(appId, event.currentTarget.getBoundingClientRect());

  return (
    <div className="desk relative flex min-h-dvh flex-col">
      <header className="desk-bar relative z-20 flex h-[38px] flex-shrink-0 items-center justify-between px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-0.5 text-[13px]">
          <span aria-hidden className="mr-2 size-2 rounded-full" style={{ background: "var(--signal)" }} />
          <p className="mr-2 whitespace-nowrap font-bold">{siteConfig.name}</p>
          {MENU.map((item) => (
            <button key={item.appId} type="button" onClick={openFrom(item.appId)} className={`ink-control h-[24px] whitespace-nowrap px-2.5 sm:block ${item.appId === "about" ? "" : "hidden"}`}>
              {item.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 text-[11px]">
          {SOCIALS.map((social) => (
            <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.label} title={social.label} className="ink-control hidden size-6 items-center justify-center sm:flex">
              {social.mark ? <svg viewBox="0 0 24 24" className="size-[13px]" fill="currentColor" aria-hidden><path d={social.mark} /></svg> : <Icon name="Mail" size={14} />}
            </a>
          ))}
          <button
            type="button"
            onClick={() => setMode(mode === "night" ? "day" : "night")}
            aria-label={mode === "night" ? "Switch to day" : "Switch to night"}
            className="ink-control flex size-8 items-center justify-center lg:hidden"
          >
            <Icon name={mode === "night" ? "Sun" : "Moon"} size={14} />
          </button>
          <button
            type="button"
            onClick={() => setMotionPaused(!motionPaused)}
            aria-label={motionPaused ? "Resume motion" : "Pause motion"}
            aria-pressed={motionPaused}
            title={motionPaused ? "Resume motion" : "Pause motion"}
            className="ink-control flex size-8 items-center justify-center sm:size-6"
          >
            <Icon name={motionPaused ? "Play" : "Pause"} size={13} />
          </button>
          <time className="ml-1.5 lg:hidden" suppressHydrationWarning>
            {time || "--:--"}
          </time>
        </div>
      </header>

      <DeskWidgets time={time} onOpenShelf={() => onOpenSurface("shelf")} />

      <main className="desk-main relative z-10 flex flex-1 flex-col">
        <h1 className="sr-only">
          {siteConfig.name}, {about.subtitle}
        </h1>
        <nav aria-label="On the desk">
          <ul className="desk-grid">
            {objects.map((object, index) => (
              <li key={object.id}>
                <DeskObject object={object} index={index} still={still} locked={object.id === "work" && casesLocked} onOpen={onOpen} />
              </li>
            ))}
          </ul>
        </nav>
      </main>

      <footer className="relative z-10 flex flex-shrink-0 flex-col items-center gap-[5px] px-4 pb-[calc(14px+env(safe-area-inset-bottom))]">
        <p id="tools-label" className="text-[9px] uppercase tracking-[0.12em]" style={{ color: "var(--text-tertiary)" }}>
          Tools
        </p>
        <ul aria-labelledby="tools-label" className="tools-tray flex items-center gap-1.5 rounded-2xl px-2.5 py-2 sm:h-[75px] sm:gap-2 sm:px-[15px]">
          {DESK_TOOLS.map((tool) => (
            <li key={tool.id}>
              <span title={`${tool.name}: ${tool.note}`} className="tool-chip flex size-9 items-center justify-center rounded-[9px] sm:size-12 sm:rounded-xl" style={{ background: tool.background, color: tool.color }}>
                <ToolMark tool={tool} />
                <span className="sr-only">{tool.name}</span>
              </span>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  );
}
