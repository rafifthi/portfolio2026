"use client";

import { DOCK_APPS, type AppAction, type AppData } from "@/lib/apps";
import AppIcon from "./AppIcon";

interface DockProps {
  apps: AppData[];
  /** The window that is open, marked with a dot. */
  openId: string | null;
  onLaunch: (action: AppAction, origin?: DOMRect) => void;
}

/** The Dock: the apps, all of them behind Apps, and the Trash. An icon rises a little and shows its name. */
export default function Dock({ apps, openId, onLaunch }: DockProps) {
  return (
    <ul aria-label="Dock" data-tour="dock" className="dock">
      {DOCK_APPS.map((id) => {
        const app = apps.find((item) => item.id === id);
        const name = app?.name ?? "Apps";
        return (
          <li key={id} className="dock-item" data-divided={id === "trash" || undefined}>
            <button
              type="button"
              className="dock-button"
              aria-label={openId === id ? `${name}, open` : name}
              onClick={(event) => onLaunch(app?.action ?? { type: "surface", appId: "apps" }, event.currentTarget.getBoundingClientRect())}
            >
              <span aria-hidden className="dock-name">{name}</span>
              <span className="dock-icon"><AppIcon id={id} /></span>
              {openId === id && <span aria-hidden className="dock-dot" />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
