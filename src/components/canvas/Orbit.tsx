"use client";

import { motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "@/components/ThemeProvider";
import type { PortfolioCategory } from "@/lib/cms";
import { ORBIT_VIEWS, WORK_RINGS, WORK_RINGS_ENABLED, type ViewId } from "@/lib/canvas";
import { flashFrame } from "@/lib/flash";

/** Orbit radius in px. The galaxy camera looks at the core, so it sits dead centre. */
export function orbitRadius(width: number, height = 900) {
  if (width < 640) return 82;
  return Math.round(Math.min(148, Math.max(112, Math.min(width, height) * 0.15)));
}

/** Room the orbit and its labels (including the Work rings) take up. */
export function orbitFootprint(width: number, height?: number) {
  const labelRoom = WORK_RINGS_ENABLED ? (width < 640 ? 64 : 84) : width < 640 ? 34 : 44;
  return orbitRadius(width, height) + labelRoom;
}

type Target =
  | { kind: "view"; id: ViewId; label: string; angle: number }
  | { kind: "ring"; id: PortfolioCategory | null; label: string; angle: number };

const VIEW_ANGLE_START = -135; // four words on the diagonals, so none reads sideways
const SNAP_DISTANCE = 40;
/** How long a hold on a word (or on it with the dot) takes to fill its ring and select it. */
const HOLD_MS = 900;
const SPRING = { type: "spring", stiffness: 420, damping: 32 } as const;
/** One full turn of the orbit, in seconds: slow enough to read as drift, not motion. */
const ORBIT_PERIOD = 180;

function polar(radius: number, degrees: number) {
  const rad = (degrees * Math.PI) / 180;
  return { x: Math.cos(rad) * radius, y: Math.sin(rad) * radius };
}

interface OrbitProps {
  view: ViewId | null;
  ring: PortfolioCategory | null;
  width: number;
  height: number;
  onView: (view: ViewId | null) => void;
  onRing: (ring: PortfolioCategory | null) => void;
  showHint: boolean;
  /** Hold the drift, e.g. while Core Run has the sky. */
  frozen?: boolean;
}

export default function Orbit({ view, ring, width, height, onView, onRing, showHint, frozen = false }: OrbitProps) {
  const R = orbitRadius(width, height);
  const compact = width < 640;
  const ringRadius = R + (compact ? 50 : 62);

  // The section words drift around the core. Hovering, focusing or dragging
  // holds them still so nothing moves under the pointer; motion pause stops it.
  const { motionPaused } = useTheme();
  const [spin, setSpin] = useState(0);
  const [held, setHeld] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const targets = useMemo<Target[]>(() => {
    const views: Target[] = ORBIT_VIEWS.map((item, index) => ({
      kind: "view",
      id: item.id,
      label: item.label,
      angle: VIEW_ANGLE_START + spin + (360 / ORBIT_VIEWS.length) * index,
    }));
    if (view !== "work" || !WORK_RINGS_ENABLED) return views;
    const ringItems = [{ id: null, label: "All" }, ...WORK_RINGS];
    const spread = compact ? 30 : 25;
    const rings: Target[] = ringItems.map((item, index) => ({
      kind: "ring",
      id: item.id,
      label: item.label,
      angle: -90 - (spread * (ringItems.length - 1)) / 2 + spread * index,
    }));
    return [...views, ...rings];
  }, [view, compact, spin]);

  const pointFor = useCallback(
    (target: Target) => polar(target.kind === "view" ? R : ringRadius, target.angle),
    [R, ringRadius]
  );

  const activeTarget = useMemo(() => {
    if (view === "work" && WORK_RINGS_ENABLED) return targets.find((t) => t.kind === "ring" && t.id === ring) ?? null;
    return targets.find((t) => t.kind === "view" && t.id === view) ?? null;
  }, [targets, view, ring]);
  // The dot lives on the sun; picking a section never moves it away.
  const rest = { x: 0, y: 0 };
  const keyOf = (target: Target) => `${target.kind}-${target.id ?? "all"}`;
  const [hoverKey, setHoverKey] = useState<string | null>(null);
  const [pressKey, setPressKey] = useState<string | null>(null);

  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const dragOrigin = useRef<{ px: number; py: number; moved: boolean } | null>(null);

  const nearest = useMemo(() => {
    if (!drag) return null;
    let best: Target | null = null;
    let bestDistance = SNAP_DISTANCE;
    for (const target of targets) {
      const p = pointFor(target);
      const d = Math.hypot(p.x - drag.x, p.y - drag.y);
      if (d < bestDistance) {
        best = target;
        bestDistance = d;
      }
    }
    return best;
  }, [drag, targets, pointFor]);

  const commit = useCallback(
    (target: Target) => {
      if (target.kind === "view") onView(target.id);
      else onRing(target.id);
    },
    [onView, onRing]
  );

  const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {}
    dragOrigin.current = { px: event.clientX, py: event.clientY, moved: false };
    setDrag({ x: 0, y: 0 });
  };

  const onPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const origin = dragOrigin.current;
    if (!origin) return;
    const dx = event.clientX - origin.px;
    const dy = event.clientY - origin.py;
    if (!origin.moved && Math.hypot(dx, dy) < 4) return;
    origin.moved = true;
    const x = dx;
    const y = dy;
    // Tether: free inside the orbit, then rubber-bands toward a soft limit.
    const limit = ringRadius + 48;
    const length = Math.hypot(x, y);
    const eased = length <= R ? length : R + (limit - R) * (1 - Math.exp(-(length - R) / (limit - R)));
    const k = length > 0 ? eased / length : 1;
    setDrag({ x: x * k, y: y * k });
  };

  const endDrag = () => {
    const origin = dragOrigin.current;
    dragOrigin.current = null;
    if (origin?.moved && nearest) commit(nearest);
    else if (origin && !origin.moved && view) onView(null);
    setDrag(null);
  };

  const still = held || Boolean(drag) || motionPaused || reduced || frozen;
  useEffect(() => {
    if (still) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      setSpin((value) => (value + (360 * dt) / (ORBIT_PERIOD * 1000)) % 360);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [still]);

  const follow = drag ? { duration: 0 } : SPRING;
  const handle = drag ?? rest;
  const armed = nearest;

  // Holding: the dot dragged onto a word, or a press held on the word itself.
  // Its ring fills; when full the section opens without letting go.
  const holdTarget =
    (armed && armed !== activeTarget ? armed : null) ??
    targets.find((t) => keyOf(t) === pressKey && t !== activeTarget) ??
    null;
  const holdKey = holdTarget ? keyOf(holdTarget) : null;
  const [progress, setProgress] = useState(0);
  const latest = useRef({ holdTarget, commit });
  useEffect(() => {
    latest.current = { holdTarget, commit };
  });
  useEffect(() => {
    if (!holdKey) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProgress(0);
      return;
    }
    const start = performance.now();
    let frame = 0;
    // Frames only paint the ring; the timer decides, so it fires even when frames are throttled.
    const tick = (now: number) => {
      setProgress(Math.min(1, (now - start) / HOLD_MS));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const timer = window.setTimeout(() => {
      cancelAnimationFrame(frame);
      setProgress(1);
      const { holdTarget: target, commit: select } = latest.current;
      if (target) {
        // A full ring lands with one inverted impact frame, then the cut.
        flashFrame();
        select(target);
      }
      // Let go on the user's behalf: the dot springs home, the press ends.
      dragOrigin.current = null;
      setDrag(null);
      setPressKey(null);
    }, HOLD_MS);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [holdKey]);

  // The line from the sun shows only while hovering or holding a word, or dragging.
  const hoverTarget = targets.find((t) => keyOf(t) === (pressKey ?? hoverKey)) ?? null;
  const lineTo = drag && (drag.x !== 0 || drag.y !== 0) ? drag : hoverTarget ? pointFor(hoverTarget) : null;

  // Roving focus between labels with arrow keys.
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onLabelKey = (event: React.KeyboardEvent, index: number) => {
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + targets.length) % targets.length;
    labelRefs.current[next]?.focus();
  };

  const size = (ringRadius + 140) * 2;

  return (
    <nav
      aria-label="Sections"
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className="pointer-events-none fixed left-1/2 top-1/2 z-20"
      style={{ width: 0, height: 0 }}
    >
      <svg
        aria-hidden
        width={size}
        height={size}
        viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`}
        className="absolute overflow-visible"
        style={{ left: -size / 2, top: -size / 2 }}
      >
        {/* The orbit itself: one hairline ring, the circle around the sun in the reference drawing. */}
        <circle cx={0} cy={0} r={R} fill="none" stroke="var(--paper)" strokeWidth={1.5} />
        {view === "work" && WORK_RINGS_ENABLED && (
          <path
            d={(() => {
              const rings = targets.filter((t) => t.kind === "ring");
              const a = pointFor(rings[0]);
              const b = pointFor(rings[rings.length - 1]);
              return `M ${a.x} ${a.y} A ${ringRadius} ${ringRadius} 0 0 1 ${b.x} ${b.y}`;
            })()}
            fill="none"
            stroke="var(--paper)"
            strokeWidth={1.5}
            className="orbit-fade"
          />
        )}
        {lineTo && (
          <line
            x1={0}
            y1={0}
            x2={lineTo.x}
            y2={lineTo.y}
            stroke="var(--paper)"
            strokeWidth={1.5}
          />
        )}
        {targets.map((target) => {
          const p = pointFor(target);
          const active = activeTarget === target;
          const isArmed = armed === target;
          // Satellite dots sitting on the ring; the armed one swells a little.
          const r = isArmed ? 5 : 3.5;
          const holding = holdTarget === target;
          const ringR = 9;
          return (
            <g key={`dot-${target.kind}-${target.id ?? "all"}`}>
              {/* The selected section keeps a full ring; a held one fills its ring clockwise. */}
              <circle
                cx={p.x}
                cy={p.y}
                r={ringR}
                fill="none"
                stroke="var(--signal)"
                strokeWidth={1.5}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={active ? 0 : holding ? 1 - progress : 1}
                transform={`rotate(-90 ${p.x} ${p.y})`}
                style={{ opacity: active || holding ? 1 : 0 }}
              />
              <circle
                cx={p.x}
                cy={p.y}
                r={r}
                fill={active || holding ? "var(--signal)" : "var(--paper)"}
                stroke="var(--ink)"
                strokeWidth={1.5}
                paintOrder="stroke"
                style={{ transition: "r var(--dur-fast) steps(2, end)" }}
              />
            </g>
          );
        })}
        {targets.map((target) => {
          const key = `${target.kind}-${target.id ?? "all"}`;
          const base = target.kind === "view" ? R : ringRadius;
          const bottom = Math.sin((target.angle * Math.PI) / 180) > 0.2;
          const fontSize = compact ? 11 : 12;
          // Text sits on the outside of its arc: above a top arc, below a bottom one.
          const r = base + 14 + (bottom ? fontSize * 0.72 : 0);
          // Words fade briefly as they pass the sides, where the arc flips direction.
          const side = Math.abs(Math.sin((target.angle * Math.PI) / 180));
          const settle = Math.min(1, side / 0.12);
          const span = 40;
          const a = polar(r, target.angle - span);
          const b = polar(r, target.angle + span);
          const d = bottom
            ? `M ${b.x} ${b.y} A ${r} ${r} 0 0 0 ${a.x} ${a.y}`
            : `M ${a.x} ${a.y} A ${r} ${r} 0 0 1 ${b.x} ${b.y}`;
          const lit =
            activeTarget === target || (target.kind === "view" && target.id === view) || armed === target || hoverTarget === target;
          return (
            <g key={`label-${key}`} className={target.kind === "ring" ? "orbit-fade" : undefined}>
              <path id={`orbit-arc-${key}`} d={d} fill="none" />
              <text
                fontSize={fontSize}
                fill={lit ? "var(--text-primary)" : "var(--text-secondary)"}
                style={{ transition: "fill var(--dur-fast)" }}
                fontFamily="var(--font-title)"
                fontWeight={600}
                letterSpacing="0.14em"
                // An ink edge knocks the word out of any ray drifting behind it; invisible on the sky.
                stroke="var(--ink)"
                strokeWidth={4}
                strokeLinejoin="round"
                paintOrder="stroke"
                opacity={lit ? 1 : settle}
              >
                <textPath href={`#orbit-arc-${key}`} startOffset="50%" textAnchor="middle">
                  {target.label.toUpperCase()}
                </textPath>
              </text>
            </g>
          );
        })}
      </svg>

      {targets.map((target, index) => {
        const p = polar((target.kind === "view" ? R : ringRadius) + (compact ? 16 : 20), target.angle);
        const active = activeTarget === target || (target.kind === "view" && target.id === view);
        return (
          <button
            key={`${target.kind}-${target.id ?? "all"}`}
            ref={(el) => {
              labelRefs.current[index] = el;
            }}
            type="button"
            onClick={() => commit(target)}
            onKeyDown={(event) => onLabelKey(event, index)}
            onPointerEnter={() => {
              setHeld(true);
              setHoverKey(keyOf(target));
            }}
            onPointerLeave={() => {
              setHeld(false);
              setHoverKey(null);
              setPressKey(null);
            }}
            onPointerDown={(event) => {
              if (event.button === 0) setPressKey(keyOf(target));
            }}
            onPointerUp={() => setPressKey(null)}
            onPointerCancel={() => setPressKey(null)}
            aria-current={active ? (target.kind === "view" ? "page" : "true") : undefined}
            // Visible text is the curved SVG label; this is its hit target and accessible name.
            className="orbit-hit pointer-events-auto absolute flex min-h-8 min-w-14 items-center justify-center whitespace-nowrap rounded-full px-2 text-[11px] uppercase tracking-[0.16em] text-transparent"
            style={{ left: p.x, top: p.y, transform: "translate(-50%, -50%)" }}
          >
            {target.label}
          </button>
        );
      })}

      <motion.button
        type="button"
        aria-label={view ? "Drag onto another section, or press to return to the start" : "Drag onto a section"}
        aria-describedby="orbit-hint"
        onPointerDown={onPointerDown}
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={() => {
          dragOrigin.current = null;
          setDrag(null);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            labelRefs.current[0]?.focus();
          }
        }}
        initial={false}
        animate={{ x: handle.x, y: handle.y }}
        transition={follow}
        className="pointer-events-auto absolute -left-[22px] -top-[22px] flex size-11 cursor-grab touch-none items-center justify-center active:cursor-grabbing"
      >
        <span
          className="block rounded-full"
          style={{
            width: drag ? 20 : 16,
            height: drag ? 20 : 16,
            // An ink dot ringed in paper, sitting on the starburst's white point; dragged out over the sky it fills with paper.
            background: drag ? "var(--paper)" : "var(--core-handle)",
            boxShadow: drag ? "0 0 0 1.5px var(--ink)" : "0 0 0 1.5px var(--paper)",
            transition: "width var(--dur-fast) steps(2, end), height var(--dur-fast) steps(2, end)",
          }}
        />
      </motion.button>

      <p
        id="orbit-hint"
        className="absolute left-0 whitespace-nowrap font-mono text-[11px] font-medium uppercase tracking-[0.04em] transition-opacity duration-300"
        style={{
          top: R + (compact ? 44 : 58),
          transform: "translateX(-50%)",
          color: "var(--text-tertiary)",
          opacity: showHint && !drag ? 1 : 0,
        }}
      >
        Drag the dot onto a word, or pick one.
      </p>
    </nav>
  );
}
