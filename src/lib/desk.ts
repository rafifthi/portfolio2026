import type { AboutData, CmsEntry, PortfolioCategory, PortfolioEntryData, WifeData } from "./cms";
import { browserImageUrl, PORTFOLIO_CATEGORIES } from "./cms";
import { caseSlug } from "./portfolio-slug";
import type { TOOL_MARKS } from "./tool-marks";

/**
 * Information architecture for the home desk.
 *
 * Everything sits on one surface, one click away: the work, the CV, notes, the
 * personal things and the arcade. An object either opens a surface (a window of
 * paper, a notebook, a screen) or starts the game.
 */

export type ObjectAction = { type: "surface"; appId: string } | { type: "arcade" };

export interface DeskObjectData {
  id: string;
  /** Caption under the object. */
  label: string;
  /** What opening it does, for assistive tech. */
  description: string;
  /** A rendered object (transparent WebP in /public/objects). */
  image?: string;
  /** For an object without a render: a photograph, shown as an instant print. */
  photo?: string;
  action: ObjectAction;
}

/** Surface ids that legacy `/?view=` links resolve to. */
export const LEGACY_VIEWS: Record<string, string> = {
  work: "work",
  about: "about",
  contact: "contact",
  personal: "readme",
  notes: "notes",
};

export function deskObjects(content: { about: AboutData; wife: WifeData }): DeskObjectData[] {
  const wifeName = content.wife.name || "Wife";
  return [
    { id: "work", label: "Case Studies", description: "Open the case studies", image: "/objects/folder.svg", action: { type: "surface", appId: "work" } },
    { id: "notes", label: "Notes", description: "Open Notes: career, education and loose notes", image: "/objects/notebook.webp", action: { type: "surface", appId: "notes" } },
    { id: "shelf", label: "My Shelf", description: "Open my shelf: music, films and series", image: "/objects/shelf.webp", action: { type: "surface", appId: "shelf" } },
    { id: "cv", label: "Resume", description: "Read the CV", image: "/objects/resume.webp", action: { type: "surface", appId: "cv" } },
    { id: "contact", label: "Contact", description: "Write me a message", image: "/objects/envelope.webp", action: { type: "surface", appId: "contact" } },
    { id: "arcade", label: "Core Run", description: "Play Core Run, a short flight through an asteroid field", image: "/objects/console.webp", action: { type: "arcade" } },
    { id: "photos", label: "Photos", description: "Open Photos", image: "/objects/camera.webp", action: { type: "surface", appId: "photos" } },
    {
      id: "wife",
      label: wifeName,
      description: `Meet ${wifeName}`,
      photo: browserImageUrl(content.wife.desktop?.image || content.wife.photo) || undefined,
      action: { type: "surface", appId: "wife" },
    },
  ];
}

/** The tools in use, listed in Finder. */
export interface DeskTool {
  id: "figma" | keyof typeof TOOL_MARKS;
  name: string;
  note: string;
  /** Tile and mark colours. */
  background: string;
  color: string;
}

export const DESK_TOOLS: DeskTool[] = [
  { id: "figma", name: "Figma", note: "Design and prototyping", background: "#000000", color: "#ffffff" },
  { id: "rive", name: "Rive", note: "Interactive animation", background: "#1d1d1d", color: "#ffffff" },
  { id: "claude", name: "Claude Code", note: "Agentic building", background: "#d97757", color: "#ffffff" },
  { id: "openai", name: "Codex", note: "Agentic building", background: "#ffffff", color: "#000000" },
  { id: "nextjs", name: "Next.js", note: "This site", background: "#000000", color: "#ffffff" },
  { id: "notion", name: "Notion", note: "Specs and docs", background: "#ffffff", color: "#000000" },
];

// ── Case studies ───────────────────────────────────────────────────────────

export interface ShelfCase {
  id: string;
  title: string;
  href: string;
  thumb?: string;
  /** Short facts for the hover caption, e.g. role and year. */
  facts: string[];
}

export interface ShelfGroup {
  id: PortfolioCategory | "other";
  label: string;
  cases: ShelfCase[];
}

function metaValue(entry: CmsEntry<PortfolioEntryData>, ...labels: string[]) {
  const wanted = labels.map((label) => label.toLowerCase());
  return entry.data.meta?.find((item) => wanted.includes(item.label.trim().toLowerCase()))?.value;
}

/** A case as an icon in Apps. This much is sent even while the cases are locked. */
export interface CaseShortcut {
  /** `case-` and the slug, which also picks the icon (see AppIcon). */
  id: string;
  title: string;
  /** The case's page, which asks for the password itself. */
  href: string;
  icon?: string;
}

export function caseShortcuts(entries: CmsEntry<PortfolioEntryData>[]): CaseShortcut[] {
  return entries.map((entry) => ({
    id: `case-${caseSlug(entry, entries)}`,
    title: entry.data.title || entry.title,
    href: `/work/${caseSlug(entry, entries)}`,
    // The CMS decides; AppIcon has artwork or initials for the rest.
    icon: browserImageUrl(entry.data.finderIcon || "") || undefined,
  }));
}

/** Cases clustered by their group (the CMS `category`); ungrouped ones come last. */
export function shelfGroups(entries: CmsEntry<PortfolioEntryData>[]): ShelfGroup[] {
  const toCase = (entry: CmsEntry<PortfolioEntryData>): ShelfCase => ({
    id: entry.id,
    title: entry.data.title || entry.title,
    href: `/work/${caseSlug(entry, entries)}`,
    thumb: browserImageUrl(entry.data.desktop?.image || entry.data.banner || "") || undefined,
    facts: [metaValue(entry, "role"), metaValue(entry, "year", "timeline", "period", "date")].filter((value): value is string => Boolean(value)),
  });

  const groups: ShelfGroup[] = PORTFOLIO_CATEGORIES.map((category) => ({
    id: category.id,
    label: category.label,
    cases: entries.filter((entry) => entry.data.category === category.id).map(toCase),
  }));
  const known = new Set(PORTFOLIO_CATEGORIES.map((category) => category.id));
  const rest = entries.filter((entry) => !entry.data.category || !known.has(entry.data.category)).map(toCase);
  if (rest.length > 0) groups.push({ id: "other", label: groups.some((group) => group.cases.length > 0) ? "More work" : "Selected work", cases: rest });
  return groups.filter((group) => group.cases.length > 0);
}
