"use client";

import { useId, useState } from "react";

const ORDERED = 10;
const BEFORE = 37;

/** One line of an order arriving, and where each carton ends up. */
export default function DeliverySlider() {
  const [good, setGood] = useState(8);
  const id = useId();
  const back = ORDERED - good;
  return (
    <div>
      <label htmlFor={id} className="text-[19px] font-semibold">{good} of {ORDERED} cartons arrive in good shape</label>
      <input id={id} type="range" min={0} max={ORDERED} value={good} onChange={(event) => setGood(Number(event.target.value))} aria-valuetext={`${good} received, ${back} rejected`} className="mt-4 w-full" style={{ accentColor: "var(--signal)" }} />
      <div aria-hidden className="mt-6 grid grid-cols-10 gap-1.5 sm:gap-2.5">
        {Array.from({ length: ORDERED }, (_, index) => (
          <span key={index} className="h-12 rounded-[8px] transition-colors duration-200 sm:h-16 sm:rounded-[12px]" style={index < good ? { background: "#4a42dd" } : { background: "transparent", boxShadow: "inset 0 0 0 2px var(--border-hover)" }} />
        ))}
      </div>
      <dl className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-3">
        {[["Goods receipt", `${good} received, ${back} rejected`], ["Stock on hand", `${BEFORE} becomes ${BEFORE + good}`], ["Purchase return", back ? `${back} to send back` : "Not needed"]].map(([name, value]) => (
          <div key={name}><dt className="text-[13px]" style={{ color: "var(--text-tertiary)" }}>{name}</dt><dd className="mt-0.5 text-[17px] font-medium tabular-nums">{value}</dd></div>
        ))}
      </dl>
    </div>
  );
}
