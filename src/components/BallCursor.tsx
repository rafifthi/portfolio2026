"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** What counts as "something you can act on" for the hover swell. */
const INTERACTIVE = 'a, button, [role="button"], summary, label, select, [data-cursor="grow"]';
/** Where the real text caret is more useful than the ball. */
const TEXT_ENTRY = 'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, [contenteditable="true"]';

/**
 * A small star-cream ball replaces the system pointer on mouse and trackpad.
 * It inverts whatever it crosses (difference blend), swells over anything
 * clickable, tightens while pressed, and steps aside for text fields. Touch
 * screens and the admin keep their native pointer.
 */
export default function BallCursor() {
  const pathname = usePathname();
  const enabled = !pathname?.startsWith("/admin");
  const outer = useRef<HTMLDivElement>(null);
  const ball = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches) return;

    const root = document.documentElement;
    root.classList.add("ball-cursor");
    let pressed = false;
    let hovering = false;

    const paint = () => {
      const scale = pressed ? (hovering ? 1.2 : 0.7) : hovering ? 1.8 : 1;
      if (ball.current) ball.current.style.transform = `scale(${scale})`;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      const el = outer.current;
      if (!el) return;
      el.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      const target = event.target instanceof Element ? event.target : null;
      const inText = Boolean(target?.closest(TEXT_ENTRY));
      el.style.opacity = inText ? "0" : "1";
      const next = !inText && Boolean(target?.closest(INTERACTIVE));
      if (next !== hovering) {
        hovering = next;
        paint();
      }
    };
    const onDown = () => {
      pressed = true;
      paint();
    };
    const onUp = () => {
      pressed = false;
      paint();
    };
    const onLeave = () => {
      if (outer.current) outer.current.style.opacity = "0";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      root.classList.remove("ball-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={outer} aria-hidden className="ball-cursor-layer">
      <div ref={ball} className="ball-cursor-ball" />
    </div>
  );
}
