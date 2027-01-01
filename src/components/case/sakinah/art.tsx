import type { CSSProperties } from "react";

export type Tier = "white" | "maroon" | "black";

/** Facets clockwise from the top right, then the two halves of the table. */
const GEM: Record<Tier, string[]> = {
  white: ["#dbe7f0", "#c9d9e5", "#9fb0bd", "#7d8c98", "#b9cbd8", "#e8f0f6", "#cfdde8", "#bccedb"],
  maroon: ["#ecd0d3", "#c98289", "#e3bcc0", "#a8434d", "#6f1a23", "#b04b55", "#f6e6e8", "#dcaab0"],
  black: ["#b5b5b5", "#7c7c7c", "#4d4d4d", "#3b3b3b", "#585858", "#6b6b6b", "#a2a2a2", "#868686"],
};

const OUTER = [[50, 2], [95, 28], [95, 82], [50, 108], [5, 82], [5, 28]];
const INNER = [[50, 29], [74, 42], [74, 68], [50, 81], [26, 68], [26, 42]];

/** The tier's stone, redrawn from the Figma file. */
export function Gem({ tier, size = 52, style }: { tier: Tier; size?: number; style?: CSSProperties }) {
  const shade = GEM[tier];
  return (
    <svg aria-hidden viewBox="0 0 100 110" width={size} height={size * 1.1} style={style} className="flex-shrink-0">
      {OUTER.map((point, index) => {
        const next = (index + 1) % 6;
        return <polygon key={index} points={[point, OUTER[next], INNER[next], INNER[index]].join(" ")} fill={shade[index]} stroke={shade[index]} strokeWidth="0.6" />;
      })}
      <polygon points={[INNER[0], INNER[1], INNER[2], INNER[3]].join(" ")} fill={shade[7]} />
      <polygon points={[INNER[0], INNER[3], INNER[4], INNER[5]].join(" ")} fill={shade[6]} />
    </svg>
  );
}

/** One point. */
export function Coin({ size = 12 }: { size?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 40 40" width={size} height={size} className="flex-shrink-0">
      <circle cx="18" cy="22" r="17" fill="#5a1a1c" />
      <circle cx="21" cy="19" r="17" fill="#8f3033" />
      <circle cx="21" cy="19" r="12.5" fill="#5e1518" />
      <g transform="rotate(-14 21 19)">
        <rect x="15" y="13" width="12" height="12" rx="1.5" fill="#dfe1ec" />
        <path d="M15 13 21 19 27 13Z" fill="#fff" />
        <path d="M15 25 21 19 27 25Z" fill="#b9bccd" />
      </g>
    </svg>
  );
}

/** Garments drawn for this page, standing in for the client's catalogue photos. */
export function Garment({ kind, tone, className }: { kind: "telekung" | "thobe"; tone: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 80 100" preserveAspectRatio="xMidYMax meet" className={className} style={{ background: "#dcd5d1" }}>
      {kind === "telekung" ? (
        <>
          <path d="M40 12C25 12 21 25 21 38 20 56 8 74 5 100H75C72 74 60 56 59 38 59 25 55 12 40 12Z" fill={tone} />
          <path d="M40 22C32 22 29.500 29 29.500 36 29.500 45 34 51 40 51S50.500 45 50.500 36C50.500 29 48 22 40 22Z" fill="#e3c0a6" />
          <path d="M26 46C30 58 50 58 54 46 55 66 50 78 52 100M27 58C24 72 26 86 22 100M40 57C41 72 37 86 38 100" fill="none" stroke="#000" strokeOpacity="0.16" strokeWidth="1.400" />
        </>
      ) : (
        <>
          <path d="M33 14H47L62 22 68 58 60 60 55 40 58 96H22L25 40 20 60 12 58 18 22Z" fill={tone} />
          <path d="M33 14C35 19 45 19 47 14V11H33Z" fill="#000" fillOpacity="0.22" />
          <path d="M40 18V44M30 50C29 66 30 80 28 96M50 50C51 66 50 80 52 96" fill="none" stroke="#000" strokeOpacity="0.18" strokeWidth="1.400" />
        </>
      )}
    </svg>
  );
}

/** A stand-in QR: a fixed pattern that does not scan. */
export function Qr({ size = 20, color = "#972530" }: { size?: number; color?: string }) {
  const cells = "1010011010110100101101100101001101011010";
  return (
    <svg aria-hidden viewBox="0 0 21 21" width={size} height={size} fill={color} className="flex-shrink-0">
      {[[0, 0], [14, 0], [0, 14]].map(([x, y]) => (
        <path key={`${x}-${y}`} fillRule="evenodd" d={`M${x} ${y}h7v7h-7ZM${x + 1} ${y + 1}v5h5v-5ZM${x + 2} ${y + 2}h3v3h-3Z`} />
      ))}
      {[...cells].map((cell, index) => (cell === "1" ? <rect key={index} x={8 + (index % 5) + (index > 19 ? 5 : 0)} y={index > 19 ? 9 + Math.floor((index - 20) / 5) * 3 : Math.floor(index / 5) * 4 + 1} width="1" height="2" /> : null))}
    </svg>
  );
}
