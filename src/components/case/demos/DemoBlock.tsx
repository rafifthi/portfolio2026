"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { DEMOS } from "./index";

/**
 * A demo from the registry, set in a device frame inside the case study.
 * Everything in it is live: the reader clicks through it like the real screen.
 */
export default function DemoBlock({ demo, caption, onUse }: { demo: string; caption?: string; onUse?: (demo: string) => void }) {
  const entry = DEMOS[demo];
  // Remounting the demo is the reset.
  const [run, setRun] = useState(0);
  const used = useRef(false);

  if (!entry) return null;
  const { Component } = entry;
  const phone = entry.device === "phone";

  const markUsed = () => {
    if (used.current) return;
    used.current = true;
    onUse?.(demo);
  };

  return (
    <figure className="my-12 min-w-0">
      <div className="mb-3 flex items-center justify-between gap-4">
        <p className="flex min-w-0 items-center gap-2 text-[13px] font-medium" style={{ color: "var(--text-secondary)" }}>
          <span className="flex-shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em]" style={{ background: "var(--signal)", color: "#fff" }}>
            Try it
          </span>
          <span className="truncate">{entry.hint}</span>
        </p>
        <button
          type="button"
          onClick={() => setRun((value) => value + 1)}
          className="ink-control inline-flex min-h-8 flex-shrink-0 items-center gap-1.5 px-2.5 text-[12px] font-medium"
        >
          <Icon name="RotateCcw" size={13} />
          Reset
        </button>
      </div>

      <div className="flex min-w-0 justify-center rounded-3xl p-3 sm:p-8" style={{ background: "var(--bg-card)" }}>
        <div
          role="group"
          aria-label={`Interactive demo. ${entry.title}`}
          onPointerDown={markUsed}
          onKeyDown={markUsed}
          className={`demo-screen relative w-full overflow-hidden ${phone ? "max-w-[21rem] rounded-[2.25rem] border-[8px]" : "rounded-xl border"}`}
          style={{
            borderColor: phone ? "#1b1a18" : "rgb(0 0 0 / 0.12)",
            boxShadow: "0 24px 48px rgb(40 30 15 / 0.22), 0 2px 6px rgb(40 30 15 / 0.12)",
            height: phone ? "38rem" : "30rem",
          }}
        >
          {!phone && (
            <div aria-hidden className="flex h-8 items-center gap-1.5 px-3" style={{ background: "#e9e7e2" }}>
              {["#ff5f57", "#febc2e", "#28c840"].map((color) => (
                <span key={color} className="size-2.5 rounded-full" style={{ background: color }} />
              ))}
            </div>
          )}
          {/* A desktop screen keeps its width on a phone and scrolls sideways inside its frame. */}
          <div className={phone ? "h-full" : "h-[calc(100%-2rem)] overflow-x-auto"}>
            <div className={phone ? "h-full" : "h-full min-w-[30rem]"}>
              <Component key={run} />
            </div>
          </div>
        </div>
      </div>

      <figcaption className="mt-3 text-[13px]" style={{ color: "var(--text-tertiary)" }}>
        {caption || entry.title}. A working mock with sample data, not the production app.
      </figcaption>
    </figure>
  );
}
