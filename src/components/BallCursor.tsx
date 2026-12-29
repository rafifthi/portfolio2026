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
  const badge = useRef<HTMLDivElement>(null);
  const badgeLayer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches) return;

    const root = document.documentElement;
    root.classList.add("ball-cursor");
    let pressed = false;
    let hovering = false;
    // Over a case study the ball gives way to a badge that says what a click does.
    let label = "";

    const paint = () => {
      const scale = label ? 0 : pressed ? (hovering ? 1.2 : 0.7) : hovering ? 1.8 : 1;
      if (ball.current) ball.current.style.transform = `scale(${scale})`;
      if (badge.current) {
        if (label) badge.current.textContent = label;
        badge.current.style.opacity = label ? "1" : "0";
        badge.current.style.transform = `translate(14px, 14px) scale(${label ? (pressed ? 0.94 : 1) : 0.6})`;
      }
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      const el = outer.current;
      if (!el) return;
      const position = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      el.style.transform = position;
      if (badgeLayer.current) badgeLayer.current.style.transform = position;
      const target = event.target instanceof Element ? event.target : null;
      const inText = Boolean(target?.closest(TEXT_ENTRY));
      el.style.opacity = inText ? "0" : "1";
      const next = !inText && Boolean(target?.closest(INTERACTIVE));
      const nextLabel = target?.closest<HTMLElement>("[data-cursor-label]")?.dataset.cursorLabel ?? "";
      if (next !== hovering || nextLabel !== label) {
        hovering = next;
        label = nextLabel;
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
      label = "";
      paint();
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
    <>
      <div ref={outer} aria-hidden className="ball-cursor-layer">
        <div ref={ball} className="ball-cursor-ball" />
      </div>
      {/* Its own layer: the badge keeps its colours instead of inverting the page. */}
      <div ref={badgeLayer} aria-hidden className="ball-cursor-badge-layer">
        <div ref={badge} className="ball-cursor-badge" />
      </div>
    </>
  );
}
