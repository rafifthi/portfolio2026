"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useDragControls, useIsPresent, useMotionValue } from "framer-motion";
import { Icon } from "@/components/Icon";

interface SurfaceProps {
  title: string;
  /** Stays dark by day (music, films). */
  dark?: boolean;
  /** A dialog: no title bar, and it brings its own buttons. */
  dialog?: boolean;
  width: number;
  height: number;
  /** Where the object sat on the desk, so the surface can grow out of it. */
  origin: DOMRect | null;
  onClose: () => void;
  isMobile?: boolean;
  children: React.ReactNode;
}

const EASE = [0.16, 1, 0.3, 1] as const;

/** How much of a dragged window stays reachable at the edges. */
const KEEP = 120;

/**
 * A window. It grows out of the object that was clicked while the desktop dims
 * behind it. Red closes, green fills the screen, the title bar drags; Escape and
 * a click outside close it too. On phones it is a sheet.
 */
export default function Surface({ title, dark = false, dialog = false, width, height, origin, onClose, isMobile = false, children }: SurfaceProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const dragControls = useDragControls();
  // While it animates away, clicks go straight through to the desk.
  const present = useIsPresent();
  const [filled, setFilled] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [viewport, setViewport] = useState<{ w: number; h: number } | null>(null);

  // Modal: take focus on open, hand it back on close.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    return () => previous?.focus?.({ preventScroll: true });
  }, []);

  useEffect(() => {
    const update = () => setViewport({ w: window.innerWidth, h: window.visualViewport?.height ?? window.innerHeight });
    update();
    window.visualViewport?.addEventListener("resize", update);
    window.addEventListener("resize", update);
    return () => {
      window.visualViewport?.removeEventListener("resize", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // Keep Tab inside the surface while it is open.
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

  if (isMobile && !dialog) {
    const available = viewport?.h ?? 640;
    return (
      <>
        {backdrop}
        <motion.section
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          data-tone={dark ? "dark" : undefined}
          onKeyDown={trapFocus}
          drag="y"
          dragListener={false}
          dragControls={dragControls}
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.5 }}
          onDragEnd={(_, info) => {
            if (info.offset.y > 120 || info.velocity.y > 600) onClose();
          }}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ duration: 0.36, ease: EASE }}
          className="surface fixed inset-x-0 bottom-0 z-50 flex min-h-0 flex-col overflow-hidden"
          style={{ height: Math.min(available - 24, available * 0.92), paddingBottom: "env(safe-area-inset-bottom)" }}
        >
          <div
            onPointerDown={(event) => dragControls.start(event)}
            className="title-bar"
            style={{ touchAction: "none" }}
          >
            <span aria-hidden className="absolute top-1.5 h-1 w-9 rounded-full" style={{ background: "var(--border-hover)" }} />
            <h2 className="mt-1.5 text-[13px] font-semibold">{title}</h2>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              onPointerDown={(event) => event.stopPropagation()}
              aria-label={`Close ${title}`}
              className="sheet-close absolute right-2 top-1.5 flex size-8 items-center justify-center rounded-full"
            >
              <Icon name="X" size={16} />
            </button>
          </div>
          <div className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">{children}</div>
        </motion.section>
      </>
    );
  }

  const room = { w: (viewport?.w ?? width + 48) - (isMobile ? 32 : 48), h: (viewport?.h ?? height + 64) - 64 };
  const w = filled ? room.w : Math.min(width, room.w);
  const h = filled ? room.h : Math.min(height, room.h);
  const toggleFill = () => {
    if (!filled) {
      void animate(x, 0, { duration: 0.3, ease: EASE });
      void animate(y, 0, { duration: 0.3, ease: EASE });
    }
    setFilled(!filled);
  };
  // Start where the object sat: offset from the screen's centre, at its size.
  const from =
    origin && viewport
      ? {
          x: origin.left + origin.width / 2 - viewport.w / 2,
          y: origin.top + origin.height / 2 - viewport.h / 2,
          scale: Math.max(origin.width / w, 0.12),
        }
      : { x: 0, y: 12, scale: 0.96 };

  return (
    <>
      {backdrop}
      <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center">
        {viewport && (
          <motion.section
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            data-tone={dark ? "dark" : undefined}
            onKeyDown={trapFocus}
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
              top: -(viewport.h - h) / 2,
              bottom: (viewport.h + h) / 2 - 60,
            }}
            className="surface surface-window relative flex min-h-0 flex-col"
            style={{ x, y, width: w, height: h, pointerEvents: present ? "auto" : "none" }}
          >
            {!dialog && (
              <div
                className="title-bar rounded-t-xl"
                onPointerDown={(event) => dragControls.start(event)}
                onDoubleClick={toggleFill}
              >
                <h2 className="text-[13px] font-semibold">{title}</h2>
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
              </div>
            )}
            <div className="relative min-h-0 flex-1 overflow-hidden" style={{ borderRadius: dialog ? "inherit" : "0 0 12px 12px" }}>
              {children}
            </div>
          </motion.section>
        )}
      </div>
    </>
  );
}
