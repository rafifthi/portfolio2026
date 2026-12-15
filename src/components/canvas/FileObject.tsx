"use client";

import { motion } from "framer-motion";
import { useRef, useSyncExternalStore } from "react";
import { Icon } from "@/components/Icon";
import type { CanvasFile } from "@/lib/canvas";
import { CameraIcon, ClapperIcon, DiscIcon, EnvelopeIcon, GelFolderIcon, PrintIcon, SheetIcon } from "./GlossIcons";

export const FILE_BOX = { w: 108, h: 120 };

const EASE = [0.16, 1, 0.3, 1] as const;

const PAPER = "var(--paper)";
const INK = "var(--ink)";

/*
 * Dithered 1-bit icons: each object is modelled as a tone map (how lit each
 * point is, 0 to 1, lit from the upper left) and printed through a 4x4 Bayer
 * threshold, so shading is all ink and paper dots, like a dithered illustration.
 * Modelled on a grid where one unit is 2 css px, then sampled twice per unit,
 * so each dither dot is one css px: fine dots, like a dithered illustration.
 */
const PX = 2;
const SS = 2;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const threshold = (x: number, y: number) => (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (e0: number, e1: number, v: number) => {
  const t = clamp01((v - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

type ToneMap = { w: number; h: number; at: (x: number, y: number) => number | null };

/**
 * Prints a tone map into two alpha masks: the object's shape, and its lit (paper)
 * dots. Painted once per icon in the browser; the colours come from CSS, so the
 * same masks print ink and paper in Manga and sky and cel paper in Retro Anime.
 */
function shade(map: ToneMap) {
  return { ...map, masks: null as null | { shape: string; lit: string } };
}
function paintMasks(map: ReturnType<typeof shade>) {
  if (map.masks) return map.masks;
  const W = map.w * SS, H = map.h * SS;
  const shape = document.createElement("canvas"), lit = document.createElement("canvas");
  shape.width = lit.width = W;
  shape.height = lit.height = H;
  const sctx = shape.getContext("2d")!, lctx = lit.getContext("2d")!;
  const sImg = sctx.createImageData(W, H), lImg = lctx.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const t = map.at((x + 0.5) / SS, (y + 0.5) / SS);
      if (t === null) continue;
      const i = (y * W + x) * 4 + 3;
      sImg.data[i] = 255;
      if (t > threshold(x, y)) lImg.data[i] = 255;
    }
  }
  sctx.putImageData(sImg, 0, 0);
  lctx.putImageData(lImg, 0, 0);
  map.masks = { shape: shape.toDataURL(), lit: lit.toDataURL() };
  return map.masks;
}

const noSubscribe = () => () => {};

function Dithered({ map }: { map: ReturnType<typeof shade> }) {
  // Masks need a canvas, so they paint on the client; the server sends an empty box of the same size.
  const onClient = useSyncExternalStore(noSubscribe, () => true, () => false);
  const masks = onClient ? paintMasks(map) : null;
  const w = map.w * PX, h = map.h * PX;
  const layer = (src: string, color: string) => ({
    background: color,
    WebkitMaskImage: `url(${src})`,
    maskImage: `url(${src})`,
    WebkitMaskSize: "100% 100%",
    maskSize: "100% 100%",
  });
  return (
    <span aria-hidden className="relative block" style={{ width: w, height: h }}>
      {masks && (
        <>
          <span className="absolute inset-0" style={layer(masks.shape, INK)} />
          <span className="absolute inset-0" style={layer(masks.lit, PAPER)} />
        </>
      )}
    </span>
  );
}

/** A 3x5 pixel alphabet for file-type tags. */
const FONT: Record<string, string[]> = {
  T: ["XXX", " X ", " X ", " X ", " X "],
  X: ["X X", "X X", " X ", "X X", "X X"],
  P: ["XX ", "X X", "XX ", "X  ", "X  "],
  D: ["XX ", "X X", "X X", "X X", "XX "],
  F: ["XXX", "X  ", "XX ", "X  ", "X  "],
};
const tagInk = (tag: string, x: number, y: number, ox: number, oy: number) => {
  const gx = Math.floor(x) - ox, gy = Math.floor(y) - oy;
  if (gy < 0 || gy > 4 || gx < 0) return false;
  const ch = FONT[tag[Math.floor(gx / 4)]];
  return !!ch && gx % 4 < 3 && ch[gy][gx % 4] === "X";
};

/** A sheet of paper with a curled corner, ruled text and its type. */
function page(tag: string) {
  const w = 24, h = 30, f = 7;
  return shade({
    w, h,
    at: (x, y) => {
      const cx = x - (w - f);
      if (cx > 0 && y < f && cx > y) return null; // the corner folded away
      if (cx > 0 && y < f) return cx > y - 1 ? 0 : 0.35 + 0.3 * (1 - y / f); // the flap: a crease, then shadow-to-light
      if (cx > -2 && cx < 1.5 && y < f + 1.5 && y > f - 1) return 0.2; // its shadow on the page
      if ([9, 12, 15].includes(Math.floor(y)) && x > 3 && x < 20) return 0;
      if (Math.floor(y) === 18 && x > 3 && x < 13) return 0;
      if (tagInk(tag, x, y, 4, 22)) return 0;
      return 0.98 - 0.42 * (x / w * 0.45 + y / h * 0.55); // lit from the upper left
    },
  });
}

/** A record: dark vinyl with fine grooves, two sheen wedges, a pale label, a hole. */
const DISC = shade({
  w: 28, h: 28,
  at: (x, y) => {
    const dx = x - 14, dy = y - 14, r = Math.hypot(dx, dy);
    if (r > 13.8 || r < 1.3) return null;
    if (r > 13) return 0.75; // the lit rim
    if (r < 5) return 0.92 - 0.35 * ((dy + 5) / 10) - (r > 4.3 ? 0.9 : 0);
    const groove = Math.floor(r * 1.4) % 2 ? 0.06 : 0;
    const a = Math.atan2(dy, dx);
    const sheen = Math.pow(Math.max(0, Math.cos(2 * (a + Math.PI / 4))), 8) * 0.75;
    return 0.1 + groove + sheen;
  },
});

/** A camera: shaded body with a grip band, a raised prism, a flash, and a lens like a lit glass ball. */
const CAMERA = shade({
  w: 34, h: 26,
  at: (x, y) => {
    const inBody = y >= 5 && !(y < 6 && (x < 1 || x > 33)) && !(y > 25 && (x < 1 || x > 33));
    const inTop = y >= 1 && y < 5 && x > 10 + (5 - y) * 0.6 && x < 23 - (5 - y) * 0.6;
    const inButton = y >= 2.5 && y < 5 && x > 26 && x < 31;
    if (!inBody && !inTop && !inButton) return null;
    const dx = x - 17, dy = y - 15.5, r = Math.hypot(dx, dy);
    if (r < 9.5) {
      if (r > 8.5) return 0.95; // bright metal ring
      if (r > 6.8) return 0.3 - 0.15 * (dy / 9);
      const spot = Math.exp(-((dx + 2.2) ** 2 + (dy + 2.2) ** 2) / 2.2);
      return 0.06 + 0.25 * smooth(6.8, 2, r) * 0.4 + 0.9 * spot; // dark glass with a hot glint
    }
    if (inButton || inTop) return 0.9 - 0.3 * (y / 5);
    if (y >= 8 && x >= 3 && x < 9 && y < 11) return 0.98; // flash window
    const base = 0.88 - 0.45 * (x / 34 * 0.4 + (y - 5) / 21 * 0.6);
    return y > 10 && y < 22 ? base * 0.5 : base; // the grip band, darker
  },
});

/** An envelope: shaded paper, the flap as a darker triangle with a crisp edge and a shadow under it. */
const MAIL = shade({
  w: 32, h: 22,
  at: (x, y) => {
    const flapY = Math.min(x, 32 - x) * (12.5 / 16);
    const base = 0.95 - 0.4 * (x / 32 * 0.4 + y / 22 * 0.6);
    if (x < 1 || x > 31 || y < 1 || y > 21) return 0.98;
    if (Math.abs(y - flapY) < 0.75) return 0;
    if (y < flapY) return base * 0.62;
    if (y - flapY < 2.5) return base * 0.45; // the flap's shadow
    return base;
  },
});

/** A clapperboard: striped clapper on a hinge, a shaded slate with ruled lines. */
const CLAPPER = shade({
  w: 32, h: 27,
  at: (x, y) => {
    if (y < 6) {
      if (x < 3) return 0.7; // hinge
      return (x + y * 1.2) % 8 < 4 ? 0.95 - 0.2 * (y / 6) : 0.04;
    }
    if (y < 7.5) return null;
    if (Math.floor(y) === 7 + 1 && x < 32) return 0.1; // the slate's top edge
    if ([13, 17, 21].includes(Math.floor(y)) && x > 3 && x < (y < 14 ? 22 : y < 18 ? 28 : 15)) return 0;
    return 0.9 - 0.4 * (x / 32 * 0.4 + (y - 7) / 20 * 0.6);
  },
});

const PAGES = { PDF: page("PDF"), TXT: page("TXT") };

/** Retro Anime: an original Y2K glossy icon set. */
function GlossGlyph({ file }: { file: CanvasFile }) {
  if (file.kind === "folder") return <GelFolderIcon thumb={file.thumb} />;
  if (file.kind === "pdf") return <SheetIcon tag="PDF" badge="#c9303c" />;
  if (file.kind === "sheet") return <SheetIcon tag="TXT" badge="#2a6fd6" />;
  if (file.kind === "photo") return <PrintIcon thumb={file.thumb} />;
  switch (file.icon) {
    case "Mail":
      return <EnvelopeIcon />;
    case "Disc3":
      return <DiscIcon />;
    case "Aperture":
      return <CameraIcon />;
    case "Clapperboard":
      return <ClapperIcon />;
    default:
      return <SolidMark file={file} />;
  }
}

/** Both icon sets are rendered; CSS shows the one for the colour mode (no flash on first paint). */
function Glyph({ file }: { file: CanvasFile }) {
  return (
    <>
      <span className="icon-ink block">
        <InkGlyph file={file} />
      </span>
      <span className="icon-anime">
        <GlossGlyph file={file} />
      </span>
    </>
  );
}

/** Manga: dithered glyphs in two values, paper and ink, shading printed as dots. */
function InkGlyph({ file }: { file: CanvasFile }) {
  if (file.kind === "folder") {
    return (
      // Clean line art: an ink back with a paper outline and tab, a solid paper front
      // with one ink lip line. A project's image sits in the front, dithered.
      <span className="relative block h-[54px] w-[68px]">
        <svg aria-hidden width="68" height="54" viewBox="0 0 68 54" className="absolute inset-0" shapeRendering="crispEdges">
          <path d="M0.75 3.75 V0.75 H24 L28 5 H67.25 V30 H0.75 Z" fill={INK} stroke={PAPER} strokeWidth="1.5" />
        </svg>
        <span
          className="absolute inset-x-0 bottom-0 top-[12px] overflow-hidden"
          style={{ background: PAPER, padding: file.thumb ? 3 : 0 }}
        >
          {file.thumb ? (
            <img src={file.thumb} alt="" draggable={false} className="dither block h-full w-full object-cover" />
          ) : (
            <span className="mx-[6px] mt-[5px] block h-[1.5px]" style={{ background: INK }} />
          )}
        </span>
      </span>
    );
  }

  if (file.kind === "sheet" || file.kind === "pdf") return <Dithered map={PAGES[file.kind === "pdf" ? "PDF" : "TXT"]} />;

  if (file.kind === "photo") {
    // A print: paper border with a hard 1-bit drop shadow, the picture dithered.
    return (
      <span className="block p-[3px]" style={{ background: PAPER, boxShadow: `3px 3px 0 ${INK}, 3px 3px 0 1.5px ${PAPER}` }}>
        {file.thumb ? (
          <img src={file.thumb} alt="" draggable={false} className="dither block h-[48px] w-[63px] object-cover" />
        ) : (
          <span className="tone-30 block h-[48px] w-[63px]" />
        )}
      </span>
    );
  }

  // App files stand on their own: a paper mark, no tile behind it.
  return <SolidMark file={file} />;
}

function SolidMark({ file }: { file: CanvasFile }) {
  if (file.mark) {
    return (
      <span className="block font-display text-[3rem] font-bold leading-none" style={{ color: PAPER }}>
        {file.mark}
      </span>
    );
  }
  switch (file.icon) {
    case "Mail":
      return <Dithered map={MAIL} />;
    case "Disc3":
      return <Dithered map={DISC} />;
    case "Aperture":
      return <Dithered map={CAMERA} />;
    case "Clapperboard":
      return <Dithered map={CLAPPER} />;
    default:
      return (
        <span className="flex size-[52px] items-center justify-center" style={{ color: PAPER }}>
          <Icon name={file.icon || "AppWindow"} size={44} />
        </span>
      );
  }
}

interface FileObjectProps {
  file: CanvasFile;
  x: number;
  y: number;
  /** Where the file flies out from (the core), relative to its own centre. */
  from: { x: number; y: number };
  index: number;
  selected: boolean;
  onSelect: () => void;
  onOpen: () => void;
}

export default function FileObject({ file, x, y, from, index, selected, onSelect, onOpen }: FileObjectProps) {
  const dragged = useRef(false);

  return (
    <motion.button
      type="button"
      drag
      dragMomentum={false}
      // A press that turns into a drag never opens: the flag is set once the
      // pointer has moved past framer's drag threshold and cleared on the next press.
      onPointerDown={() => {
        dragged.current = false;
      }}
      onDragStart={() => {
        dragged.current = true;
      }}
      onClick={() => {
        if (dragged.current) return;
        // One click or tap opens, for mouse, touch and keyboard alike.
        onSelect();
        onOpen();
      }}
      aria-label={file.description}
      initial={{ x: from.x, y: from.y, scale: 0.2, opacity: 0 }}
      animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
      exit={{ x: from.x, y: from.y, scale: 0.2, opacity: 0, transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
      // A smooth flight out from the core with a light stagger (held frames read as stutter here).
      transition={{ duration: 0.55, ease: EASE, delay: 0.035 * index }}
      whileDrag={{ scale: 1.04 }}
      className="group pointer-events-auto absolute flex cursor-default flex-col items-center gap-2 outline-none"
      style={{ left: x - FILE_BOX.w / 2, top: y - FILE_BOX.h / 2, width: FILE_BOX.w, touchAction: "none" }}
    >
      <span
        className="flex h-[62px] items-end justify-center p-1 group-focus-visible:outline group-focus-visible:outline-[1.5px] group-focus-visible:outline-offset-2"
        style={{ outlineColor: "var(--text-primary)" }}
      >
        {/* A slight tilt on hover, like picking a file up off the desk: two held frames, not a glide. */}
        <span className="file-glyph block transition-transform duration-150 ease-[steps(2,end)] group-hover:-rotate-[5deg] group-hover:scale-[1.04]">
          <Glyph file={file} />
        </span>
      </span>
      <span
        data-selected={selected}
        className="file-caption line-clamp-2 max-w-full px-1.5 py-0.5 text-center font-mono text-[11px] font-medium uppercase leading-[1.2] tracking-[0.04em]"
        style={
          // An ink knockout keeps the caption clear of stars; selected inverts to paper.
          selected
            ? { background: "var(--paper)", color: "var(--ink)" }
            : { background: "var(--ink)", color: "var(--paper)" }
        }
      >
        {file.name}
      </span>
    </motion.button>
  );
}
