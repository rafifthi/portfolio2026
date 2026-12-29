"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { useTheme } from "@/components/ThemeProvider";
import { siteConfig, siteLinks } from "@/lib/site";
import ControlCenter from "./ControlCenter";
import Toasts from "./Toasts";
import { useBluetooth } from "./use-bluetooth";

/** The pixel burst from the favicon, on a 40-unit grid. */
const LOGO =
  "M22.217 1H18.5411V12.4H22.217V1ZM22.217 27.6H18.5411V39H22.217V27.6ZM38.7581 18.1V21.9H27.7307V18.1H38.7581ZM13.0274 21.9V18.1H2V21.9H13.0274ZM25.8928 10.5H29.5686V14.3H25.8928V10.5ZM33.2444 6.7H29.5686V10.5H33.2444V6.7ZM14.8653 10.5H11.1895V14.3H14.8653V10.5ZM7.51372 6.7H11.1895V10.5H7.51372V6.7ZM25.8928 29.5H29.5686V33.3H33.2444V29.5H29.5686V25.7H25.8928V29.5ZM11.1895 29.5V25.7H14.8653V29.5H11.1895V33.3H7.51372V29.5H11.1895Z";

interface MenuItem {
  label: string;
  /** Opens a page in a new tab. */
  href?: string;
  /** Opens a window. */
  opens?: string;
  onSelect?: () => void;
  /** Leaves the menu open, so the result shows. */
  stays?: boolean;
  /** Starts a new group. */
  divided?: boolean;
}

interface Menu {
  id: string;
  label: string;
  items: MenuItem[];
}

interface MenuBarProps {
  date: string;
  time: string;
  onOpenSurface: (appId: string, origin?: DOMRect) => void;
  onStartTour: () => void;
  onSearch: () => void;
}

