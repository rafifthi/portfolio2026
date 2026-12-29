"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useDragControls, useIsPresent } from "framer-motion";
import { Icon } from "@/components/Icon";

/** What the opened thing is made of; sets its colours, corners and edge. */
export type SurfaceMaterial = "paper" | "notebook" | "prints" | "screen";

interface SurfaceProps {
  title: string;
  material: SurfaceMaterial;
  width: number;
  height: number;
  /** Where the object sat on the desk, so the surface can grow out of it. */
  origin: DOMRect | null;
  onClose: () => void;
  isMobile?: boolean;
  children: React.ReactNode;
}

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * An object opened on the desk. It grows out of the object that was clicked,
 * the desk dims behind it, and it keeps its own material: a sheet of paper, a
 * notebook, photo prints or a device screen. No title bar: a close chip on the
 * corner, Escape, or a click on the desk puts it away. A bottom sheet on phones.
 */
export default function Surface({ title, material, width, height, origin, onClose, isMobile = false, children }: SurfaceProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const dragControls = useDragControls();
  // While it animates away, clicks go straight through to the desk.
  const present = useIsPresent();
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
      style={{ background: "rgb(20 16 10 / 0.42)", backdropFilter: "blur(6px)", pointerEvents: present ? "auto" : "none" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    />
  );

  const closeChip = (
    <button
      ref={closeRef}
      type="button"
      onClick={onClose}
      onPointerDown={(event) => event.stopPropagation()}
      aria-label={`Close ${title}`}
      className="surface-close flex size-8 items-center justify-center rounded-full"
    >
      <Icon name="X" size={16} />
    </button>
  );

  if (isMobile) {
    const available = viewport?.h ?? 640;
    return (
      <>
        {backdrop}
        <motion.section
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          data-material={material}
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
            className="relative flex h-11 flex-shrink-0 items-center justify-center"
            style={{ touchAction: "none" }}
          >
            <span aria-hidden className="h-1 w-10 rounded-full" style={{ background: "var(--border-hover)" }} />
            <span className="absolute right-2 top-1.5">{closeChip}</span>
          </div>
          <div className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">{children}</div>
        </motion.section>
      </>
    );
  }

  const w = Math.min(width, (viewport?.w ?? width + 48) - 48);
  const h = Math.min(height, (viewport?.h ?? height + 64) - 64);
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
            data-material={material}
            onKeyDown={trapFocus}
            initial={{ opacity: 0, ...from }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, ...from, transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
            transition={{ duration: 0.42, ease: EASE, opacity: { duration: 0.18 } }}
            className="surface relative flex min-h-0 flex-col"
            style={{ width: w, height: h, pointerEvents: present ? "auto" : "none" }}
          >
            <div className="relative min-h-0 flex-1 overflow-hidden" style={{ borderRadius: "inherit" }}>
              {children}
            </div>
            <span className="absolute -right-3 -top-3 z-10">{closeChip}</span>
          </motion.section>
        )}
      </div>
    </>
  );
}
