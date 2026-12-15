"use client";

import { useId, type ReactNode } from "react";

/*
 * Retro Anime desktop icons: an original Y2K glossy set. Soft gradients, a
 * white gloss cap across the top of each object, a fine darker edge, and a soft
 * drop shadow (on `.icon-anime` in globals.css). Original drawings, not any
 * system's icon set.
 */

const EDGE = "rgb(20 30 60 / 0.55)";

function Svg({ w, h, children }: { w: number; h: number; children: ReactNode }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden overflow="visible">
      {children}
    </svg>
  );
}

function useIds() {
  const base = useId().replace(/:/g, "");
  return (name: string) => `${base}${name}`;
}

/** A vertical gradient. */
function Grad({ id, stops, x2 = 0, y2 = 1 }: { id: string; stops: [number, string, number?][]; x2?: number; y2?: number }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>
      {stops.map(([o, c, a = 1]) => (
        <stop key={o} offset={o} stopColor={c} stopOpacity={a} />
      ))}
    </linearGradient>
  );
}

/** Project folders: a translucent gel folder with the project's picture on a card inside. */
export function GelFolderIcon({ thumb }: { thumb?: string }) {
  const id = useIds();
  return (
    <Svg w={68} h={56}>
      <defs>
        <Grad id={id("b")} stops={[[0, "#8cc4ff"], [1, "#2a68d0"]]} />
        <Grad id={id("f")} stops={[[0, "#a9d6ff", 0.92], [0.5, "#5a9df0", 0.9], [1, "#2c66c8", 0.95]]} />
        <Grad id={id("g")} stops={[[0, "#ffffff", 0.85], [1, "#ffffff", 0]]} />
        <clipPath id={id("c")}>
          <rect x={10} y={6} width={48} height={34} rx={2} />
        </clipPath>
      </defs>
      <path d="M3 8 Q3 4 7 4 H24 L29 9 H61 Q65 9 65 13 V50 H3 Z" fill={`url(#${id("b")})`} stroke={EDGE} strokeWidth={1} />
      <g transform="rotate(-4 34 24)">
        <rect x={9} y={5} width={50} height={36} rx={2} fill="#ffffff" stroke={EDGE} strokeWidth={0.8} />
        <g clipPath={`url(#${id("c")})`}>
          {thumb ? (
            <image href={thumb} x={10} y={6} width={48} height={34} preserveAspectRatio="xMidYMid slice" />
          ) : (
            <rect x={10} y={6} width={48} height={34} fill="#dbe6f7" />
          )}
        </g>
      </g>
      <path d="M2 24 Q2 20 6 20 H62 Q66 20 66 24 L64 50 Q64 54 60 54 H8 Q4 54 4 50 Z" fill={`url(#${id("f")})`} stroke={EDGE} strokeWidth={1} />
      <path d="M6 22 H62 Q64 22 64 25 L63.6 30 Q34 26 4.4 30 L4 25 Q4 22 6 22 Z" fill={`url(#${id("g")})`} />
    </Svg>
  );
}

/** Text files and the CV: a sheet with a turned corner, grey lines and a gel type badge. */
export function SheetIcon({ tag, badge }: { tag: string; badge: string }) {
  const id = useIds();
  return (
    <Svg w={50} h={60}>
      <defs>
        <Grad id={id("p")} stops={[[0, "#ffffff"], [1, "#dfe5ee"]]} x2={1} y2={1} />
        <Grad id={id("k")} stops={[[0, "#ffffff"], [1, "#b9c3d2"]]} x2={1} y2={1} />
        <Grad id={id("t")} stops={[[0, "#ffffff", 0.75], [0.5, "#ffffff", 0.15], [0.51, "#ffffff", 0]]} />
      </defs>
      <path d="M6 2 H32 L44 14 V56 Q44 58 42 58 H6 Q4 58 4 56 V4 Q4 2 6 2 Z" fill={`url(#${id("p")})`} stroke={EDGE} strokeWidth={1} />
      <path d="M32 2 V12 Q32 14 34 14 H44 Z" fill={`url(#${id("k")})`} stroke={EDGE} strokeWidth={1} strokeLinejoin="round" />
      {[20, 25, 30, 35].map((y, i) => (
        <rect key={y} x={10} y={y} width={i === 3 ? 16 : 28} height={2} rx={1} fill="#9aa6b8" />
      ))}
      <g>
        <rect x={14} y={42} width={30} height={13} rx={6.5} fill={badge} stroke={EDGE} strokeWidth={0.8} />
        <rect x={15} y={43} width={28} height={11} rx={5.5} fill={`url(#${id("t")})`} />
        <text x={29} y={51.6} textAnchor="middle" fontSize={8} fontWeight={700} fontFamily="var(--font-text)" fill="#ffffff" letterSpacing="0.04em">
          {tag}
        </text>
      </g>
    </Svg>
  );
}

