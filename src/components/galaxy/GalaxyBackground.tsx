"use client";

import { useEffect, useRef, useState } from "react";
import { GalaxyEngine, type SkyMode } from "./engine";
import CoreRunHud from "./CoreRunHud";

interface GalaxyBackgroundProps {
  motionPaused: boolean;
  /** The sky's palette. The arcade always plays in painted colour. */
  mode?: SkyMode;
  /** Whether the Core Run mini game is open. */
  runOpen: boolean;
  onExitRun: () => void;
  /** Called once if WebGL can't start, so the host can fall back to CSS. */
  onUnavailable?: () => void;
}

/**
 * The arcade's screen: the galaxy Core Run is flown through. Mounted only while
 * the game is open, and loaded client-only (three.js + WebGL) via `next/dynamic`,
 * so it never runs during SSR and stays out of the initial bundle.
 */
export default function GalaxyBackground({
  motionPaused,
  mode = "anime",
  runOpen,
  onExitRun,
  onUnavailable,
}: GalaxyBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [engine, setEngine] = useState<GalaxyEngine | null>(null);
  // Initial values for the engine constructor; later changes go through setters.
  const initial = useRef({ motionPaused, mode });
  const unavailableRef = useRef(onUnavailable);
  useEffect(() => {
    unavailableRef.current = onUnavailable;
  }, [onUnavailable]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let instance: GalaxyEngine | null = null;
    try {
      instance = new GalaxyEngine(canvas, initial.current);
    } catch {
      unavailableRef.current?.();
      return;
    }
    // Deliberate: the engine is created from a DOM node, so it can only exist
    // after mount.
    setEngine(instance);
    if (process.env.NODE_ENV !== "production") {
      (window as Window & { __galaxy?: GalaxyEngine }).__galaxy = instance;
    }
    return () => {
      instance?.dispose();
      setEngine(null);
    };
  }, []);

  useEffect(() => engine?.setMotionPaused(motionPaused), [engine, motionPaused]);
  useEffect(() => engine?.setMode(mode), [engine, mode]);

  useEffect(() => {
    if (!engine) return;
    if (runOpen) engine.startRun();
    else engine.exitRun();
  }, [engine, runOpen]);

  return (
    <>
      <div aria-hidden className="absolute inset-0 z-0 pointer-events-none">
        <canvas ref={canvasRef} className="block h-full w-full" />
        {/* Soft vignette, like the corners of a small screen. */}
        <div
          className="absolute inset-0"
          style={{
            background: "radial-gradient(ellipse 120% 90% at 50% 45%, transparent 55%, color-mix(in srgb, var(--ink) 45%, transparent) 100%)",
          }}
        />
      </div>
      {runOpen && engine && <CoreRunHud engine={engine} onExit={onExitRun} />}
    </>
  );
}
