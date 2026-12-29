"use client";

import { useState } from "react";

type Site = "jakarta" | "surabaya";
interface Item {
  sku: string;
  name: string;
  min: number;
  stock: Record<Site, number>;
}

const SITES: Record<Site, string> = { jakarta: "Jakarta", surabaya: "Surabaya" };
const START: Item[] = [
  { sku: "TX-104", name: "Cotton twill, navy", min: 40, stock: { jakarta: 12, surabaya: 148 } },
  { sku: "TX-221", name: "Linen blend, sand", min: 30, stock: { jakarta: 86, surabaya: 9 } },
  { sku: "BT-017", name: "Shell buttons 12 mm", min: 200, stock: { jakarta: 640, surabaya: 410 } },
  { sku: "ZP-330", name: "Metal zipper 20 cm", min: 60, stock: { jakarta: 22, surabaya: 190 } },
];

const INK = "#1c2430";
const MUTED = "#687385";
const LINE = "#e4e8ee";
const LOW = "#c2410c";
const OK = "#0f7b4f";

/** Lumona ERP, cut down to one job: spot low stock and move units between warehouses. */
export default function LumonaInventory() {
  const [items, setItems] = useState(START);
  const [open, setOpen] = useState<string | null>(null);
  const [qty, setQty] = useState(20);
  const [log, setLog] = useState<string[]>([]);
  const [flash, setFlash] = useState<string | null>(null);

  const lowCount = items.reduce((count, item) => count + (Object.keys(SITES) as Site[]).filter((site) => item.stock[site] < item.min).length, 0);
  const units = items.reduce((sum, item) => sum + item.stock.jakarta + item.stock.surabaya, 0);

  const startTransfer = (item: Item) => {
    const [from, to]: Site[] = item.stock.jakarta >= item.stock.surabaya ? ["jakarta", "surabaya"] : ["surabaya", "jakarta"];
    // Suggest just enough to bring the short warehouse back to its minimum.
    const need = Math.max(item.min - item.stock[to], 10);
    setQty(Math.min(need, item.stock[from]));
    setOpen(item.sku);
  };

  const confirm = (item: Item) => {
    const [from, to]: Site[] = item.stock.jakarta >= item.stock.surabaya ? ["jakarta", "surabaya"] : ["surabaya", "jakarta"];
    const moved = Math.min(qty, item.stock[from]);
    setItems((list) => list.map((row) => (row.sku === item.sku ? { ...row, stock: { ...row.stock, [from]: row.stock[from] - moved, [to]: row.stock[to] + moved } } : row)));
    setLog((entries) => [`${moved} × ${item.name}: ${SITES[from]} → ${SITES[to]}`, ...entries].slice(0, 3));
    setOpen(null);
    setFlash(item.sku);
    window.setTimeout(() => setFlash(null), 900);
  };

  return (
    <div className="flex h-full flex-col overflow-y-auto text-[13px]" style={{ background: "#f6f7f9", color: INK, fontFamily: "var(--font-text)" }}>
      <div className="flex flex-shrink-0 items-center justify-between border-b bg-white px-4 py-2.5" style={{ borderColor: LINE }}>
        <p className="font-semibold">Lumona <span style={{ color: MUTED, fontWeight: 400 }}>/ Inventory</span></p>
        <p style={{ color: MUTED }}>2 warehouses</p>
      </div>

      <div className="grid flex-shrink-0 grid-cols-3 gap-2.5 p-4 pb-2">
        {[
          { label: "Low-stock alerts", value: String(lowCount), tone: lowCount > 0 ? LOW : OK },
          { label: "Units on hand", value: units.toLocaleString("en-US"), tone: INK },
          { label: "Transfers today", value: String(log.length), tone: INK },
        ].map((tile) => (
          <div key={tile.label} className="rounded-lg border bg-white p-3" style={{ borderColor: LINE }}>
            <p className="text-[11px]" style={{ color: MUTED }}>{tile.label}</p>
            <p className="mt-1 text-[22px] font-semibold leading-none tabular-nums" style={{ color: tile.tone }} aria-live="polite">{tile.value}</p>
          </div>
        ))}
      </div>

      <div className="mx-4 mb-3 flex-shrink-0 overflow-hidden rounded-lg border bg-white" style={{ borderColor: LINE }}>
        <table className="w-full border-collapse">
          <thead>
            <tr className="text-left text-[11px]" style={{ color: MUTED }}>
              <th className="px-3 py-2 font-medium">Item</th>
              <th className="px-2 py-2 text-right font-medium">Jakarta</th>
              <th className="px-2 py-2 text-right font-medium">Surabaya</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.sku} className="border-t align-middle transition-colors duration-700" style={{ borderColor: LINE, background: flash === item.sku ? "#e7f6ee" : undefined }}>
                <td className="px-3 py-2">
                  <p className="font-medium leading-tight">{item.name}</p>
                  <p className="text-[11px]" style={{ color: MUTED }}>{item.sku} · min {item.min}</p>
                </td>
                {(Object.keys(SITES) as Site[]).map((site) => {
                  const low = item.stock[site] < item.min;
                  return (
                    <td key={site} className="px-2 py-2 text-right tabular-nums">
                      <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: low ? LOW : INK }}>
                        {low && <span className="rounded px-1 py-px text-[10px] font-semibold" style={{ background: "#fde8dc" }}>LOW</span>}
                        {item.stock[site]}
                      </span>
                    </td>
                  );
                })}
                <td className="px-3 py-2 text-right">
                  {open === item.sku ? (
                    <span className="inline-flex items-center gap-1">
                      <button type="button" aria-label="Fewer units" onClick={() => setQty((value) => Math.max(5, value - 5))} className="size-7 rounded border bg-white font-semibold" style={{ borderColor: LINE }}>−</button>
                      <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">{qty}</span>
                      <button type="button" aria-label="More units" onClick={() => setQty((value) => Math.min(Math.max(item.stock.jakarta, item.stock.surabaya), value + 5))} className="size-7 rounded border bg-white font-semibold" style={{ borderColor: LINE }}>+</button>
                      <button type="button" onClick={() => confirm(item)} className="ml-1 h-7 rounded px-2.5 font-semibold text-white" style={{ background: "#1d4ed8" }}>Move</button>
                    </span>
                  ) : (
                    <button type="button" onClick={() => startTransfer(item)} className="h-7 rounded border bg-white px-2.5 font-medium" style={{ borderColor: LINE }}>
                      Transfer
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mx-4 mb-4 flex-shrink-0 rounded-lg border bg-white p-3" style={{ borderColor: LINE }}>
        <p className="text-[11px] font-medium" style={{ color: MUTED }}>Activity</p>
        {log.length === 0 ? (
          <p className="mt-1" style={{ color: MUTED }}>No transfers yet. {lowCount} stock levels are below their minimum.</p>
        ) : (
          <ul className="mt-1 space-y-0.5">
            {log.map((entry, index) => (
              <li key={`${entry}-${index}`} className="flex items-center gap-2">
                <span aria-hidden className="size-1.5 rounded-full" style={{ background: OK }} />
                {entry}
              </li>
            ))}
          </ul>
        )}
        {lowCount === 0 && <p className="mt-2 font-medium" style={{ color: OK }}>All warehouses are above their minimum.</p>}
      </div>
    </div>
  );
}
