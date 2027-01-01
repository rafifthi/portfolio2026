import Image from "next/image";
import { Check } from "lucide-react";
import Loop, { type Layer, type Scene } from "../Loop";
import motion from "../loop.module.css";
import Screen, { type Frame } from "../Screen";

/*
 * The picker app in motion. The screens are the Figma file's own; only the
 * counts between 0 and 3 were filled in. The pack in the camera and its
 * barcode are drawn here, since the file leaves the camera empty.
 */
const PHONE = [375, 812] as const;
const full = (id: string, frame: Frame): Layer => ({ id, node: <Screen frame={frame} radius={0} flat />, style: { width: 375 } });
const sheet = (id: string, frame: Frame): Layer => ({ id, enter: "sheet", node: <Screen frame={frame} radius={0} flat />, style: { width: 375, top: "auto", bottom: 0 } });
const scrim: Layer = { id: "scrim", style: { inset: 0, background: "rgb(0 0 0 / 0.5)" } };
const patch = (id: string, frame: Frame, left: number, top: number, width: number, ground?: string): Layer => ({ id, node: <Screen frame={frame} radius={0} flat />, style: { left, top, width, background: ground } });
/** The hand-over button, greyed out. */
const locked = patch("locked", "meatty/loop-off", 193.5, 677, 161.5, "#fff");

const BARS = [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1];
function Pack() {
  return (
    <div className="relative size-[226px] -rotate-3 overflow-hidden rounded-[10px] bg-white" style={{ boxShadow: "0 14px 30px rgb(0 0 0 / 0.45)" }}>
      <Image src="/images/cases/meatty/loop-pack.webp" alt="" width={226} height={226} unoptimized />
      <div className="absolute inset-x-[18px] bottom-[10px] rounded-[4px] bg-white px-3 pb-1 pt-2" style={{ boxShadow: "0 1px 4px rgb(0 0 0 / 0.3)" }}>
        <div className="flex h-[34px] justify-between">{BARS.map((bar, index) => <span key={index} className="bg-black" style={{ width: bar * 1.8 }} />)}</div>
        <p className="mt-0.5 text-center text-[10px] leading-none tracking-[0.2em] text-black">340971013143</p>
      </div>
    </div>
  );
}

const camera: Layer[] = [
  full("scan", "meatty/scan"),
  { id: "pack", enter: "rise", node: <Pack />, style: { left: 74, top: 326 } },
  { id: "beam", node: <span className={motion.beam} />, style: { left: 57, top: 309, width: 261, height: 261 } },
  { id: "found", node: <span className="flex size-16 items-center justify-center rounded-full text-white" style={{ background: "#0e9f6e" }}><Check size={36} strokeWidth={3} /></span>, style: { left: 57, top: 309, width: 261, height: 261, borderRadius: 10, boxShadow: "inset 0 0 0 4px #0e9f6e", background: "rgb(14 159 110 / 0.22)", display: "flex", alignItems: "center", justifyContent: "center" } },
];

const SCAN: [number, number] = [100, 695];
const none = ["order", "pill0", "count1", "count2", "count3", "locked"];
const one = ["order", "pill1", "count2", "count3", "locked"];
const two = ["order", "pill2", "count3", "locked"];
/** Tap scan, find the pack, and come back with one more counted. */
const scan = (before: string[], [tap, look, found]: [number, number, number]): Scene[] => [
  { ms: tap, show: before, at: SCAN, press: true },
  { ms: look, show: [...before, "scan", "pack", "beam"] },
  { ms: found, show: [...before, "scan", "pack", "found"] },
];

export function PackingLoop() {
  return (
    <Loop
      label="Packing an order on one phone: the picker starts the next order, scans three packs while the count goes from 0 to 3, and then marks it ready for the courier"
      size={PHONE}
      still={6}
      layers={[
        full("order", "meatty/loop-order"),
        patch("pill0", "meatty/loop-pill-0", 250, 196.6, 109), patch("pill1", "meatty/loop-pill-1", 250, 196.6, 109), patch("pill2", "meatty/loop-pill-2", 250, 196.6, 109),
        patch("count1", "meatty/loop-count", 324, 307, 35, "#fff"), patch("count2", "meatty/loop-count", 323.5, 393.5, 35, "#fff"), patch("count3", "meatty/loop-count", 323.5, 504, 35, "#fff"),
        locked, full("queue", "meatty/loop-queue"), ...camera, scrim, sheet("confirm", "meatty/loop-confirm"), sheet("ready", "meatty/loop-ready"),
      ]}
      scenes={[
        { ms: 1300, show: [...none, "queue"] },
        { ms: 620, show: [...none, "queue"], at: [284, 380], press: true },
        { ms: 1000, show: none },
        ...scan(none, [620, 1500, 750]),
        { ms: 1000, show: one },
        ...scan(one, [560, 950, 550]),
        { ms: 800, show: two },
        ...scan(two, [560, 950, 550]),
        { ms: 1200, show: ["order"] },
        { ms: 620, show: ["order"], at: [274, 695], press: true },
        { ms: 1300, show: ["order", "scrim", "confirm"] },
        { ms: 620, show: ["order", "scrim", "confirm"], at: [276, 760], press: true },
        { ms: 2400, show: ["order", "scrim", "ready"] },
      ]}
      steps={[
        { from: 0, name: "Pick the next order", text: "Each card shows the time left." },
        { from: 2, name: "Scan each pack", text: "The count goes up by itself." },
        { from: 14, name: "Hand it over", text: "The button unlocks at 3 of 3." },
      ]}
    />
  );
}

export function SwapLoop() {
  return (
    <Loop
      label="Replacing a sold-out item: the picker taps replace, picks the closest product from a list with price differences, confirms, and the order shows the new item with a note of what it replaced"
      size={PHONE}
      still={7}
      layers={[full("swapped", "meatty/loop-swapped"), locked, full("missing", "meatty/pick-missing"), scrim, sheet("sheet", "meatty/loop-sheet"), { ...sheet("chosen", "meatty/loop-sheet-on"), enter: "replace" }]}
      scenes={[
        { ms: 1700, show: ["swapped", "locked", "missing"] },
        { ms: 650, show: ["swapped", "locked", "missing"], at: [322, 424], press: true },
        { ms: 1900, show: ["swapped", "locked", "missing", "scrim", "sheet"] },
        { ms: 620, show: ["swapped", "locked", "missing", "scrim", "sheet"], at: [180, 295], press: true },
        { ms: 1100, show: ["swapped", "locked", "missing", "scrim", "chosen"] },
        { ms: 620, show: ["swapped", "locked", "missing", "scrim", "chosen"], at: [187, 726], press: true },
        { ms: 500, show: ["swapped", "locked"] },
        { ms: 2900, show: ["swapped", "locked"] },
      ]}
      steps={[
        { from: 0, name: "It isn't on the shelf", text: "The button to replace it sits next to the item." },
        { from: 2, name: "Pick the closest one", text: "Same category first, with the price difference." },
        { from: 6, name: "The order updates", text: "It keeps a note of what was replaced." },
      ]}
      aside={<div className="md:hidden lg:block"><Screen frame="meatty/chat" label="The store and the customer agree on a replacement in chat" width={280} /></div>}
    />
  );
}
