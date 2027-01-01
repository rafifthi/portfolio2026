"use client";

import { useEffect, useState } from "react";
import { useTheme } from "@/components/ThemeProvider";
import type { AboutData } from "@/lib/cms";
import type { AppAction, AppData } from "@/lib/apps";
import type { DeskObjectData } from "@/lib/desk";
import { siteConfig } from "@/lib/site";
import DeskObject from "./DeskObject";
import DeskWidgets from "./DeskWidgets";
import Dock from "./Dock";
import MenuBar from "./MenuBar";
import { NowPlayingProvider } from "./NowPlaying";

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
  onOpenSurface: (appId: string, origin?: DOMRect, item?: string) => void;
  onStartTour: () => void;
  apps: AppData[];
  /** The window that is open. */
  openId: string | null;
  onLaunch: (action: AppAction, origin?: DOMRect) => void;
  onSearch: () => void;
  /** Puts the open window away. */
  onDismiss: () => void;
}

/**
 * The home screen: a Mac desktop, everything on it one click away. Sizes are fixed
 * pixels and only the spacing follows the window: a 38px bar, 103px objects four
 * to a row, a 336px widget column and a 64px Dock with 48px icons. On a phone the
 * Dock stands at the left edge and the objects are two to a row beside it.
 */
export default function Desk({ about, objects, casesLocked, onOpen, onOpenSurface, onStartTour, apps, openId, onLaunch, onSearch, onDismiss }: DeskProps) {
  const { motionPaused: still } = useTheme();
  const { time, date } = useJakartaClock();

  return (
    <div
      className="desk relative flex min-h-dvh flex-col"
      data-window={openId ? true : undefined}
      onClick={(event) => {
        if (openId && !(event.target as Element).closest("a, button, .desk-bar, .widget, .dock")) onDismiss();
      }}
    >
      <NowPlayingProvider>
        <MenuBar date={date} time={time} onOpenSurface={onOpenSurface} onStartTour={onStartTour} onSearch={onSearch} />

        <DeskWidgets onOpen={onOpenSurface} />
      </NowPlayingProvider>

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

      {/* Above the windows, like the menu bar. */}
      <footer className="dock-area">
        <Dock apps={apps} openId={openId} onLaunch={onLaunch} />
      </footer>
    </div>
  );
}
