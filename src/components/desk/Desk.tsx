"use client";

import { useEffect, useState } from "react";
import { useTheme } from "@/components/ThemeProvider";
import type { AboutData } from "@/lib/cms";
import { DESK_TOOLS, type DeskObjectData } from "@/lib/desk";
import { siteConfig } from "@/lib/site";
import DeskObject from "./DeskObject";
import DeskWidgets from "./DeskWidgets";
import MenuBar from "./MenuBar";
import ToolMark from "./ToolMark";

function useJakartaClock() {
  const [now, setNow] = useState({ time: "", date: "" });
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", hour12: false });
    const day = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", weekday: "short", day: "numeric", month: "short" });
    const tick = () => setNow({ time: format.format(new Date()).replace(":", "."), date: day.format(new Date()).replace(",", "") });
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

interface DeskProps {
  about: AboutData;
  objects: DeskObjectData[];
  /** The case studies still need their password. */
  casesLocked: boolean;
  onOpen: (object: DeskObjectData, origin: DOMRect) => void;
  onOpenSurface: (appId: string, origin?: DOMRect) => void;
  onStartTour: () => void;
}

/**
 * The home screen: a Mac desktop, everything on it one click away. Sizes are fixed
 * pixels and only the spacing follows the window: a 38px bar, 103px objects four
 * to a row, a 336px widget column and a 75px Dock with 48px tools.
 */
export default function Desk({ about, objects, casesLocked, onOpen, onOpenSurface, onStartTour }: DeskProps) {
  const { motionPaused: still } = useTheme();
  const { time, date } = useJakartaClock();

  return (
    <div className="desk relative flex min-h-dvh flex-col">
      <MenuBar date={date} time={time} onOpenSurface={onOpenSurface} onStartTour={onStartTour} />

      <DeskWidgets onOpen={onOpenSurface} />

      <main className="desk-main relative z-10 flex flex-1 flex-col">
        <h1 className="sr-only">
          {siteConfig.name}, {about.subtitle}
        </h1>
        <nav aria-label="On the desktop">
          <ul className="desk-grid" data-tour="objects">
            {objects.map((object, index) => (
              <li key={object.id} data-tour={object.id}>
                <DeskObject object={object} index={index} still={still} locked={object.id === "work" && casesLocked} onOpen={onOpen} />
              </li>
            ))}
          </ul>
        </nav>
      </main>

      <footer className="relative z-10 flex flex-shrink-0 flex-col items-center px-4 pb-[calc(14px+env(safe-area-inset-bottom))]">
        <ul aria-label="Tools" data-tour="tools" className="tools-tray flex items-center gap-1.5 px-2.5 py-2 sm:h-[75px] sm:gap-2 sm:px-[15px]">
          {DESK_TOOLS.map((tool) => (
            <li key={tool.id} className="dock-item relative">
              <span aria-hidden className="dock-name">{tool.name}</span>
              <span className="tool-chip flex size-9 items-center justify-center rounded-[9px] sm:size-12 sm:rounded-xl" style={{ background: tool.background, color: tool.color }}>
                <ToolMark tool={tool} />
                <span className="sr-only">{tool.name}: {tool.note}</span>
              </span>
            </li>
          ))}
        </ul>
      </footer>
    </div>
  );
}
