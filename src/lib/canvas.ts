import type { AboutData, CmsEntry, NoteData, PortfolioCategory, PortfolioEntryData, WifeData } from "./cms";
import { browserImageUrl, PORTFOLIO_CATEGORIES } from "./cms";
import { notes as staticNotes } from "./data";
import { caseSlug } from "./portfolio-slug";
import { siteLinks } from "./site";

/**
 * Information architecture for the home canvas.
 *
 * The orbit around the galaxy's core is the only navigation. Each orbit node is
 * a view; entering a view spills that view's files onto the canvas. Work has a
 * second ring that filters projects by category.
 */

/**
 * About holds what matters (who, the CV, career, education); Personal holds the
 * extras (family, music, photos, the watchlist, how the site works).
 */
export type ViewId = "work" | "about" | "personal" | "contact";

export const ORBIT_VIEWS: { id: ViewId; label: string }[] = [
  { id: "work", label: "Work" },
  { id: "about", label: "About" },
  { id: "personal", label: "Personal" },
  { id: "contact", label: "Contact" },
];

export const WORK_RINGS = PORTFOLIO_CATEGORIES;

/** Work's Product / Design / Build filter ring. Off for now; the category field still feeds captions. */
export const WORK_RINGS_ENABLED = false;

export function isViewId(value: string | null | undefined): value is ViewId {
  return ORBIT_VIEWS.some((view) => view.id === value);
}

/** Old section names that still resolve, so earlier links keep working. */
export function resolveViewId(value: string | null | undefined): ViewId | null {
  if (value === "notes") return "personal";
  return isViewId(value) ? value : null;
}

export function isRingId(value: string | null | undefined): value is PortfolioCategory {
  return WORK_RINGS.some((ring) => ring.id === value);
}

export type FileKind = "folder" | "sheet" | "photo" | "pdf" | "app";

export type FileAction =
  | { type: "route"; href: string }
  | { type: "window"; appId: string }
  | { type: "link"; href: string };

export interface CanvasFile {
  id: string;
  /** File-name caption under the object. */
  name: string;
  /** What opening it does, for assistive tech ("Open the Lumona ERP case study"). */
  description: string;
  kind: FileKind;
  /** Thumbnail shown inside folders, photos and pdfs. */
  thumb?: string;
  /** Lucide icon drawn inside an `app` object. */
  icon?: string;
  /** Short text mark drawn instead of an icon (brand marks lucide doesn't carry). */
  mark?: string;
  action: FileAction;
}

interface ViewContent {
  portfolio: CmsEntry<PortfolioEntryData>[];
  notes: CmsEntry<NoteData>[];
  about: AboutData;
  wife: WifeData;
}

function fileName(title: string, extension: string) {
  return `${title.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.${extension}`;
}

export function workFiles(entries: CmsEntry<PortfolioEntryData>[], ring: PortfolioCategory | null): CanvasFile[] {
  return entries
    .filter((entry) => !ring || entry.data.category === ring)
    .map((entry) => {
      const title = entry.data.title || entry.title;
      return {
        id: `work:${entry.id}`,
        name: title,
        description: `Open the ${title} case study`,
        kind: "folder",
        thumb: browserImageUrl(entry.data.desktop?.image || entry.data.banner || "") || undefined,
        action: { type: "route", href: `/work/${caseSlug(entry, entries)}` },
      } satisfies CanvasFile;
    });
}

function noteFolders(entries: CmsEntry<NoteData>[]): string[] {
  const source = entries.length > 0 ? entries.map((entry) => entry.data.folder) : staticNotes.map((note) => note.folder);
  return [...new Set(source.filter(Boolean))];
}

export function viewFiles(view: ViewId, ring: PortfolioCategory | null, content: ViewContent): CanvasFile[] {
  switch (view) {
    case "work":
      return workFiles(content.portfolio, ring);
    case "about":
      return [
        { id: "about:about", name: "about.txt", description: `Read about ${content.about.title}`, kind: "sheet", action: { type: "window", appId: "about" } },
        { id: "about:cv", name: "cv.pdf", description: "Open the CV (PDF) in a new tab", kind: "pdf", action: { type: "link", href: encodeURI("/ATS PM Q3 2026 - Rafif Fathi.pdf") } },
        ...noteFolders(content.notes).map((folder) => ({
          id: `notes:${folder}`,
          name: folder,
          description: `Open the ${folder} notes`,
          kind: "folder" as const,
          action: { type: "window" as const, appId: `notes:${folder}` },
        })),
      ];
    case "personal":
      return [
        {
          id: "about:wife",
          name: fileName(content.wife.name || "wife", "jpg"),
          description: `Meet ${content.wife.name}`,
          kind: "photo",
          thumb: browserImageUrl(content.wife.desktop?.image || content.wife.photo) || undefined,
          action: { type: "window", appId: "wife" },
        },
        { id: "about:music", name: "Music", description: "Open Music", kind: "app", icon: "Disc3", action: { type: "window", appId: "music" } },
        { id: "about:photos", name: "Photos", description: "Open Photos", kind: "app", icon: "Aperture", action: { type: "window", appId: "photos" } },
        { id: "about:netflix", name: "Watchlist", description: "Open the watchlist", kind: "app", icon: "Clapperboard", action: { type: "window", appId: "netflix" } },
        { id: "about:readme", name: "readme.txt", description: "Read how this site works", kind: "sheet", action: { type: "window", appId: "readme" } },
      ];
    case "contact":
      return [
        { id: "contact:email", name: "Email", description: "Write an email to Rafif", kind: "app", icon: "Mail", action: { type: "link", href: siteLinks.email } },
        { id: "contact:linkedin", name: "LinkedIn", description: "Open Rafif's LinkedIn profile in a new tab", kind: "app", mark: "in", action: { type: "link", href: siteLinks.linkedin } },
        { id: "contact:card", name: "contact.txt", description: "Open contact details", kind: "sheet", action: { type: "window", appId: "contact" } },
      ];
  }
}

