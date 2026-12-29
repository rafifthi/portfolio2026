"use client";

import { createContext, useContext, useState } from "react";
import { Icon } from "@/components/Icon";

/** What a window hands to an app that draws its own frame. */
export interface WindowChrome {
  buttons: React.ReactNode;
  startDrag: (event: React.PointerEvent) => void;
  toggleFill: () => void;
  /** On a phone, where the sidebar starts hidden and slides over the window. */
  compact: boolean;
}

export const WindowChromeContext = createContext<WindowChrome | null>(null);

/** Anything in the toolbar that is meant to be pressed, not dragged. */
const isControl = (event: React.SyntheticEvent) => Boolean((event.target as Element).closest("button, a, input, label"));

interface SidebarWindowProps {
  /** Names the sidebar for assistive tech. */
  label: string;
  sidebar: React.ReactNode;
  title: string;
  subtitle?: string;
  /** Gives the title's room to the actions. */
  hideTitle?: boolean;
  /** A button before the title, such as Back. */
  leading?: React.ReactNode;
  /** Buttons at the right of the toolbar. */
  actions?: React.ReactNode;
  children: React.ReactNode;
}

/** The Mac frame Notes, Photos and Finder share: a floating sidebar that holds the window buttons, and a toolbar. */
export function SidebarWindow({ label, sidebar, title, subtitle, hideTitle = false, leading, actions, children }: SidebarWindowProps) {
  const chrome = useContext(WindowChromeContext);
  const compact = chrome?.compact ?? false;
  const [open, setOpen] = useState(!compact);
  const handle = {
    onPointerDown: (event: React.PointerEvent) => !isControl(event) && chrome?.startDrag(event),
    onDoubleClick: (event: React.MouseEvent) => !isControl(event) && chrome?.toggleFill(),
  };
  const toggle = (
    <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Hide sidebar" : "Show sidebar"} className="round-control">
      <Icon name="PanelLeft" size={17} />
    </button>
  );

  return (
    <div className="relative flex h-full min-h-0" style={{ background: "var(--bg-app)", color: "var(--text-primary)" }}>
      {open && compact && <button type="button" aria-label="Hide sidebar" onClick={() => setOpen(false)} className="absolute inset-0 z-10 bg-black/20" />}
      {open && (
        <nav
          aria-label={label}
          className="window-sidebar"
          data-over={compact || undefined}
          onClick={(event) => compact && (event.target as Element).closest(".sidebar-row") && setOpen(false)}
        >
          <div className="flex h-[52px] flex-shrink-0 touch-none select-none items-center justify-between pl-2 pr-1.5" {...handle}>
            {chrome?.buttons}
            {toggle}
          </div>
          <div className="min-h-0 flex-1 overflow-auto px-2 pb-3">{sidebar}</div>
        </nav>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[60px] flex-shrink-0 touch-none select-none items-center gap-3 pl-5 pr-3 max-sm:gap-1.5 max-sm:pl-3" {...handle}>
          {(!open || compact) && <>{chrome?.buttons}{toggle}</>}
          {leading}
          <div className={hideTitle ? "sr-only" : "min-w-0 flex-1"}>
            <h2 className="truncate text-[15px] font-bold leading-tight">{title}</h2>
            {subtitle && <p className="truncate text-[11px] leading-tight" style={{ color: "var(--text-tertiary)" }}>{subtitle}</p>}
          </div>
          {actions}
        </header>
        <div className="relative min-h-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

/** A row in a sidebar: icon, name and a count. */
export function SidebarRow({ icon, image, label, count, active, onClick }: { icon: string; /** A picture in place of the icon. */ image?: string; label: string; count?: number; active: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-current={active || undefined} className="sidebar-row">
      {image ? <img src={image} alt="" draggable={false} className="-ml-1 size-[22px] flex-shrink-0 rounded-[4px] object-cover" /> : <Icon name={icon} size={15} />}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {count !== undefined && <span className="text-[11px]" style={{ color: "var(--text-tertiary)" }}>{count}</span>}
    </button>
  );
}
