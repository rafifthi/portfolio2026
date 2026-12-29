"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import AppIcon from "@/components/desk/AppIcon";
import type { AppAction, AppData } from "@/lib/apps";

/** Every app and social link in one grid, with a search field. */
export default function Apps({ apps, isMobile, onLaunch, onClose }: { apps: AppData[]; isMobile: boolean; onLaunch: (action: AppAction, origin?: DOMRect) => void; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const wanted = query.trim().toLowerCase();
  const visible = apps.filter((app) => `${app.name} ${app.keywords ?? ""}`.toLowerCase().includes(wanted));

  const face = (app: AppData) => (
    <>
      <span className="app-grid-icon"><AppIcon id={app.id} photo={app.photo} />{app.locked && <span className="app-lock"><Icon name="Lock" size={10} /></span>}</span>
      <span className="line-clamp-2 max-w-full text-center text-[12px] font-medium leading-tight">{app.name}{app.locked && <span className="sr-only">, locked</span>}</span>
    </>
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-9 flex-shrink-0 items-center gap-2 border-b pl-5 pr-2" style={{ borderColor: "color-mix(in srgb, var(--paper) 9%, transparent)" }}>
          <span className="size-4"><AppIcon id="apps" /></span>
          <h2 className="flex-1 text-[13px] font-semibold">Apps</h2>
          <button type="button" onClick={onClose} aria-label="Close Apps" className="flex size-7 items-center justify-center rounded-full max-sm:size-9 hover:bg-[color-mix(in_srgb,var(--paper)_9%,transparent)]">
            <Icon name="X" size={14} />
          </button>
        </div>
      <form
        role="search"
        className="flex h-12 flex-shrink-0 items-center gap-3 border-b px-5"
        style={{ borderColor: "color-mix(in srgb, var(--paper) 9%, transparent)" }}
        onSubmit={(event) => {
          event.preventDefault();
          const first = visible[0];
          if (!first) return;
          if (first.action.type === "link") window.open(first.action.href, "_blank", "noopener,noreferrer");
          else onLaunch(first.action);
        }}
      >
        <Icon name="Search" size={18} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} autoFocus={!isMobile} autoComplete="off" aria-label="Search applications" placeholder="Search applications" className="glass-field h-full min-w-0 flex-1 text-[18px]" />
      </form>
      <ul className="app-grid">
        {visible.map((app) => (
          <li key={app.id}>
            {app.action.type === "link" ? (
              <a href={app.action.href} target="_blank" rel="noopener noreferrer" className="app-grid-item" aria-label={`${app.name}, opens in a new tab`}>{face(app)}</a>
            ) : (
              <button type="button" className="app-grid-item" onClick={(event) => onLaunch(app.action, event.currentTarget.getBoundingClientRect())}>{face(app)}</button>
            )}
          </li>
        ))}
      </ul>
      {visible.length === 0 && <p role="status" className="absolute inset-x-0 top-1/2 text-center text-[13px]">No app called “{query.trim()}”</p>}
    </div>
  );
}
