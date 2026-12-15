"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { TitleStack } from "@/components/TitleCard";
import type { GalaxyEngine, RunHud, RunInput } from "./engine";

interface CoreRunHudProps {
  engine: GalaxyEngine;
  onExit: () => void;
}

const KEY_MAP: Record<string, keyof RunInput> = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "boost",
  KeyW: "boost",
  ArrowDown: "brake",
  KeyS: "brake",
};

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  const cs = Math.floor((seconds * 100) % 100);
  return `${m}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}

/** HUD, controls and result screens for the Core Run mini game, printed in ink and paper. */
export default function CoreRunHud({ engine, onExit }: CoreRunHudProps) {
  const [hud, setHud] = useState<RunHud | null>(null);
  const [touch, setTouch] = useState(false);
  const pointers = useRef(new Map<number, "left" | "right">());
  const exitRef = useRef(onExit);
  useEffect(() => {
    exitRef.current = onExit;
  }, [onExit]);

  useEffect(() => {
    engine.onHud(setHud);
    return () => engine.onHud(null);
  }, [engine]);

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTouch(coarse);
    engine.setAutoBoost(coarse);
    return () => engine.setAutoBoost(false);
  }, [engine]);

  // Keyboard. Capture phase so Escape exits the game before the desktop's own
  // Escape handler (which closes windows) sees it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const down = e.type === "keydown";
      const mapped = KEY_MAP[e.code];
      if (mapped) {
        e.preventDefault();
        engine.setInput({ [mapped]: down });
        return;
      }
      if (!down) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        exitRef.current();
      } else if (e.code === "KeyP" || e.code === "Space") {
        e.preventDefault();
        engine.togglePause();
      } else if (e.code === "Enter" || e.code === "KeyR") {
        const phase = engine.currentPhase;
        if (phase === "crashed" || phase === "finished") {
          e.preventDefault();
          engine.startRun();
        }
      }
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("keyup", onKey, true);
    const release = () => engine.setInput({ left: false, right: false, boost: false, brake: false });
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("keyup", onKey, true);
      window.removeEventListener("blur", release);
      release();
    };
  }, [engine]);

  const syncTouchSteer = () => {
    const sides = [...pointers.current.values()];
    engine.setInput({ left: sides.includes("left"), right: sides.includes("right") });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Capture is a nicety (keeps steering if the finger slides off); never block input on it.
    }
    pointers.current.set(e.pointerId, e.clientX < window.innerWidth / 2 ? "left" : "right");
    syncTouchSteer();
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, e.clientX < window.innerWidth / 2 ? "left" : "right");
    syncTouchSteer();
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    syncTouchSteer();
  };

  const ink = "var(--paper)";
  const inkSoft = "var(--paper-dim)";

  if (!hud) return null;
  const progress = 1 - hud.remaining / hud.total;
  const ended = hud.phase === "crashed" || hud.phase === "finished";

  const ghostButton =
    "ink-control inline-flex min-h-8 items-center gap-1.5 px-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.04em]";
  const mono = "font-mono text-[11px] font-medium uppercase tracking-[0.04em]";

  return (
    <div
      className="fixed inset-0 select-none"
      style={{ zIndex: 9000, color: ink, fontFamily: "var(--font-text)", touchAction: "none", animation: "core-run-in 600ms ease both" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      role="application"
      aria-label="Core Run mini game"
    >
      {/* Top bar */}
      <div
        className="absolute left-0 right-0 top-0 flex items-start justify-between gap-4 px-5 sm:px-8"
        style={{ paddingTop: "calc(1.25rem + env(safe-area-inset-top))" }}
      >
        {/* HUD blocks sit on ink knockouts so the speed lines never run through the type. */}
        <div className="-m-2 min-w-0 p-2" style={{ background: "var(--ink)" }}>
          <p className={mono} style={{ color: inkSoft }}>
            Core Run
          </p>
          {/* Shields: square pips, solid while they hold, an empty frame once spent. */}
          <div className="mt-2 flex items-center gap-1.5" aria-label={`${hud.shields} shields left`}>
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="size-2.5"
                style={{ background: i < hud.shields ? "var(--signal)" : "transparent", boxShadow: "inset 0 0 0 1.5px var(--signal)" }}
              />
            ))}
          </div>
          <div className="mt-3 h-[1.5px] w-44 sm:w-56" style={{ background: "var(--paper-faint)" }}>
            <div className="h-[1.5px]" style={{ width: `${progress * 100}%`, background: ink }} />
          </div>
          <p className={`mt-2 tabular-nums ${mono}`} style={{ color: inkSoft }}>
            {hud.remaining.toLocaleString()} m to the core
          </p>
        </div>
        <div className="flex items-center gap-1" style={{ background: "var(--ink)" }} onPointerDown={(e) => e.stopPropagation()}>
          {!ended && (
            <button type="button" className={ghostButton} onClick={() => engine.togglePause()}>
              <Icon name={hud.phase === "paused" ? "Play" : "Pause"} size={13} />
              {hud.phase === "paused" ? "Resume" : "Pause"}
            </button>
          )}
          <button type="button" className={ghostButton} onClick={onExit} aria-label="Exit Core Run">
            Exit <Icon name="X" size={13} />
          </button>
        </div>
      </div>

      {/* Message */}
      {!ended && hud.phase !== "countdown" && (
        <p
          key={hud.message}
          // A line of dialogue on an ink knockout: cut in, held, cut out.
          className="absolute left-1/2 top-[24%] -translate-x-1/2 px-2 py-0.5 text-center font-serif text-[17px]"
          style={{ color: ink, background: "var(--ink)", animation: "core-run-fade 3.2s linear forwards" }}
        >
          {hud.message}
        </p>
      )}

      {/* Countdown */}
      {hud.phase === "countdown" && (
        <p
          key={hud.countdown}
          // Each number is its own cut: no pop, no fade.
          className="title-print absolute left-1/2 top-[22%] font-display text-[9rem] font-bold leading-none tracking-[-0.035em]"
          style={{ transformOrigin: "center", translate: "-50% 0" }}
          aria-live="assertive"
        >
          {hud.countdown}
        </p>
      )}

      {/* Bottom bar */}
      {!ended && (
        <div
          className="absolute bottom-0 left-0 right-0 flex items-end justify-between gap-4 px-5 sm:px-8"
          style={{ paddingBottom: "calc(1.25rem + env(safe-area-inset-bottom))" }}
        >
          <p className="-m-1.5 flex items-baseline gap-1.5 p-1.5" style={{ background: "var(--ink)" }}>
            <span className="font-mono text-5xl font-medium tabular-nums leading-none">{hud.speed}</span>
            <span className={mono} style={{ color: inkSoft }}>km/h</span>
          </p>
          <p className={`hidden px-2 py-1 text-center leading-relaxed sm:block ${mono}`} style={{ color: inkSoft, background: "var(--ink)" }}>
            {touch ? (
              "Touch left or right to steer"
            ) : (
              <>
                ← → or A / D to steer · hold ↑ / W to push · ↓ / S to ease off
                <br />P to pause · Esc to leave
              </>
            )}
          </p>
          <p className="px-1.5 py-1 font-mono text-sm font-medium tabular-nums" style={{ background: "var(--ink)" }}>
            {formatTime(hud.elapsed)}
          </p>
        </div>
      )}
      {touch && !ended && hud.phase === "countdown" && (
        <p className={`absolute bottom-24 left-0 right-0 text-center sm:hidden ${mono}`} style={{ color: inkSoft }}>
          Hold the left or right half of the screen to steer
        </p>
      )}

      {/* Paused */}
      {hud.phase === "paused" && (
        <div className="absolute inset-0 flex items-center justify-center" onPointerDown={(e) => e.stopPropagation()}>
          <div className="window-glass px-8 py-6 text-center">
            <p className="font-display text-[1.75rem] font-bold uppercase leading-none">Paused</p>
            <button
              type="button"
              className={`mt-5 inline-flex min-h-9 items-center gap-2 px-4 ${mono}`}
              style={{ background: ink, color: "var(--ink)" }}
              onClick={() => engine.togglePause()}
              autoFocus
            >
              <Icon name="Play" size={14} /> Resume
            </button>
          </div>
        </div>
      )}

      {/* Result: an episode card. On a finish the core's rays flood the screen first, then it cuts in. */}
      {ended && (
        <div
          className="title-card-ground absolute inset-0 flex flex-col items-start justify-center px-[8vw]"
          style={{
            background: "var(--ink)",
            animation: `core-run-cut 1ms linear ${hud.phase === "finished" ? "1.4s" : "0.7s"} backwards`,
          }}
          onPointerDown={(e) => e.stopPropagation()}
          role="dialog"
          aria-label={hud.message}
        >
          <TitleStack
            kicker={["Core", "Run"]}
            title={hud.phase === "finished" ? "Arrived" : "Run over"}
            data={[
              hud.phase === "finished" ? formatTime(hud.elapsed) : `${hud.remaining.toLocaleString()} m short of the core`,
              hud.newBest ? "New best time" : hud.best ? `Best ${formatTime(hud.best)}` : "No finish recorded yet",
            ]}
          />
          <p className="mt-6 font-serif text-[17px]">{hud.message}</p>
          <div className="mt-8 flex flex-wrap gap-2">
            <button
              type="button"
              className={`min-h-10 px-5 ${mono}`}
              style={{ background: ink, color: "var(--ink)" }}
              onClick={() => engine.startRun()}
              autoFocus
            >
              Run again
            </button>
            <button type="button" className={`ink-control min-h-10 px-5 ${mono}`} style={{ boxShadow: `inset 0 0 0 1.5px ${ink}` }} onClick={onExit}>
              Back to desktop
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
