"use client";

import { useEffect } from "react";
import { RuntimeLoader, useRive, useViewModelInstanceNumber, useViewModelInstanceTrigger } from "@rive-app/react-canvas";

// Served from this site (scripts/copy-rive-wasm.mjs), not a public CDN.
RuntimeLoader.setWasmUrl("/rive/rive.wasm");

interface CompanionProps {
  xp: number;
  level: number;
  /** 0 to 1 through the current level. */
  progress: number;
  /** Changes each time the companion should celebrate. */
  celebrateKey: number;
  paused: boolean;
}

/**
 * The companion, drawn by Rive (public/rive/companion.riv). Its state machine
 * idles, perks up on hover and celebrates; the view model carries the
 * visitor's XP, level and progress, which fills the ring around it.
 */
export default function Companion({ xp, level, progress, celebrateKey, paused }: CompanionProps) {
  const { rive, RiveComponent } = useRive({
    src: "/rive/companion.riv",
    artboard: "Companion",
    stateMachines: "Companion State Machine",
    autoplay: true,
    autoBind: true,
  });
  const instance = rive?.viewModelInstance ?? null;
  const { setValue: setXp } = useViewModelInstanceNumber("xp", instance);
  const { setValue: setLevel } = useViewModelInstanceNumber("level", instance);
  const { setValue: setProgress } = useViewModelInstanceNumber("progress", instance);
  const { trigger: celebrate } = useViewModelInstanceTrigger("celebrate", instance);

  useEffect(() => {
    if (!instance) return;
    setXp(xp);
    setLevel(level);
    // The ring's trim is bound in percent.
    setProgress(Math.round(progress * 100));
  }, [instance, xp, level, progress, setXp, setLevel, setProgress]);

  useEffect(() => {
    if (!instance || celebrateKey === 0 || paused) return;
    celebrate();
    // Only a new key celebrates, not a re-bind.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [celebrateKey]);

  useEffect(() => {
    if (!rive) return;
    if (paused) rive.pause();
    else rive.play();
  }, [rive, paused]);

  return <RiveComponent aria-hidden className="h-full w-full" />;
}
