"use client";

import { type ReactNode, useId, useState } from "react";

/** One order, moved along by hand. What each app shows comes ready drawn from the server. */
export default function OrderFollower({ legend, stages }: { legend: string; stages: { name: string; cards: ReactNode }[] }) {
  const [active, setActive] = useState(0);
  const name = useId();
  return (
    <div className="px-5 py-8 sm:px-10 sm:py-12">
      <fieldset>
        <legend className="mb-4 text-[15px] font-medium text-white">{legend}</legend>
        <div className="grid grid-cols-5">
          {stages.map((stage, index) => (
            <label key={stage.name} className="group relative cursor-pointer text-center text-[12px] font-medium text-white sm:text-[14px]">
              {index > 0 && <span aria-hidden className="absolute right-1/2 top-[13px] h-0.5 w-full transition-colors duration-300" style={{ background: index <= active ? "#fff" : "rgb(255 255 255 / 0.3)" }} />}
              <input type="radio" name={name} checked={index === active} onChange={() => setActive(index)} className="sr-only" />
              <span aria-hidden className="relative mx-auto mb-2 flex size-7 items-center justify-center rounded-full text-[13px] tabular-nums transition-colors duration-300 group-has-[:focus-visible]:outline-2 group-has-[:focus-visible]:outline-offset-2 group-has-[:focus-visible]:outline-white" style={index <= active ? { background: "#fff", color: "#16386f" } : { background: "var(--sky-deep)", boxShadow: "inset 0 0 0 2px rgb(255 255 255 / 0.45)" }}>{index + 1}</span>
              {stage.name}
            </label>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite" className="mt-8 grid">
        {stages.map((stage, index) => (
          <div key={stage.name} inert={index !== active} className="grid gap-4 transition-opacity duration-300 [grid-area:1/1] motion-reduce:transition-none md:grid-cols-3" style={{ opacity: index === active ? 1 : 0, visibility: index === active ? "visible" : "hidden" }}>{stage.cards}</div>
        ))}
      </div>
    </div>
  );
}
