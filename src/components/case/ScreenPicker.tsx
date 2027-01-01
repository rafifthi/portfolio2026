"use client";

import { type CSSProperties, type ReactNode, useId, useState } from "react";

/** One screen that changes with the chosen option. The screens come ready drawn from the server. */
export default function ScreenPicker({ legend, start = 0, width = 300, height = 470, options }: { legend: string; start?: number; width?: number; height?: number; options: { id: string; name: string; screen: ReactNode; facts: ReactNode }[] }) {
  const [active, setActive] = useState(start);
  const name = useId();
  return (
    <div className="grid items-end gap-8 px-5 pt-8 sm:px-10 md:grid-cols-[1fr_var(--screen)_1fr] md:pt-12" style={{ "--screen": `${width}px` } as CSSProperties}>
      <fieldset className="self-center md:pb-10">
        <legend className="mb-3 text-[15px] font-medium text-white">{legend}</legend>
        <div className="flex flex-wrap gap-2 md:flex-col md:items-start">
          {options.map((option, index) => (
            <label key={option.id} className="cursor-pointer rounded-full px-4 py-2 text-[14px] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-white" style={index === active ? { background: "#fff", color: "#000" } : { background: "var(--glass-menu)", color: "#fff" }}>
              <input type="radio" name={name} checked={index === active} onChange={() => setActive(index)} className="sr-only" />
              {option.name}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="order-last grid justify-self-center md:order-none">
        {options.map((option, index) => (
          <div key={option.id} inert={index !== active} className="overflow-hidden transition-opacity duration-300 [grid-area:1/1] motion-reduce:transition-none" style={{ height, opacity: index === active ? 1 : 0, visibility: index === active ? "visible" : "hidden" }}>
            {option.screen}
          </div>
        ))}
      </div>
      <div aria-live="polite" className="self-center text-white md:pb-10">{options[active].facts}</div>
    </div>
  );
}
