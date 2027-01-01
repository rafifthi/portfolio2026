import { browserImageUrl, type AboutData, type WifeData } from "./cms";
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
  /** Tile and mark colours. Without a tile the logo stands on its own, filling the same box. */
  background?: string;
  color: string;
}

export const DESK_TOOLS: DeskTool[] = [
  { id: "figma", name: "Figma", note: "Design and prototyping", background: "#000000", color: "#ffffff" },
  { id: "rive", name: "Rive", note: "Interactive animation", background: "#1d1d1d", color: "#ffffff" },
  { id: "claude", name: "Claude Code", note: "Agentic building", background: "#d97757", color: "#ffffff" },
  { id: "hermes", name: "Hermes Agent", note: "Agentic building", color: "var(--text-primary)" },
  { id: "jira", name: "Jira", note: "Planning and tickets", color: "#1868db" },
];
