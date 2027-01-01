"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MousePointer2, Pause, Play } from "lucide-react";
import styles from "./loop.module.css";

/** One moment: how long it lasts, which layers are up, and where the pointer is. */
export type Scene = { ms: number; show: string[]; at?: readonly [number, number]; press?: boolean; pan?: string };
/** A piece of the picture, placed in the frame's own pixels. */
export type Layer = { id: string; node?: ReactNode; style?: CSSProperties; enter?: "fade" | "sheet" | "replace" | "rise" };
/** A named part of the story, and the scene it starts at. */
export type Step = { from: number; name: string; text?: string };

const QUERY = "(prefers-reduced-motion: reduce)";
const watchMotion = (change: () => void) => {
  const media = matchMedia(QUERY);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
};

/**
 * A short, silent walk through real screens. It plays while it's in view, can
 * be paused, and waits on the `still` scene for anyone who prefers less motion.
 * All words and screens come in from the server, because this file ships to everyone.
 */
export default function Loop({ label, scenes, layers, steps, still, size, pointer = "touch", inset = false, aside }: {
  label: string; scenes: Scene[]; layers: Layer[]; steps: Step[]; still: number; size: readonly [number, number]; pointer?: "touch" | "arrow"; inset?: boolean; aside?: ReactNode;
}) {
  const reduced = useSyncExternalStore(watchMotion, () => matchMedia(QUERY).matches, () => false);
  const [choice, setChoice] = useState<boolean | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const playing = choice ?? !reduced;
  const scene = picked ?? (reduced ? still : 0);
  const now = scenes[scene];

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 });
    if (stage.current) watcher.observe(stage.current);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    const timer = setTimeout(() => setPicked((scene + 1) % scenes.length), now.ms);
    return () => clearTimeout(timer);
  }, [playing, inView, scene, now.ms, scenes.length]);

  const step = steps.findLastIndex((item) => item.from <= scene);
  // An arrow stays where it last was; a finger is only there while it touches.
  const at = now.at ?? scenes.slice(0, scene).findLast((item) => item.at)?.at;
  const Glyph = playing ? Pause : Play;
  const toggle = (
    <button type="button" onClick={() => setChoice(!playing)} aria-label={playing ? "Pause the animation" : "Play the animation"} className="flex size-10 flex-shrink-0 items-center justify-center rounded-full text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" style={{ background: inset ? "rgb(14 24 52 / 0.94)" : "var(--glass-menu)" }}>
      <Glyph aria-hidden size={16} fill="currentColor" strokeWidth={1.5} />
    </button>
  );

  const picture = (
    <div ref={stage} role="img" aria-label={label} data-playing={playing && inView} className={`${styles.stage} ${inset ? styles.inset : styles.phone}`} style={{ "--w": size[0], "--h": size[1] } as CSSProperties}>
      <div className={styles.pan} style={{ transform: now.pan }}>
        <div className={styles.world} style={{ width: size[0], height: size[1] }}>
          {layers.map((layer) => (
            <div key={layer.id} className={`${styles.layer} ${styles[layer.enter ?? "fade"]} ${now.show.includes(layer.id) ? styles.on : ""}`} style={layer.style}>{layer.node}</div>
          ))}
          {at && (
            <span className={`${styles.pointer} ${styles[pointer]}`} style={{ transform: `translate(${at[0]}px, ${at[1]}px)`, opacity: pointer === "arrow" || now.at ? 1 : 0 }}>
              <span key={scene} className={now.press ? styles.press : undefined}>{pointer === "arrow" ? <MousePointer2 size={26} fill="#000" stroke="#fff" strokeWidth={1.6} /> : null}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );

  if (inset) {
    return (
      <div className="absolute inset-0">
        {picture}
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3">
          <p className="rounded-full px-3.5 py-2 text-[13px] font-medium text-white" style={{ background: "rgb(14 24 52 / 0.94)" }}>{steps[step].name}</p>
          {toggle}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-8 px-5 py-10 sm:px-10 sm:py-14 md:flex-row md:justify-center md:gap-10 min-[1200px]:gap-16">
      {picture}
      <div className="w-full max-w-[300px] md:order-first md:max-w-[250px]">
        <ol className="grid gap-1.5">
          {steps.map((item, index) => (
            <li key={item.name}>
              <button type="button" onClick={() => setPicked(item.from)} aria-current={index === step ? "step" : undefined} className="w-full rounded-[18px] px-4 py-3 text-left text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" style={{ background: index === step ? "var(--glass-menu)" : "transparent" }}>
                <span className="block text-[15px] font-medium">{index + 1}. {item.name}</span>
                <span className="mt-0.5 block text-[14px] leading-[1.45]" style={{ color: "var(--sky-ink-dim)" }}>{item.text}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="mt-4 px-4">{toggle}</div>
      </div>
      {aside}
    </div>
  );
}
