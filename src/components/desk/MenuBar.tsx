"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { useTheme } from "@/components/ThemeProvider";
import { siteConfig, siteLinks } from "@/lib/site";
import { SOCIALS } from "@/lib/social-marks";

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
  /** Present on switches: shows a tick when on. */
  checked?: boolean;
  kind?: "switch";
  /** Leaves the menu open, so the result shows. */
  stays?: boolean;
  /** Only means something with a mouse. */
  mouse?: boolean;
  /** Starts a new group. */
  divided?: boolean;
  /** Stands in for the bar's social icons, which phones have no room for. */
  phone?: boolean;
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
}

/** The menu bar: logo, name, Help and Customization on the left; socials, light and the clock on the right. */
export default function MenuBar({ date, time, onOpenSurface, onStartTour }: MenuBarProps) {
  const { mode, setMode, sound, setSound, customCursor, setCustomCursor } = useTheme();
  const [open, setOpen] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const barRef = useRef<HTMLElement>(null);

  const trigger = (id: string) => barRef.current?.querySelector<HTMLButtonElement>(`[data-menu="${id}"]`) ?? null;

  const menus: Menu[] = [
    {
      id: "name",
      label: siteConfig.name,
      items: [
        { label: `About ${siteConfig.shortName}`, opens: "about" },
        { label: "Resume", opens: "cv" },
        { label: "New message", opens: "contact", divided: true },
        {
          label: copied ? "Copied" : "Copy email address",
          stays: true,
          onSelect: () => void navigator.clipboard.writeText(siteLinks.email.replace("mailto:", "")).then(() => setCopied(true), () => {}),
        },
        ...SOCIALS.map((social, index) => ({ label: social.label, href: social.href, phone: true, divided: index === 0 })),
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
    {
      id: "customization",
      label: "Customization",
      items: [
        { label: "Sound effects", kind: "switch", checked: sound, stays: true, onSelect: () => setSound(!sound) },
        { label: "Custom cursor", kind: "switch", checked: customCursor, stays: true, mouse: true, onSelect: () => setCustomCursor(!customCursor) },
      ],
    },
  ];

  const reveal = (id: string | null) => {
    setCopied(false);
    setOpen(id);
  };

  // Moves into the menu that just opened.
  useEffect(() => {
    if (open) barRef.current?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!barRef.current?.contains(event.target as Node)) setOpen(null);
    };
    window.addEventListener("pointerdown", outside);
    return () => window.removeEventListener("pointerdown", outside);
  }, [open]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!open) return;
    const items = [...(barRef.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [])].filter((item) => item.offsetParent);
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
    <div className="relative">
      <button
        type="button"
        data-menu={menu.id}
        aria-haspopup="menu"
        aria-expanded={open === menu.id}
        onClick={() => reveal(open === menu.id ? null : menu.id)}
        onPointerEnter={(event) => {
          if (open && open !== menu.id && event.pointerType === "mouse") reveal(menu.id);
        }}
        className={`ink-control ${className}`}
      >
        {face}
      </button>
      {open === menu.id && (
        <div className="menu-panel">
          <div role="menu" aria-label={menu.label}>
            {menu.items.map((item) => {
              const content = (
                <>
                  {item.kind && <span className="flex w-4 flex-shrink-0">{item.checked && <Icon name="Check" size={13} />}</span>}
                  <span className="flex-1">{item.label}</span>
                  {item.href && <Icon name="ArrowUpRight" size={12} />}
                </>
              );
              const shared = {
                className: "menu-item",
                tabIndex: -1,
                "data-divided": item.divided || undefined,
                "data-mouse": item.mouse || undefined,
                "data-phone": item.phone || undefined,
              };
              return item.href ? (
                <a key={item.label} role="menuitem" href={item.href} target="_blank" rel="noopener noreferrer" onClick={() => choose(item, menu)} {...shared}>
                  {content}
                </a>
              ) : (
                <button
                  key={item.onSelect && item.stays && !item.kind ? "copy" : item.label}
                  type="button"
                  role={item.kind ? "menuitemcheckbox" : "menuitem"}
                  aria-checked={item.kind ? item.checked : undefined}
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

  const [nameMenu, helpMenu, customizationMenu] = menus;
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
        {renderMenu(customizationMenu, customizationMenu.label, "h-[26px] px-2 sm:px-2.5")}
      </div>
      <div className="flex flex-shrink-0 items-center gap-0.5">
        {SOCIALS.map((social) => (
          <a key={social.label} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.label} title={social.label} className="ink-control bar-icon hidden sm:flex">
            <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d={social.mark} />
            </svg>
          </a>
        ))}
        <button type="button" data-tour="light" aria-label={night ? "Switch to day" : "Switch to night"} title={night ? "Switch to day" : "Switch to night"} onClick={() => setMode(night ? "day" : "night")} className="ink-control bar-icon flex">
          <Icon name={night ? "Sun" : "Moon"} size={16} className="fill-current" />
        </button>
        <p className="flex gap-2.5 pl-2 pr-1 tabular-nums" title="Jakarta time" suppressHydrationWarning>
          <span className="hidden sm:inline">{date}</span>
          <time>{time || "--.--"}</time>
        </p>
      </div>
    </header>
  );
}
