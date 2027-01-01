import Image from "next/image";
import type { CSSProperties } from "react";

export type Tier = "white" | "maroon" | "black";

/** The tier's stone, from the Figma file. */
export function Gem({ tier, size = 52, style }: { tier: Tier; size?: number; style?: CSSProperties }) {
  return <Image src={`/images/cases/sakinah/gem-${tier}.svg`} alt="" width={size} height={size} unoptimized style={style} className="flex-shrink-0" />;
}

/** One point. */
export function Coin({ size = 12 }: { size?: number }) {
  return <Image src="/images/cases/sakinah/coin.webp" alt="" width={size} height={size} unoptimized className="flex-shrink-0" />;
}

/** The member's code, as it stands on the home screen. */
export function Qr({ size = 20 }: { size?: number }) {
  return <Image src="/images/cases/sakinah/qr.svg" alt="" width={size} height={size} unoptimized className="flex-shrink-0" />;
}

export const TIER_FACTS: Record<Tier, { name: string; from: string; low: string; high: string }> = {
  white: { name: "White", from: "When you join", low: "0.5x", high: "1x" },
  maroon: { name: "Maroon", from: "1,000 points", low: "0.75x", high: "2x" },
  black: { name: "Black", from: "3,000 points", low: "1.5x", high: "3x" },
};

export const POINT_STATES = [
  { name: "Received", value: "300", icon: "received", text: "In your balance, with the date it lasts until." },
  { name: "Pending", value: "300", icon: "pending", text: "A receipt you sent is being checked." },
  { name: "Redeemed", value: "3,500", icon: "redeemed", text: "Spent, with the item it bought." },
  { name: "Expired", value: "50", icon: "expired", text: "Gone, and it says when." },
] as const;
