"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { flushSync } from "react-dom";
import { setSoundEnabled } from "@/lib/sound";

/** The sky and windows by day, or dark at night. */
export type ColorMode = "day" | "night";

interface ThemeContextValue {
  /** The visitor's system asks for less motion. */
  motionPaused: boolean;
  /** The sound a window makes as it opens. */
  sound: boolean;
  setSound: (on: boolean) => void;
  customCursor: boolean;
  setCustomCursor: (on: boolean) => void;
  mode: ColorMode;
  setMode: (mode: ColorMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  motionPaused: false,
  sound: true,
  setSound: () => {},
  customCursor: true,
  setCustomCursor: () => {},
  mode: "day",
  setMode: () => {},
});

const SOUND_KEY = "portfolio-sound";
const CURSOR_KEY = "portfolio-cursor";
/** Also read before hydration by the inline script in app/layout.tsx. */
export const MODE_KEY = "portfolio-mode";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [motionPaused, setMotionPaused] = useState(false);
  const [sound, setSound] = useState(true);
  const [customCursor, setCustomCursor] = useState(true);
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
      if (localStorage.getItem(CURSOR_KEY) === "0") setCustomCursor(false);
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
    if (!ready) return;
    try {
      localStorage.setItem(SOUND_KEY, sound ? "1" : "0");
      localStorage.setItem(CURSOR_KEY, customCursor ? "1" : "0");
    } catch {}
  }, [sound, customCursor, ready]);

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
    <ThemeContext.Provider value={{ motionPaused, sound, setSound, customCursor, setCustomCursor, mode, setMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
