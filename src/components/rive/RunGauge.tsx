"use client";

import { useEffect, useState } from "react";
import { RuntimeLoader, useRive, useViewModelInstanceNumber } from "@rive-app/react-canvas";

// Served from this site (scripts/copy-rive-wasm.mjs), not a public CDN.
RuntimeLoader.setWasmUrl("/rive/rive.wasm");

/** The speed arc sweeps three quarters of the circle. */
const SWEEP = 75;

/**
 * Core Run's dial, drawn by Rive (the RunGauge artboard in companion.riv): the
 * outer arc is speed, the inner ring is how far the run has come. Both are
 * bound to the artboard's view model and fed from the engine's HUD updates.
 */
export default function RunGauge({ speed, distance }: { speed: number; distance: number }) {
  // An older companion.riv without the RunGauge artboard: the numbers stand alone.
  const [missing, setMissing] = useState(false);
  const { rive, RiveComponent } = useRive({
    src: "/rive/companion.riv",
    artboard: "RunGauge",
    stateMachines: "Companion State Machine",
    autoplay: true,
    autoBind: true,
    onLoadError: () => setMissing(true),
  });
  const instance = rive?.viewModelInstance ?? null;
  const { setValue: setSpeed } = useViewModelInstanceNumber("speed", instance);
  const { setValue: setDistance } = useViewModelInstanceNumber("distance", instance);

  useEffect(() => {
    if (!instance) return;
    setSpeed(Math.max(0, Math.min(1, speed)) * SWEEP);
    setDistance(Math.max(0, Math.min(1, distance)) * 100);
  }, [instance, speed, distance, setSpeed, setDistance]);

  if (missing) return null;
  return <RiveComponent aria-hidden className="h-full w-full" />;
}
