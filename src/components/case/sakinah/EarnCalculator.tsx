"use client";

import { useId, useState } from "react";

const TIERS = [
  { name: "White", low: 0.5, high: 1, color: "#8fa9bd" },
  { name: "Maroon", low: 0.75, high: 2, color: "#a8323f" },
  { name: "Black", low: 1.5, high: 3, color: "var(--text-primary)" },
];
/** Steps of 40 from RM30 never land on RM300, where the rules say nothing. */
const MIN = 30;
const MAX = 590;
const TOP = MAX * 3;

/** What one order earns in each tier, with the jump at RM300 to play with. */
export default function EarnCalculator() {
  const [spend, setSpend] = useState(270);
  const id = useId();
  const high = spend > 300;
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <label htmlFor={id} className="text-[17px] font-medium">One order of RM{spend}</label>
        <p className="text-[14px]" style={{ color: "var(--text-secondary)" }}>{high ? "Above RM300: the higher rate" : "Below RM300: the lower rate"}</p>
      </div>
      <div className="relative mt-4 pb-6">
        <input id={id} type="range" min={MIN} max={MAX} step={40} value={spend} onChange={(event) => setSpend(Number(event.target.value))} aria-valuetext={`RM${spend}`} className="block h-6 w-full cursor-pointer" style={{ accentColor: "var(--signal)" }} />
        <span aria-hidden className="absolute bottom-0 -translate-x-1/2 text-[12px]" style={{ left: `${((300 - MIN) / (MAX - MIN)) * 100}%`, color: "var(--text-tertiary)" }}>RM300</span>
      </div>
      <dl className="mt-6 space-y-4">
        {TIERS.map((tier) => {
          const rate = high ? tier.high : tier.low;
          const points = Math.round(spend * rate);
          return (
            <div key={tier.name} className="grid grid-cols-2 items-center gap-x-3 gap-y-1.5 sm:grid-cols-[4rem_minmax(0,1fr)_6.5rem]">
              <dt className="text-[14px] font-medium">{tier.name}</dt>
              <dd aria-hidden className="order-last col-span-2 h-8 overflow-hidden rounded-[10px] sm:order-none sm:col-span-1" style={{ background: "var(--bg-card)" }}>
                <div className="h-full rounded-[10px] transition-transform duration-300 motion-reduce:transition-none" style={{ background: tier.color, transform: `translateX(${(points / TOP - 1) * 100}%)` }} />
              </dd>
              <dd className="text-right text-[14px]"><b className="font-semibold">{points.toLocaleString("en")}</b> <span style={{ color: "var(--text-tertiary)" }}>at {rate}x</span></dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
