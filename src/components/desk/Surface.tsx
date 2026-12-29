"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useDragControls, useIsPresent, useMotionValue } from "framer-motion";
import { Icon } from "@/components/Icon";
import { WindowChromeContext } from "./WindowChrome";

interface SurfaceProps {
  title: string;
  /** Stays dark by day (films). */
  dark?: boolean;
  /** A dialog: no title bar, and it brings its own buttons. */
  dialog?: boolean;
  /** "sidebar": the app draws the frame and places the window buttons. "glass": a see-through panel with its own header. */
  frame?: "bar" | "sidebar" | "glass";
  width: number;
  height: number;
  /** Where the object sat on the desk, so the surface can grow out of it. */
  origin: DOMRect | null;
  onClose: () => void;
  isMobile?: boolean;
  children: React.ReactNode;
}

const EASE = [0.16, 1, 0.3, 1] as const;

/** The menu bar and the Dock stay clear of windows. */
const TOP = 38;
const BOTTOM = 92;

/** How much of a dragged window stays reachable at the edges. */
const KEEP = 120;

/**
 * A window. It grows out of the object that was clicked and the desktop stays
 * live behind it. Red closes, green fills the space, the title bar drags; Escape
 * and a click on the wallpaper close it too. Phones get the same window, smaller.
 * Only a dialog covers the desktop until it is closed.
 */
export default function Surface({ title, dark = false, dialog = false, frame = "bar", width, height, origin, onClose, isMobile = false, children }: SurfaceProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const dragControls = useDragControls();
  // While it animates away, clicks go straight through to the desk.
  const present = useIsPresent();
  const [filled, setFilled] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [viewport, setViewport] = useState<{ w: number; h: number; full: number } | null>(null);

  // Hand focus back on close, unless another window has taken it.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    return () => {
      if (!document.activeElement || document.activeElement === document.body) previous?.focus?.({ preventScroll: true });
    };
  }, []);

  // Take focus once the window is drawn, unless a field inside already has.
  const drawn = viewport !== null;
  useEffect(() => {
    if (drawn && !panelRef.current?.contains(document.activeElement)) (closeRef.current ?? panelRef.current)?.focus({ preventScroll: true });
  }, [drawn]);

  useEffect(() => {
    const update = () => setViewport({ w: window.innerWidth, h: window.visualViewport?.height ?? window.innerHeight, full: window.innerHeight });
    update();
    window.visualViewport?.addEventListener("resize", update);
    window.addEventListener("resize", update);
    return () => {
      window.visualViewport?.removeEventListener("resize", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // Keep Tab inside a dialog while it is open.
  const trapFocus = (event: React.KeyboardEvent) => {
    if (event.key !== "Tab" || !panelRef.current) return;
    const focusable = panelRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select, textarea, iframe, [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const backdrop = (
    <motion.div
      aria-hidden
      className="fixed inset-0 z-40"
      style={{ background: "rgb(0 0 0 / 0.36)", backdropFilter: "blur(8px)", pointerEvents: present ? "auto" : "none" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    />
  );

  // On a phone the window floats over the Dock too: inset from the sides, two thirds of the screen high.
  const phone = isMobile && !dialog;
  const inset = isMobile ? (filled ? 8 : (viewport?.w ?? 375) < 350 ? 12 : 20) : 24;
  const room = {
    w: (viewport?.w ?? width + inset * 2) - inset * 2,
    h: (viewport?.h ?? height + TOP + BOTTOM) - (dialog ? 64 : phone ? TOP + 16 : TOP + BOTTOM + 16),
  };
  const w = filled ? room.w : Math.min(width, room.w);
  const h = filled ? room.h : Math.min(height, room.h, phone && viewport ? viewport.full * 0.66 : Infinity);
  const toggleFill = () => {
    if (!filled) {
      void animate(x, 0, { duration: 0.3, ease: EASE });
      void animate(y, 0, { duration: 0.3, ease: EASE });
    }
    setFilled(!filled);
  };
  const top = dialog ? 0 : TOP;
  const bottom = dialog || phone ? 0 : BOTTOM;
  const middle = ((viewport?.h ?? 0) + top - bottom) / 2;
  // Start where the object sat: offset from the window's centre, at its size.
  const from =
    origin && viewport
      ? {
          x: origin.left + origin.width / 2 - viewport.w / 2,
          y: origin.top + origin.height / 2 - middle,
          scale: Math.max(origin.width / w, 0.12),
        }
      : { x: 0, y: 12, scale: 0.96 };

  const buttons = (
    <div className="window-buttons" onPointerDown={(event) => event.stopPropagation()} onDoubleClick={(event) => event.stopPropagation()}>
      <button ref={closeRef} type="button" onClick={onClose} aria-label={`Close ${title}`} className="window-button">
        <span style={{ background: "#ff5555" }}><Icon name="X" size={9} /></span>
      </button>
      {/* Nothing to minimise to, so the middle one is grey. */}
      <span aria-hidden className="window-button"><span /></span>
      <button type="button" onClick={toggleFill} aria-label={filled ? "Restore the window's size" : "Fill the screen"} className="window-button">
        <span style={{ background: "#22cc44" }}><Icon name={filled ? "Minus" : "Plus"} size={9} /></span>
      </button>
    </div>
  );

  return (
    <>
      {dialog && backdrop}
      <div
        className={`pointer-events-none fixed inset-0 flex items-center justify-center ${dialog ? "z-50" : "z-[25]"}`}
        style={dialog || !viewport ? undefined : { top, bottom: viewport.full - viewport.h + bottom }}
      >
        {viewport && (
          <motion.section
            ref={panelRef}
            role="dialog"
            tabIndex={-1}
            aria-modal={dialog || undefined}
            aria-label={title}
            data-tone={dark ? "dark" : undefined}
            onKeyDown={dialog ? trapFocus : undefined}
            initial={{ opacity: 0, ...from }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, ...from, transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
            transition={{ duration: 0.42, ease: EASE, opacity: { duration: 0.18 } }}
            data-dialog={dialog || undefined}
            drag={!filled}
            dragListener={false}
            dragControls={dragControls}
            dragMomentum={false}
            dragElastic={0}
            dragConstraints={{
              left: -(viewport.w + w) / 2 + KEEP,
              right: (viewport.w + w) / 2 - KEEP,
              top: top + h / 2 - middle,
              bottom: viewport.h - 60 + h / 2 - middle,
            }}
            className={`${frame === "glass" ? "glass-light" : "surface"} surface-window relative flex min-h-0 flex-col`}
            style={{ x, y, width: w, height: h, pointerEvents: present ? "auto" : "none" }}
          >
            {!dialog && frame === "bar" && (
              <div className="title-bar" onPointerDown={(event) => dragControls.start(event)} onDoubleClick={toggleFill}>
                <h2 className="text-[13px] font-semibold">{title}</h2>
                <div className="absolute left-4">{buttons}</div>
              </div>
            )}
            <div className="relative min-h-0 flex-1 overflow-hidden" style={{ borderRadius: dialog || frame !== "bar" ? "inherit" : "0 0 24px 24px" }}>
              <WindowChromeContext.Provider value={frame === "sidebar" ? { buttons, startDrag: (event) => dragControls.start(event), toggleFill, compact: isMobile } : null}>
                {children}
              </WindowChromeContext.Provider>
            </div>
          </motion.section>
        )}
      </div>
    </>
  );
}