// ── Placement ──────────────────────────────────────────────────────────────

export interface Placement {
  /** Centre of the object, in px from the canvas's top-left. */
  x: number;
  y: number;
}

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

/**
 * Scatters files on an ellipse around the core, clear of the orbit, the frame
 * bars and each other. Deterministic per file id, so a view always lands the
 * same way at a given size.
 */
export function placeFiles(
  files: CanvasFile[],
  viewport: { width: number; height: number },
  opts: { orbitRadius: number; topInset: number; bottomInset: number; objectSize: { w: number; h: number } }
): Placement[] {
  const { width, height } = viewport;
  const cx = width / 2;
  const cy = height / 2;
  const halfW = opts.objectSize.w / 2;
  const halfH = opts.objectSize.h / 2;
  const minX = halfW + 16;
  const maxX = width - halfW - 16;
  const minY = opts.topInset + halfH;
  const maxY = height - opts.bottomInset - halfH;
  const n = files.length;
  if (n === 0) return [];

  // Outer ellipse reaches toward the frame; inner keeps clear of the orbit.
  const outerX = Math.max(cx - minX, 0);
  const outerY = Math.max(Math.min(cy - minY, maxY - cy), 0);
  const inner = opts.orbitRadius + Math.max(halfW, halfH) + 36;

  const placed: Placement[] = [];
  files.forEach((file, i) => {
    const jitter = hash(file.id);
    // Start just left of top so the first file never sits under the name.
    const angle = -Math.PI * 0.62 + (i / n) * Math.PI * 2 + (jitter - 0.5) * (Math.PI / Math.max(n, 3)) * 0.6;
    const reach = 0.62 + hash(`${file.id}:r`) * 0.32;
    let rx = Math.max(inner, outerX * reach);
    let ry = Math.max(inner, outerY * reach);
    let x = cx + Math.cos(angle) * rx;
    let y = cy + Math.sin(angle) * ry;
    // Nudge outward until clear of already placed objects.
    for (let step = 0; step < 6; step++) {
      const clash = placed.some((p) => Math.abs(p.x - x) < opts.objectSize.w + 12 && Math.abs(p.y - y) < opts.objectSize.h + 12);
      if (!clash) break;
      rx *= 1.12;
      ry *= 1.1;
      x = cx + Math.cos(angle + step * 0.12) * rx;
      y = cy + Math.sin(angle + step * 0.12) * ry;
    }
    placed.push({
      x: Math.min(Math.max(x, minX), maxX),
      y: Math.min(Math.max(y, minY), maxY),
    });
  });
  return placed;
}

type CompactOptions = { footprint: number; topInset: number; bottomInset: number; objectSize: { w: number; h: number } };

/** How many scatters are drawn before the best one is kept. */
const SCATTER_TRIES = 1000;
/** Tries at finding one file a free spot before that scatter is given up. */
const SPOT_TRIES = 40;
/** Empty space at the foot of the object box, under a two-line caption. */
const BOX_SLACK = 16;

/**
 * Phone placement: files scatter loosely in the free space around the orbit,
 * above it, below it and into the corners beside it. Many random scatters are
 * drawn and the best kept: nothing touching, both halves used, and no two files
 * lined up in a row or column. Seeded by the files, so a view always lands the
 * same way at a given size. On short screens a second pass packs closer (most
 * files are narrower than their box); with no room even then, files go in rows.
 */
export function placeFilesCompact(files: CanvasFile[], viewport: { width: number; height: number }, opts: CompactOptions): Placement[] {
  if (files.length === 0) return [];
  return scatter(files, viewport, opts, 0) ?? scatter(files, viewport, opts, 12) ?? placeFilesInRows(files, viewport, opts);
}

