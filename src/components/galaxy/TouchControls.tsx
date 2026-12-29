"use client";

import { useRef, useState } from "react";
import type { GalaxyEngine } from "./engine";

/** How far the knob travels from the middle, in px. */
const REACH = 42;
/** Slack around the middle, as a share of REACH, so a resting thumb doesn't steer. */
const DEAD_ZONE = 0.14;
/** Push the stick this far up or down (share of REACH) to speed up or ease off. */
const THROTTLE_AT = 0.45;

const SEE_THROUGH = "color-mix(in srgb, var(--ink) 35%, transparent)";

function capture(e: React.PointerEvent<HTMLElement>) {
  try {
    e.currentTarget.setPointerCapture(e.pointerId);
  } catch {
    // Capture is a nicety (keeps control if the thumb slides off); never block input on it.
  }
}

/** Analog stick: sideways steers by how far it's pushed, up speeds up, down eases off. */
export function TouchStick({ engine }: { engine: GalaxyEngine }) {
  const knob = useRef<HTMLSpanElement>(null);
  const pointer = useRef<number | null>(null);

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointer.current !== e.pointerId) return;
    const box = e.currentTarget.getBoundingClientRect();
    let x = (e.clientX - box.left - box.width / 2) / REACH;
    let y = (e.clientY - box.top - box.height / 2) / REACH;
    const length = Math.hypot(x, y);
    if (length > 1) {
      x /= length;
      y /= length;
    }
    // Written straight to the element: the knob has to keep up with the thumb.
    if (knob.current) knob.current.style.transform = `translate(${x * REACH}px, ${y * REACH}px)`;
    // Full lock comes a little before the rim, so a diagonal still steers hard.
    const steer = Math.abs(x) < DEAD_ZONE ? 0 : Math.max(-1, Math.min(1, x * 1.35));
    engine.setInput({ steer, boost: y < -THROTTLE_AT, brake: y > THROTTLE_AT });
  };

  const release = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointer.current !== e.pointerId) return;
    pointer.current = null;
    if (knob.current) knob.current.style.transform = "";
    engine.setInput({ steer: 0, boost: false, brake: false });
  };

  return (
    // The touch area is wider than the drawn ring, so a thumb that lands short still counts.
    <div
      className="flex size-[152px] items-center justify-center"
      style={{ touchAction: "none", WebkitTouchCallout: "none" }}
      aria-label="Stick: steer, push up to speed up, pull down to ease off"
      role="img"
      onPointerDown={(e) => {
        if (pointer.current !== null) return;
        pointer.current = e.pointerId;
        capture(e);
        move(e);
      }}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <div
        className="pointer-events-none relative flex size-[124px] items-center justify-center rounded-full"
        style={{ background: SEE_THROUGH, border: "1.5px solid color-mix(in srgb, var(--paper) 60%, transparent)" }}
      >
        <svg aria-hidden viewBox="0 0 124 124" className="absolute inset-0" fill="var(--paper)" opacity={0.7}>
          {[0, 90, 180, 270].map((deg) => (
            <path key={deg} d="M62 7l6 8H56z" transform={`rotate(${deg} 62 62)`} />
          ))}
        </svg>
        <span
          ref={knob}
          className="size-14 rounded-full"
          style={{
            background: "color-mix(in srgb, var(--paper) 35%, transparent)",
            border: "1.5px solid var(--paper)",
          }}
        />
      </div>
    </div>
  );
}

/** Hold to keep firing, tap for one shot. */
export function FireButton({ engine }: { engine: GalaxyEngine }) {
  const pointer = useRef<number | null>(null);
  const [held, setHeld] = useState(false);

  const release = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (pointer.current !== e.pointerId) return;
    pointer.current = null;
    setHeld(false);
    engine.setInput({ fire: false });
  };

  return (
    <button
      type="button"
      className="mb-3 mr-2 flex size-24 items-center justify-center rounded-full font-mono text-[13px] font-medium uppercase tracking-[0.04em]"
      style={{
        touchAction: "none",
        WebkitTouchCallout: "none",
        border: "1.5px solid var(--signal)",
        background: held ? "var(--signal)" : SEE_THROUGH,
        color: held ? "var(--ink)" : "var(--paper)",
      }}
      onPointerDown={(e) => {
        if (pointer.current !== null) return;
        pointer.current = e.pointerId;
        capture(e);
        setHeld(true);
        engine.setInput({ fire: true });
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      Fire
    </button>
  );
}
