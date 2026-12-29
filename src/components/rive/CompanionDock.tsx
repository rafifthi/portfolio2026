"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/ThemeProvider";
import { onAward, useXp, type AwardEvent } from "@/lib/xp";

// The Rive runtime is fetched after the page is up, never during SSR.
const Companion = dynamic(() => import("./Companion"), { ssr: false });

/**
 * The companion in the corner of every page: it keeps the visitor's level,
 * fills its ring as they explore, and says what each award was for.
 */
export default function CompanionDock() {
  const pathname = usePathname();
  const { motionPaused } = useTheme();
  const { xp, level, progress, toNext } = useXp();
  const [toast, setToast] = useState<AwardEvent | null>(null);
  const [celebrateKey, setCelebrateKey] = useState(0);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const timer = useRef<number | null>(null);

  // Let the page settle before fetching the runtime.
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 600);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    const stop = onAward((event) => {
      setToast(event);
      setCelebrateKey((key) => key + 1);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setToast(null), event.levelUp ? 4200 : 2600);
    });
    return () => {
      stop();
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  if (pathname?.startsWith("/admin")) return null;

  const summary = toNext > 0 ? `${xp} XP · ${toNext} to level ${level + 1}` : `${xp} XP · top level`;

  return (
    <div className="companion-dock fixed bottom-24 right-3 z-[70] flex flex-col items-end gap-2 sm:bottom-5 sm:right-5">
      <div aria-live="polite" className="pointer-events-none flex flex-col items-end gap-2">
        {toast && (
          <p key={toast.id} className="companion-toast rounded-2xl px-3.5 py-2 text-right text-[13px] leading-tight">
            {toast.levelUp ? (
              <>
                <span className="block text-[15px] font-semibold">Level {toast.levelUp}</span>
                <span className="block opacity-75">+{toast.points} XP · {toast.label}</span>
              </>
            ) : (
              <>
                <span className="font-semibold">+{toast.points} XP</span>
                <span className="opacity-75"> · {toast.label}</span>
              </>
            )}
          </p>
        )}
        {open && !toast && (
          <p id="companion-summary" className="companion-toast pointer-events-auto max-w-[15rem] rounded-2xl px-3.5 py-2.5 text-right text-[13px] leading-snug">
            <span className="block font-semibold">Level {level}</span>
            <span className="block opacity-75">{summary}</span>
            <span className="mt-1 block opacity-75">Open things, read a case, try a prototype or fly Core Run to earn more.</span>
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label={`Your progress: level ${level}, ${summary}`}
        className="companion-button relative size-12 rounded-full outline-offset-4 sm:size-[76px]"
      >
        {ready && <Companion xp={xp} level={level} progress={progress} celebrateKey={celebrateKey} paused={motionPaused} />}
        <span aria-hidden className="companion-level absolute -left-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold tabular-nums">
          {level}
        </span>
      </button>
    </div>
  );
}