/** The menu bar: logo, name and Help on the left; search, light, settings and the clock on the right. */
export default function MenuBar({ date, time, onOpenSurface, onStartTour, onSearch }: MenuBarProps) {
  const { mode, setMode } = useTheme();
  const [open, setOpen] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const bluetooth = useBluetooth();
  const barRef = useRef<HTMLElement>(null);

  const trigger = (id: string) => barRef.current?.querySelector<HTMLButtonElement>(`[data-menu="${id}"]`) ?? null;

  const menus: Menu[] = [
    {
      id: "name",
      label: siteConfig.name,
      items: [
        { label: `About ${siteConfig.shortName}`, opens: "about" },
        { label: "Resume", opens: "cv" },
        { label: "New email", opens: "contact", divided: true },
        {
          label: copied ? "Copied" : "Copy email address",
          stays: true,
          onSelect: () => void navigator.clipboard.writeText(siteLinks.email.replace("mailto:", "")).then(() => setCopied(true), () => {}),
        },
      ],
    },
    {
      id: "help",
      label: "Help",
      items: [
        { label: "Show me around", onSelect: onStartTour },
        { label: "How this site works", opens: "readme" },
      ],
    },
    // Opens the settings instead of a list.
    { id: "settings", label: "Settings", items: [] },
  ];

  const reveal = (id: string | null) => {
    setCopied(false);
    setOpen(id);
  };

  // Moves into the menu that just opened.
  useEffect(() => {
    if (open) barRef.current?.querySelector<HTMLElement>('[role="menuitem"], .control-center button')?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      // Putting a notification away leaves the settings open.
      if (!barRef.current?.contains(event.target as Node) && !(event.target as Element).closest(".toasts")) setOpen(null);
    };
    // Search opens over the bar.
    const search = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") setOpen(null);
    };
    window.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", search);
    return () => {
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("keydown", search);
    };
  }, [open]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!open) return;
    // The settings are a panel: Tab moves through it and its sliders use the arrows.
    if (open === "settings" && event.key !== "Escape") return;
    const items = [...(barRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])].filter((item) => item.offsetParent);
    const at = items.indexOf(document.activeElement as HTMLElement);
    const step = (by: number) => items[(at + by + items.length) % items.length]?.focus();
    const beside = (by: number) => {
      const visible = menus.filter((menu) => trigger(menu.id)?.offsetParent);
      const index = visible.findIndex((menu) => menu.id === open);
      reveal(visible[(index + by + visible.length) % visible.length].id);
    };
    if (event.key === "Escape") {
      trigger(open)?.focus();
      setOpen(null);
    } else if (event.key === "ArrowDown") step(1);
    else if (event.key === "ArrowUp") step(-1);
    else if (event.key === "Home") items[0]?.focus();
    else if (event.key === "End") items[items.length - 1]?.focus();
    else if (event.key === "ArrowRight") beside(1);
    else if (event.key === "ArrowLeft") beside(-1);
    else if (event.key === "Tab") return setOpen(null);
    else return;
    event.preventDefault();
  };

  const choose = (item: MenuItem, menu: Menu) => {
    if (!item.stays) {
      // Focus goes back to the bar first, so a closing window can return it there.
      trigger(menu.id)?.focus({ preventScroll: true });
      setOpen(null);
    }
    if (item.opens) onOpenSurface(item.opens, trigger(menu.id)?.getBoundingClientRect());
    item.onSelect?.();
  };

  const renderMenu = (menu: Menu, face: React.ReactNode, className: string) => (
    // The settings hang from the bar's right end, not from their icon.
    <div className={menu.items.length > 0 ? "relative" : undefined}>
      <button
        type="button"
        data-menu={menu.id}
        aria-haspopup={menu.items.length > 0 ? "menu" : "dialog"}
        aria-expanded={open === menu.id}
        aria-label={menu.items.length > 0 ? undefined : menu.label}
        title={menu.items.length > 0 ? undefined : menu.label}
        onClick={() => reveal(open === menu.id ? null : menu.id)}
        onPointerEnter={(event) => {
          if (open && open !== menu.id && event.pointerType === "mouse") reveal(menu.id);
        }}
        className={`ink-control ${className}`}
      >
        {face}
      </button>
      {open === menu.id && menu.items.length === 0 && (
        <ControlCenter bluetooth={bluetooth} />
      )}
      {open === menu.id && menu.items.length > 0 && (
        <div className="menu-panel">
          <div role="menu" aria-label={menu.label}>
            {menu.items.map((item) => {
              const content = (
                <>
                  <span className="flex-1">{item.label}</span>
                  {item.href && <Icon name="ArrowUpRight" size={12} />}
                </>
              );
              const shared = {
                className: "menu-item",
                tabIndex: -1,
                "data-divided": item.divided || undefined,
              };
              return item.href ? (
                <a key={item.label} role="menuitem" href={item.href} target="_blank" rel="noopener noreferrer" onClick={() => choose(item, menu)} {...shared}>
                  {content}
                </a>
              ) : (
                <button
                  key={item.stays ? "copy" : item.label}
                  type="button"
                  role="menuitem"
                  onClick={() => choose(item, menu)}
                  {...shared}
                >
                  {content}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  const [nameMenu, helpMenu, settingsMenu] = menus;
  const night = mode === "night";

  return (
    <header ref={barRef} onKeyDown={onKeyDown} className="desk-bar relative z-30 flex h-[38px] flex-shrink-0 items-center justify-between px-2 text-[13px] font-medium sm:px-3.5">
      <div className="flex items-center">
        {renderMenu(
          nameMenu,
          <>
            <svg aria-hidden width="17" height="17" viewBox="0 0 40 40" fill="currentColor">
              <path d={LOGO} />
            </svg>
            {nameMenu.label}
          </>,
          "flex h-[26px] items-center gap-3 whitespace-nowrap px-2 font-bold"
        )}
        {renderMenu(helpMenu, helpMenu.label, "h-[26px] px-2 sm:px-2.5")}
      </div>
      <div className="flex flex-shrink-0 items-center gap-0.5">
        <button type="button" data-tour="search" aria-label="Spotlight search" title="Spotlight search (⌘K)" onClick={onSearch} className="ink-control bar-icon flex">
          <Icon name="Search" size={16} />
        </button>
        <button type="button" data-tour="light" aria-label={night ? "Switch to day" : "Switch to night"} title={night ? "Switch to day" : "Switch to night"} onClick={() => setMode(night ? "day" : "night")} className="ink-control bar-icon flex">
          <Icon name={night ? "Sun" : "Moon"} size={16} className="fill-current" />
        </button>
        {renderMenu(settingsMenu, <Icon name="SlidersHorizontal" size={16} />, "bar-icon flex")}
        <p className="flex gap-2.5 pl-2 pr-1 tabular-nums" title="Jakarta time" suppressHydrationWarning>
          <span className="hidden sm:inline">{date}</span>
          <time>{time || "--.--"}</time>
        </p>
      </div>
      <Toasts toasts={bluetooth.toasts} onClose={bluetooth.dismiss} />
    </header>
  );
}
