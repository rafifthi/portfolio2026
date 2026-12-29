"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";

interface TourStep {
  /** The `data-tour` name of what the tip points at. */
  target: string;
  title: string;
  body: string;
}

function tourSteps(casesLocked: boolean): TourStep[] {
  return [
    { target: "objects", title: "Click anything to open it", body: "Everything is one click away. To put it back, use the close button or click outside it." },
    {
      target: "work",
      title: "Start with the case studies",
      body: casesLocked ? "The work, grouped by kind. It needs a password, which you can ask me for." : "The work, grouped by kind. Some have a prototype you can try inside.",
    },
    { target: "shelf", title: "What I watch and listen to", body: "Albums, films and series on one shelf. Pick an album to hear a preview." },
    { target: "arcade", title: "There is a game", body: "Core Run is a short flight through an asteroid field. It works with a keyboard or by touch." },
    { target: "light", title: "Day or night", body: "Switch the whole site between light and dark. Brightness and sound are in the settings beside it." },
    { target: "search", title: "Search everything", body: "Apps, notes, films and answers about me. On a keyboard, press ⌘K or Ctrl K." },
    { target: "dock", title: "Mail, messages and the rest", body: "Apps holds everything, my social links included. The tools I use are in Finder." },
  ];
}

/** Narrow enough to stand beside the Dock on a phone. */
const TIP_WIDTH = "min(280px, calc(100vw - 104px))";
const MARGIN = 12;
const GAP = 14;
const PAD = 8;

interface Placement {
  hole: { top: number; left: number; width: number; height: number };
  tip: { top: number; left: number };
  side: "above" | "below" | "beside";
  /** Where the arrow sits along the tip. */
  arrow: number;
}

/** The visible element with that name. */
function findTarget(name: string) {
  return [...document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`)].reverse().find((node) => node.getClientRects().length > 0) ?? null;
}

/** The box around what is actually drawn: grid cells are wider than the objects in them. */
function bounds(target: HTMLElement) {
  const objects = [...target.querySelectorAll(".desk-object")];
  const rects = (objects.length > 0 ? objects : [target]).map((node) => node.getBoundingClientRect());
  const left = Math.min(...rects.map((rect) => rect.left));
  const top = Math.min(...rects.map((rect) => rect.top));
  return { left, top, width: Math.max(...rects.map((rect) => rect.right)) - left, height: Math.max(...rects.map((rect) => rect.bottom)) - top };
}

function place(target: HTMLElement, tip: HTMLElement): Placement {
  const rect = bounds(target);
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const width = tip.offsetWidth;
  const height = tip.offsetHeight;
  const hole = { top: rect.top - PAD, left: rect.left - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2 };
  const below = hole.top + hole.height + GAP;
  const side = below + height + MARGIN <= vh ? "below" : "above";
  // Something tall at the left edge, like the Dock on a phone, has room only beside it.
  const beside = hole.left + hole.width + GAP;
  if (side === "above" && hole.top - GAP - height < MARGIN && beside + width + MARGIN <= vw) {
    return { hole, side: "beside", tip: { top: Math.min(vh - height - MARGIN, Math.max(MARGIN, rect.top + rect.height / 2 - height / 2)), left: beside }, arrow: 0 };
  }
  const top = Math.max(MARGIN, side === "below" ? below : hole.top - GAP - height);
  const middle = rect.left + rect.width / 2;
  const left = Math.min(vw - width - MARGIN, Math.max(MARGIN, middle - width / 2));
  return { hole, side, tip: { top, left }, arrow: Math.min(width - 22, Math.max(22, middle - left)) };
}

function TourTips({ steps, onClose }: { steps: TourStep[]; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [placement, setPlacement] = useState<Placement | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const step = steps[index];
  const last = index === steps.length - 1;

  useLayoutEffect(() => {
    const target = findTarget(step.target);
    if (!target) return;
    target.scrollIntoView({ block: "nearest" });
    const update = () => tipRef.current && setPlacement(place(target, tipRef.current));
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
    };
  }, [step.target]);

  const move = useCallback(
    (by: number) => {
      if (index + by >= steps.length) return onClose();
      setIndex(Math.max(0, index + by));
    },
    [index, steps.length, onClose]
  );

  // The tip is hidden until it is placed, and a hidden button can't take focus.
  const placed = placement !== null;
  useEffect(() => {
    if (placed) nextRef.current?.focus({ preventScroll: true });
  }, [placed]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowRight") move(1);
      else if (event.key === "ArrowLeft") move(-1);
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move, onClose]);

  return (
    <div className="fixed inset-0 z-[70]" onClick={onClose}>
      {placement && <div aria-hidden className="tour-hole" style={placement.hole} />}
      <div
        ref={tipRef}
        role="dialog"
        aria-label="Guided tour"
        aria-describedby="tour-text"
        className="tour-tip"
        data-side={placement?.side}
        style={{ width: TIP_WIDTH, ...(placement?.tip ?? { top: 0, left: 0, visibility: "hidden" }) }}
        onClick={(event) => event.stopPropagation()}
      >
        {placement && placement.side !== "beside" && <span aria-hidden className="tour-arrow" style={{ left: placement.arrow }} />}
        <div id="tour-text" aria-live="polite">
          <h2 className="text-[13px] font-semibold leading-snug">{step.title}</h2>
          <p className="mt-1 text-[12px] leading-[1.5]" style={{ color: "var(--text-secondary)" }}>{step.body}</p>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <p className="text-[11px] tabular-nums" style={{ color: "var(--text-tertiary)" }}>{index + 1} of {steps.length}</p>
          <div className="flex gap-1.5">
            {index > 0 && <button type="button" onClick={() => move(-1)} className="tour-button">Back</button>}
            {!last && index === 0 && <button type="button" onClick={onClose} className="tour-button">Skip</button>}
            <button ref={nextRef} type="button" onClick={() => move(1)} className="tour-button" data-primary>{last ? "Done" : "Next"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface TourProps {
  open: boolean;
  casesLocked: boolean;
  onOpenChange: (open: boolean) => void;
}

/** The help button in the corner, and the tips it walks through. */
export default function Tour({ open, casesLocked, onOpenChange }: TourProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => onOpenChange(false), [onOpenChange]);

  // Hand focus back to the button when the tour ends.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) triggerRef.current?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open]);

  if (open) return <TourTips steps={tourSteps(casesLocked)} onClose={close} />;

  return (
    <div className="group fixed bottom-4 right-3 z-20 flex items-center gap-2 sm:bottom-5 sm:right-5">
      <span aria-hidden className="tour-hint">Show me around</span>
      <button ref={triggerRef} type="button" onClick={() => onOpenChange(true)} aria-label="Show me around" aria-haspopup="dialog" className="tour-trigger">
        <Icon name="CircleQuestionMark" size={20} />
      </button>
    </div>
  );
}
