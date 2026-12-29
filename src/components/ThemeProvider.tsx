"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { flushSync } from "react-dom";
import { setSoundEnabled, setSoundVolume } from "@/lib/sound";

/** The sky and windows by day, or dark at night. */
export type ColorMode = "day" | "night";

interface ThemeContextValue {
  /** The visitor's system asks for less motion. */
  motionPaused: boolean;
  /** The sound a window makes as it opens. */
  sound: boolean;
  setSound: (on: boolean) => void;
  /** Everything the site plays, 0 to 1. */
  volume: number;
  setVolume: (volume: number) => void;
  /** How bright the page is, from MIN_BRIGHTNESS to 1. */
  brightness: number;
  setBrightness: (brightness: number) => void;
  mode: ColorMode;
  setMode: (mode: ColorMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  motionPaused: false,
  sound: true,
  setSound: () => {},
  volume: 1,
  setVolume: () => {},
  brightness: 1,
  setBrightness: () => {},
  mode: "day",
  setMode: () => {},
});

const SOUND_KEY = "portfolio-sound";
const VOLUME_KEY = "portfolio-volume";
const BRIGHTNESS_KEY = "portfolio-brightness";
/** Dim enough for a dark room, never too dark to find the slider again. */
export const MIN_BRIGHTNESS = 0.4;

function savedNumber(key: string, min: number) {
  const saved = localStorage.getItem(key);
  const value = saved === null ? NaN : Number(saved);
  return Number.isFinite(value) ? Math.min(1, Math.max(min, value)) : 1;
}

/** Also read before hydration by the inline script in app/layout.tsx. */
export const MODE_KEY = "portfolio-mode";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [motionPaused, setMotionPaused] = useState(false);
  const [sound, setSound] = useState(true);
  const [volume, setVolume] = useState(1);
  const [brightness, setBrightness] = useState(1);
  const [mode, setModeState] = useState<ColorMode>("day");
  // Gate persistence writes until the saved values have been read on mount, so
  // the initial render's defaults don't clobber what the user chose last time.
  const [ready, setReady] = useState(false);

  // Restore persisted preferences once, after hydration. localStorage is
  // client-only, so state must start at the defaults on the server and resolve
  // here.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    try {
      localStorage.removeItem("portfolio-theme");
      // The inline script in app/layout.tsx already resolved saved choice or system preference.
      if (document.documentElement.getAttribute("data-mode") === "night") setModeState("night");
      // The pause button is gone; a saved pause would leave no way back.
      localStorage.removeItem("portfolio-motion-paused");
      if (localStorage.getItem(SOUND_KEY) === "0") setSound(false);
      localStorage.removeItem("portfolio-cursor");
      setVolume(savedNumber(VOLUME_KEY, 0));
      setBrightness(savedNumber(BRIGHTNESS_KEY, MIN_BRIGHTNESS));
    } catch {
      // localStorage may be unavailable (private mode) — ignore.
    }
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Stillness follows the system's reduced-motion setting, live.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setMotionPaused(query.matches);
      document.documentElement.toggleAttribute("data-motion-paused", query.matches);
    };
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    setSoundEnabled(sound);
    setSoundVolume(volume);
    if (!ready) return;
    try {
      localStorage.setItem(SOUND_KEY, sound ? "1" : "0");
      localStorage.setItem(VOLUME_KEY, String(volume));
      localStorage.setItem(BRIGHTNESS_KEY, String(brightness));
    } catch {}
  }, [sound, volume, brightness, ready]);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.setAttribute("data-mode", mode);
    try { localStorage.setItem(MODE_KEY, mode); } catch {}
  }, [mode, ready]);

  /**
   * Switching day and night crossfades the page in place (a view transition). Instant when the browser has no view
   * transitions or the visitor prefers reduced motion.
   */
  const setMode = useCallback((next: ColorMode) => {
    const root = document.documentElement;
    const doc = document as Document & { startViewTransition?: (update: () => void) => unknown };
    const still =
      root.hasAttribute("data-motion-paused") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!doc.startViewTransition || still) {
      setModeState(next);
      return;
    }
    root.classList.add("mode-switch");
    const transition = doc.startViewTransition(() => {
      flushSync(() => setModeState(next));
      root.setAttribute("data-mode", next);
    }) as { finished?: Promise<unknown>; ready?: Promise<unknown> } | undefined;
    // A hidden tab aborts the transition; the mode has still changed.
    transition?.ready?.catch(() => {});
    const done = () => root.classList.remove("mode-switch");
    if (transition?.finished) void transition.finished.then(done, done);
    else window.setTimeout(done, 800);
  }, []);

  return (
    <ThemeContext.Provider value={{ motionPaused, sound, setSound, volume, setVolume, brightness, setBrightness, mode, setMode }}>
      {children}
      {brightness < 1 && <div aria-hidden className="pointer-events-none fixed inset-0 z-[2147482000] bg-black" style={{ opacity: 1 - brightness }} />}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
