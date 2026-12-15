"use client";

import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import { flushSync } from "react-dom";

/** "ink": Manga, two values, black and paper. "anime": Retro Anime, painted 90s cel colour. */
export type ColorMode = "ink" | "anime";

interface ThemeContextValue {
  /** User-controlled "pause motion" for the galaxy, orbit and transitions. */
  motionPaused: boolean;
  setMotionPaused: (paused: boolean) => void;
  mode: ColorMode;
  setMode: (mode: ColorMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  motionPaused: false,
  setMotionPaused: () => {},
  mode: "ink",
  setMode: () => {},
});

const MOTION_KEY = "portfolio-motion-paused";
/** Also read before hydration by the inline script in app/layout.tsx. */
export const MODE_KEY = "portfolio-mode";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [motionPaused, setMotionPausedState] = useState(false);
  const [mode, setModeState] = useState<ColorMode>("ink");
  // Gate persistence writes until the saved values have been read on mount, so
  // the initial render's defaults don't clobber what the user chose last time.
  const [ready, setReady] = useState(false);

  // Restore persisted preferences once, after hydration. localStorage is
  // client-only, so state must start at the defaults on the server and resolve
  // here.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    try {
      // The sky is dark only now; drop the old light/dark preference.
      localStorage.removeItem("portfolio-theme");
      // "cel" was this mode's earlier name; the save effect below rewrites it as "anime".
      const savedMode = localStorage.getItem(MODE_KEY);
      if (savedMode === "anime" || savedMode === "cel") setModeState("anime");
      const savedMotion = localStorage.getItem(MOTION_KEY);
      if (savedMotion === "1" || savedMotion === "0") {
        setMotionPausedState(savedMotion === "1");
      } else if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setMotionPausedState(true);
      }
    } catch {
      // localStorage may be unavailable (private mode) — ignore.
    }
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-motion-paused", motionPaused);
    if (ready) {
      try { localStorage.setItem(MOTION_KEY, motionPaused ? "1" : "0"); } catch {}
    }
  }, [motionPaused, ready]);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.setAttribute("data-mode", mode);
    try { localStorage.setItem(MODE_KEY, mode); } catch {}
  }, [mode, ready]);

  const setMotionPaused = useCallback((paused: boolean) => setMotionPausedState(paused), []);
  // Where the last press landed: the recolour spreads from there.
  const lastPress = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const note = (event: PointerEvent) => {
      lastPress.current = { x: event.clientX, y: event.clientY };
    };
    window.addEventListener("pointerdown", note, true);
    return () => window.removeEventListener("pointerdown", note, true);
  }, []);

  /**
   * Switching modes recolours the page: the new palette spreads as a circle
   * from the press (a view transition). Instant when the browser has no view
   * transitions, motion is paused, or the visitor prefers reduced motion.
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
    const origin = lastPress.current ?? { x: window.innerWidth - 40, y: 28 };
    root.style.setProperty("--recolor-x", `${origin.x}px`);
    root.style.setProperty("--recolor-y", `${origin.y}px`);
    doc.startViewTransition(() => {
      flushSync(() => setModeState(next));
      root.setAttribute("data-mode", next);
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ motionPaused, setMotionPaused, mode, setMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
