"use client";

import { motion, useDragControls } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";

interface WindowProps {
  id: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  isMaximized?: boolean;
  onFocus: () => void;
  onClose: () => void;
  onMaximize?: () => void;
  children: React.ReactNode;
  isMobile?: boolean;
  isTop?: boolean;
  /** Top/bottom frame bars the window must stay clear of. */
  insets?: { top: number; bottom: number };
}

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * A file opened on the canvas, drawn as a manga panel: ink fill, thick paper
 * border, and a paper title strip you drag by. A bottom sheet on phones.
 */
export default function Window({
  id,
  title,
  x,
  y,
  width,
  height,
  zIndex,
  isMaximized,
  onFocus,
  onClose,
  onMaximize,
  children,
  isMobile = false,
  isTop = true,
  insets = { top: 56, bottom: 48 },
}: WindowProps) {
  const constraintsRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x, y });
  const [sheetHeight, setSheetHeight] = useState<number | null>(null);
  const dragControls = useDragControls();
  const closeRef = useRef<HTMLButtonElement>(null);

  // A phone sheet is modal: take focus on open, hand it back on close.
  useEffect(() => {
    if (!isMobile) return;
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    return () => previous?.focus?.({ preventScroll: true });
  }, [isMobile]);

  useEffect(() => {
    const clamp = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const w = Math.min(width, vw - 32);
      const h = Math.min(height, vh - insets.top - insets.bottom - 16);
      setPosition({
        x: Math.min(Math.max(x, 16), Math.max(vw - w - 16, 16)),
        y: Math.min(Math.max(y, insets.top + 8), Math.max(vh - h - insets.bottom - 8, insets.top + 8)),
      });
    };
    clamp();
    window.addEventListener("resize", clamp);
    return () => window.removeEventListener("resize", clamp);
  }, [x, y, width, height, insets.top, insets.bottom]);

  useEffect(() => {
    if (!isMobile) return;
    const update = () => setSheetHeight(window.visualViewport?.height ?? window.innerHeight);
    update();
    window.visualViewport?.addEventListener("resize", update);
    window.addEventListener("resize", update);
    return () => {
      window.visualViewport?.removeEventListener("resize", update);
      window.removeEventListener("resize", update);
    };
  }, [isMobile]);

  // One title bar for every window, in both modes: controls at the left (close,
  // then expand), the title centred over the whole bar, an empty column at the
  // right the same width as the controls' so the centring is true.
  const titleBar = (
    <div
      onPointerDown={(event) => dragControls.start(event)}
      className="panel-strip grid h-7 flex-shrink-0 select-none grid-cols-[1fr_minmax(0,max-content)_1fr] items-center"
      style={{ touchAction: "none" }}
    >
      <div className="strip-controls flex items-center justify-self-start">
        <button
          type="button"
          onPointerDown={(event) => event.stopPropagation()}
          ref={closeRef}
          onClick={onClose}
          aria-label={`Close ${title}`}
          className="strip-btn strip-close ink-control flex h-7 w-8 items-center justify-center"
        >
          <Icon name="X" size={15} />
        </button>
        {!isMobile && onMaximize && (
          <button
            type="button"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={onMaximize}
            aria-label={isMaximized ? `Restore ${title}` : `Expand ${title}`}
            className="strip-btn strip-max ink-control flex h-7 w-8 items-center justify-center"
          >
            <Icon name={isMaximized ? "Minimize2" : "Maximize2"} size={13} />
          </button>
        )}
      </div>
      <h2 className="strip-title min-w-0 truncate px-2 text-center">{title}</h2>
      <span aria-hidden />
    </div>
  );

  if (isMobile) {
    const available = sheetHeight ?? 640;
    return (
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-window-id={id}
        drag="y"
        dragListener={false}
        dragControls={dragControls}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.5 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 120 || info.velocity.y > 600) onClose();
        }}
        onPointerDown={onFocus}
        initial={{ y: "100%" }}
        animate={isTop ? { y: 0, opacity: 1 } : { y: -8, opacity: 0.6 }}
        exit={{ y: "100%" }}
        transition={{ duration: 0.36, ease: EASE }}
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex,
          height: Math.min(available - 24, available * 0.9),
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
        className="window-glass flex min-h-0 flex-col overflow-hidden border-x-0 border-b-0"
      >
        {titleBar}
        <div className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">{children}</div>
      </motion.section>
    );
  }

  return (
    <>
      <motion.section
        role="dialog"
        aria-label={title}
        data-window-id={id}
        drag={!isMaximized}
        dragListener={false}
        dragControls={dragControls}
        dragMomentum={false}
        dragConstraints={constraintsRef}
        initial={{ opacity: 0, scale: 0.97, x: position.x, y: position.y }}
        animate={
          isMaximized
            ? { opacity: 1, scale: 1, x: 16, y: insets.top }
            : { opacity: 1, scale: 1, x: position.x, y: position.y }
        }
        exit={{ opacity: 0, transition: { duration: 0 } }}
        transition={{ duration: 0.22, ease: EASE, x: { duration: 0.3, ease: EASE }, y: { duration: 0.3, ease: EASE } }}
        onPointerDown={onFocus}
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          zIndex,
          width: isMaximized ? "calc(100vw - 32px)" : width,
          height: isMaximized ? `calc(100dvh - ${insets.top + insets.bottom}px)` : height,
          maxWidth: "calc(100vw - 32px)",
          maxHeight: `calc(100dvh - ${insets.top + insets.bottom + 16}px)`,
        }}
        className="window-glass flex min-h-0 flex-col overflow-hidden rounded-none"
      >
        {titleBar}
        <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
      </motion.section>
      <div ref={constraintsRef} aria-hidden style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: -1 }} />
    </>
  );
}