/** Music: a compact disc catching a rainbow, with a clear hub. */
export function DiscIcon() {
  const id = useIds();
  const cx = 28, cy = 28, r = 25;
  const wedge = (a0: number, a1: number) => {
    const p = (a: number) => `${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}`;
    return `M${cx} ${cy} L${p(a0)} A${r} ${r} 0 0 1 ${p(a1)} Z`;
  };
  const sheen = ["#ff8fb1", "#ffd36e", "#9cf0b0", "#7fc8ff", "#c39cff"];
  return (
    <Svg w={56} h={56}>
      <defs>
        <radialGradient id={id("s")} cx="0.35" cy="0.3" r="0.8">
          <stop offset={0} stopColor="#ffffff" />
          <stop offset={0.6} stopColor="#d8dee8" />
          <stop offset={1} stopColor="#9fa9b8" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id("s")})`} />
      {[-0.9, 2.25].map((base) =>
        sheen.map((c, i) => <path key={`${base}${c}`} d={wedge(base + i * 0.13, base + (i + 1) * 0.13)} fill={c} opacity={0.45} />),
      )}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={EDGE} strokeWidth={1} />
      <circle cx={cx} cy={cy} r={8} fill="#eef2f8" stroke="#aeb7c6" strokeWidth={1} />
      <circle cx={cx} cy={cy} r={3.2} fill="#5a6478" />
      <path d={`M${cx - 18} ${cy - 12} A22 22 0 0 1 ${cx - 4} ${cy - 21}`} stroke="#ffffff" strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.9} />
    </Svg>
  );
}

/** Photos: a brushed-silver camera with a glossy blue lens. */
export function CameraIcon() {
  const id = useIds();
  return (
    <Svg w={64} h={50}>
      <defs>
        <Grad id={id("m")} stops={[[0, "#f4f6f9"], [0.5, "#c3cad5"], [1, "#8d97a8"]]} />
        <radialGradient id={id("l")} cx="0.38" cy="0.32" r="0.75">
          <stop offset={0} stopColor="#9fe0ff" />
          <stop offset={0.45} stopColor="#2a6fd6" />
          <stop offset={1} stopColor="#0b1d4a" />
        </radialGradient>
      </defs>
      <path d="M20 10 Q21 5 26 5 H38 Q43 5 44 10 Z" fill={`url(#${id("m")})`} stroke={EDGE} strokeWidth={1} />
      <rect x={3} y={10} width={58} height={36} rx={6} fill={`url(#${id("m")})`} stroke={EDGE} strokeWidth={1} />
      <rect x={3} y={19} width={58} height={18} fill="#3b4252" opacity={0.85} />
      <rect x={48} y={13} width={8} height={4} rx={1.5} fill="#ffe9a8" stroke={EDGE} strokeWidth={0.6} />
      <circle cx={32} cy={28} r={14} fill="#dfe4ec" stroke={EDGE} strokeWidth={1} />
      <circle cx={32} cy={28} r={10.5} fill={`url(#${id("l")})`} stroke="#0b1d4a" strokeWidth={1} />
      <ellipse cx={28} cy={23.5} rx={4.5} ry={2.6} fill="#ffffff" opacity={0.8} />
      <path d="M6 12 H58" stroke="#ffffff" strokeWidth={1.4} opacity={0.8} strokeLinecap="round" />
    </Svg>
  );
}

