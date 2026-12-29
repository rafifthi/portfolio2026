"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useTheme } from "@/components/ThemeProvider";

/** What counts as "something you can act on". */
const INTERACTIVE = 'a, button, [role="button"], summary, label, select, [data-cursor="grow"]';
/** Where the real text caret is more useful. */
const TEXT_ENTRY = 'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, [contenteditable="true"]';

/**
 * A black arrow that turns into a white pointing hand over anything clickable, in
 * place of the system pointer on mouse and trackpad. Touch screens and the admin
 * keep their native pointer, and the Customization menu turns it off.
 */
export default function BallCursor() {
  const pathname = usePathname();
  const { customCursor } = useTheme();
  const enabled = customCursor && !pathname?.startsWith("/admin");
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const root = document.documentElement;
    root.classList.add("ball-cursor");

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      const el = layer.current;
      if (!el) return;
      const target = event.target instanceof Element ? event.target : null;
      const inText = Boolean(target?.closest(TEXT_ENTRY));
      el.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      el.style.opacity = inText ? "0" : "1";
      el.dataset.shape = target?.closest(INTERACTIVE) ? "hand" : "arrow";
    };
    const onDown = () => layer.current?.setAttribute("data-pressed", "");
    const onUp = () => layer.current?.removeAttribute("data-pressed");
    const onLeave = () => {
      if (layer.current) layer.current.style.opacity = "0";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      root.classList.remove("ball-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  // The arrow's tip and the fingertip both sit on the pointer's exact position.
  return (
    <div ref={layer} aria-hidden className="cursor-layer" data-shape="arrow">
      <svg className="cursor-arrow" width="22" height="26" viewBox="0 0 22 26">
        <path d="M2 2v18.2l4.7-4.4 3.1 7.3 3.7-1.6-3.1-7.1h6.5z" fill="#000" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <svg className="cursor-hand" width="28" height="28" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M6 14V4a2 2 0 0 1 4 0v4a2 2 0 0 1 4 .7a2 2 0 0 1 4 1a2 2 0 0 1 4 1.3v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82z"
          fill="#fff"
          stroke="#000"
          strokeWidth="1.5"
        />
        <path d="M10 8v4M14 9v3M18 10v2.5" fill="none" stroke="#000" strokeWidth="1.3" />
      </svg>
    </div>
  );
}