/** One scatter search; `squeeze` px are shaved off each file's width and the orbit's clearance. */
function scatter(files: CanvasFile[], viewport: { width: number; height: number }, opts: CompactOptions, squeeze: number): Placement[] | null {
  const w = opts.objectSize.w - squeeze;
  const clearance = opts.footprint - squeeze;
  const h = opts.objectSize.h - BOX_SLACK;
  // From a placement (the full box's centre) up to the drawn part's centre.
  const lift = BOX_SLACK / 2;
  const cx = viewport.width / 2;
  const cy = viewport.height / 2;
  const minX = opts.objectSize.w / 2 + 6;
  const maxX = viewport.width - minX;
  const minY = opts.topInset + h / 2;
  const maxY = viewport.height - opts.bottomInset - h / 2;
  if (maxX <= minX || maxY <= minY) return null;

  let state = Math.floor(hash(files.map((file) => file.id).join("|")) * 2147483645) + 1;
  const random = () => (state = (state * 48271) % 2147483647) / 2147483647;
  const clearOfOrbit = (x: number, y: number) =>
    Math.hypot(Math.max(0, Math.abs(x - cx) - w / 2), Math.max(0, Math.abs(y - cy) - h / 2)) >= clearance;
  const gapBetween = (a: Placement, b: Placement) => Math.max(Math.abs(a.x - b.x) - w, Math.abs(a.y - b.y) - h);

  let best: Placement[] | null = null;
  let bestScore = -Infinity;
  for (let attempt = 0; attempt < SCATTER_TRIES; attempt++) {
    const spots: Placement[] = [];
    while (spots.length < files.length) {
      let spot: Placement | null = null;
      for (let t = 0; t < SPOT_TRIES && !spot; t++) {
        const next = { x: minX + random() * (maxX - minX), y: minY + random() * (maxY - minY) };
        if (clearOfOrbit(next.x, next.y) && spots.every((other) => gapBetween(next, other) >= 2)) spot = next;
      }
      if (!spot) break;
      spots.push(spot);
    }
    if (spots.length < files.length) continue;

    let score = 0;
    for (let i = 0; i < spots.length; i++) {
      for (let j = 0; j < i; j++) {
        // Room to breathe counts up to a point; past it, spreading out just pushes files to the edges.
        score += Math.min(gapBetween(spots[i], spots[j]), 24) / 24;
        // Lining up reads as a grid: side by side at one height, or stacked in one column.
        score -= Math.max(0, 1 - Math.abs(spots[i].y - spots[j].y) / 32) + Math.max(0, 1 - Math.abs(spots[i].x - spots[j].x) / 32);
      }
    }
    // Keep the scatter from leaning to one side, or crowding one half.
    score -= Math.abs(spots.reduce((sum, spot) => sum + spot.x - cx, 0) / spots.length) / 40;
    const above = spots.filter((spot) => spot.y < cy).length;
    score -= Math.max(0, Math.abs(2 * above - spots.length) - 1);
    if (score > bestScore) {
      best = spots;
      bestScore = score;
    }
  }
  return best?.map((spot) => ({ x: spot.x, y: spot.y + lift })) ?? null;
}

/** Rows below the orbit first, then above it: for phones too small, or views too full, to scatter. */
function placeFilesInRows(
  files: CanvasFile[],
  viewport: { width: number; height: number },
  opts: CompactOptions
): Placement[] {
  const { width, height } = viewport;
  const cy = height / 2;
  const gap = 12;
  let pitch = opts.objectSize.w + gap;
  let perRow = Math.max(1, Math.floor((width - 24 + gap) / pitch));
  const rowsBelow: number[] = [];
  const rowsAbove: number[] = [];
  for (let y = cy + opts.footprint + opts.objectSize.h / 2; y + opts.objectSize.h / 2 <= height - opts.bottomInset; y += opts.objectSize.h) rowsBelow.push(y);
  for (let y = cy - opts.footprint - opts.objectSize.h / 2; y - opts.objectSize.h / 2 >= opts.topInset; y -= opts.objectSize.h) rowsAbove.push(y);
  const rows = [...rowsBelow, ...rowsAbove];
  if (rows.length === 0) rows.push(height - opts.bottomInset - opts.objectSize.h / 2);
  // More files than slots: tighten the rows rather than stack objects.
  if (files.length > perRow * rows.length) {
    perRow = Math.ceil(files.length / rows.length);
    pitch = (width - 16 + gap) / perRow;
  }

  return files.map((_, i) => {
    const rowIndex = Math.min(Math.floor(i / perRow), rows.length - 1);
    const inRow = Math.min(files.length - rowIndex * perRow, perRow);
    const col = i % perRow;
    const span = inRow * pitch - gap;
    return { x: (width - span) / 2 + pitch * col + (pitch - gap) / 2, y: rows[rowIndex] };
  });
}