/** Mail: a glossy envelope with a gel stamp. */
export function EnvelopeIcon() {
  const id = useIds();
  return (
    <Svg w={62} h={46}>
      <defs>
        <Grad id={id("e")} stops={[[0, "#ffffff"], [1, "#d5dde9"]]} />
        <Grad id={id("f")} stops={[[0, "#eef2f8"], [1, "#c2ccdb"]]} />
      </defs>
      <rect x={2} y={6} width={58} height={38} rx={3} fill={`url(#${id("e")})`} stroke={EDGE} strokeWidth={1} />
      <path d="M2.5 7 L31 29 L59.5 7" fill={`url(#${id("f")})`} stroke={EDGE} strokeWidth={1} strokeLinejoin="round" />
      <path d="M2.5 43 L24 24 M59.5 43 L38 24" stroke="#aab4c4" strokeWidth={1} />
      <rect x={45} y={10} width={11} height={12} rx={1.5} fill="#2a6fd6" stroke="#ffffff" strokeWidth={1.4} />
      <rect x={46.2} y={11.2} width={8.6} height={4.5} rx={1} fill="#ffffff" opacity={0.45} />
    </Svg>
  );
}

/** The Watchlist: a glossy black clapperboard with white bands. */
export function ClapperIcon() {
  const id = useIds();
  return (
    <Svg w={62} h={54}>
      <defs>
        <Grad id={id("k")} stops={[[0, "#5a6170"], [1, "#14171f"]]} />
        <Grad id={id("g")} stops={[[0, "#ffffff", 0.5], [1, "#ffffff", 0]]} />
      </defs>
      <g transform="rotate(-10 6 16)">
        <rect x={4} y={6} width={54} height={11} rx={2} fill={`url(#${id("k")})`} stroke={EDGE} strokeWidth={1} />
        {[10, 22, 34, 46].map((x) => (
          <path key={x} d={`M${x} 6 L${x + 6} 6 L${x + 1} 17 L${x - 5} 17 Z`} fill="#f4f6f9" />
        ))}
      </g>
      <rect x={4} y={19} width={54} height={32} rx={3} fill={`url(#${id("k")})`} stroke={EDGE} strokeWidth={1} />
      <rect x={5} y={20} width={52} height={10} rx={2} fill={`url(#${id("g")})`} />
      {[30, 37, 44].map((y, i) => (
        <rect key={y} x={10} y={y} width={i === 2 ? 20 : 40} height={2.2} rx={1.1} fill="#dfe4ec" opacity={0.9} />
      ))}
    </Svg>
  );
}

/** A photo file: a white-bordered print, tilted, with a gloss streak. */
export function PrintIcon({ thumb }: { thumb?: string }) {
  const id = useIds();
  return (
    <Svg w={66} h={56}>
      <defs>
        <clipPath id={id("c")}>
          <rect x={9} y={8} width={48} height={36} />
        </clipPath>
        <Grad id={id("g")} stops={[[0, "#ffffff", 0.55], [0.4, "#ffffff", 0]]} x2={1} y2={1} />
      </defs>
      <g transform="rotate(-5 33 28)">
        <rect x={5} y={4} width={56} height={48} rx={1.5} fill="#ffffff" stroke={EDGE} strokeWidth={1} />
        <g clipPath={`url(#${id("c")})`}>
          {thumb ? (
            <image href={thumb} x={9} y={8} width={48} height={36} preserveAspectRatio="xMidYMid slice" />
          ) : (
            <rect x={9} y={8} width={48} height={36} fill="#9fc4ee" />
          )}
          <rect x={9} y={8} width={48} height={36} fill={`url(#${id("g")})`} />
        </g>
      </g>
    </Svg>
  );
}
