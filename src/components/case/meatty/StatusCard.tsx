import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import { Bike, Package, ShoppingCart } from "lucide-react";

const inter = Inter({ variable: "--font-meatty", subsets: ["latin"], weight: ["400", "500", "600", "700"], preload: false });
export const appFont = `${inter.variable} [font-family:var(--font-meatty)]`;

export const MAROON = "#8b1b1c";
export const BLUSH = "#f9e9ea";
const GREEN = "#1f7a4d";
const GREY = "#f1f2f4";
const DIM = "#6b7280";
export const ORDER = "MT-2026-78-120";

export function Tag({ children, tone = "red" }: { children: ReactNode; tone?: "red" | "green" | "amber" | "blue" | "violet" | "grey" }) {
  const tones = { red: [BLUSH, MAROON], green: ["#e4f5ec", GREEN], amber: ["#fdf0d9", "#8a5606"], blue: ["#e3eefd", "#1d57b0"], violet: ["#efe8fd", "#5f2bb8"], grey: ["#eceef1", "#4b5563"] }[tone];
  return <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: tones[0], color: tones[1] }}>{children}</span>;
}

export function StatusCard({ app, state, detail, tone, waiting = false }: { app: "customer" | "picker" | "courier"; state: string; detail: string; tone: Parameters<typeof Tag>[0]["tone"]; waiting?: boolean }) {
  const Glyph = { customer: ShoppingCart, picker: Package, courier: Bike }[app];
  return (
    <div className={`${appFont} h-full rounded-[18px] bg-white p-4 text-[#1f2430] transition-opacity`} style={{ boxShadow: "0 10px 26px rgb(6 18 44 / 0.2)", opacity: waiting ? 0.72 : 1 }}>
      <p className="flex items-center gap-2 text-[13px] font-semibold"><span className="flex size-7 items-center justify-center rounded-lg" style={waiting ? { background: GREY, color: DIM } : { background: BLUSH, color: MAROON }}><Glyph aria-hidden size={15} /></span><span className="capitalize">{app}</span></p>
      <p className="mt-4 text-[11.5px] tabular-nums" style={{ color: DIM }}>{ORDER}</p>
      <p className="mt-1.5"><Tag tone={tone}>{state}</Tag></p>
      <p className="mt-2.5 text-[13px] leading-[1.45]">{detail}</p>
    </div>
  );
}

