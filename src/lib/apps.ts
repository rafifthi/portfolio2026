import type { WifeData } from "./cms";
import { browserImageUrl } from "./cms";
import { CASE_STUDIES, caseHref, caseIcon } from "./cases";
import type { ObjectAction } from "./desk";
import { siteConfig, siteLinks } from "./site";

/** What opens from the Dock, Apps, Finder and Spotlight. */
export type AppAction = ObjectAction | { type: "link"; href: string } | { type: "page"; href: string };

export interface AppData {
  /** Also picks the icon (see AppIcon). */
  id: string;
  name: string;
  /** Other words people search for. */
  keywords?: string;
  /** A photograph used as the icon. */
  photo?: string;
  /** Asks for a password first. */
  locked?: boolean;
  action: AppAction;
}

const surface = (id: string, name: string, keywords = "", photo?: string): AppData => ({ id, name, keywords, photo, action: { type: "surface", appId: id } });

/** Everything there is to open, socials and case studies included, in alphabetical order. */
export function appList({ wife, casesLocked }: { wife: WifeData; casesLocked: boolean }): AppData[] {
  const apps: AppData[] = [
    surface("about", `About ${siteConfig.shortName}`, "bio profile who"),
    surface("work", "Case Studies", "work projects portfolio"),
    { id: "arcade", name: "Core Run", keywords: "game play arcade", action: { type: "arcade" } },
    surface("finder", "Finder", "files browse tools"),
    { id: "github", name: "GitHub", keywords: "social code", action: { type: "link", href: siteLinks.github } },
    surface("readme", "Help", "how this site works guide"),
    { id: "instagram", name: "Instagram", keywords: "social photos", action: { type: "link", href: siteLinks.instagram } },
    { id: "linkedin", name: "LinkedIn", keywords: "social career hire", action: { type: "link", href: siteLinks.linkedin } },
    surface("contact", "Mail", "contact email say hi write"),
    surface("messages", "Messages", "chat ask questions"),
    surface("music", "Music", "albums songs listen"),
    surface("shelf", "My Shelf", "albums films series"),
    surface("notes", "Notes", "career education notebook"),
    surface("photos", "Photos", "gallery pictures"),
    surface("cv", "Resume", "cv experience"),
    surface("trash", "Trash", "bin old deleted"),
    surface("netflix", "Watchlist", "films movies series netflix"),
    surface("wife", wife.desktop?.label || "wife", `${wife.name} wife family`, browserImageUrl(wife.desktop?.image || wife.photo) || undefined),
    { id: "x", name: "X", keywords: "social twitter", action: { type: "link", href: siteLinks.twitter } },
    ...CASE_STUDIES.map((study): AppData => ({ id: caseIcon(study), name: study.title, keywords: "case study work project", locked: casesLocked, action: { type: "page", href: caseHref(study) } })),
  ];
  return apps.sort((a, b) => a.name.localeCompare(b.name));
}

/** The Dock, left to right. The last one sits behind a divider. */
export const DOCK_APPS = ["finder", "contact", "messages", "notes", "photos", "apps", "trash"] as const;

/** Jokes, all of them. None of these files exist. */
export const TRASH: { name: string; why: string; size: string; icon: string }[] = [
  { name: "final_FINAL_v7_use_this_one.fig", why: "It was not the final one", size: "48 MB", icon: "FileImage" },
  { name: "make the logo bigger.mov", why: "The logo is now the whole page", size: "1.2 GB", icon: "FileVideo" },
  { name: "node_modules", why: "Heavier than the sun", size: "∞", icon: "Folder" },
  { name: "Untitled folder 14", why: "Full of untitled folders", size: "0 KB", icon: "Folder" },
  { name: "one sock.obj", why: "The other one never came back", size: "1 sock", icon: "Box" },
  { name: "asdfghjkl.txt", why: "Keyboard test. It passed", size: "9 bytes", icon: "FileText" },
  { name: "lunch options.key", why: "42 slides, then ordered the usual", size: "310 MB", icon: "Presentation" },
  { name: "screenshot of a screenshot.png", why: "Of a screenshot", size: "3 pixels", icon: "FileImage" },
  { name: "reply to “quick call?”.docx", why: "Draft 9. It could have been an email", size: "12 KB", icon: "FileText" },
  { name: "gym plan.xls", why: "Opened once, to rename it", size: "2 KB", icon: "FileSpreadsheet" },
  { name: "lorem ipsum, translated.pdf", why: "Still makes no sense", size: "88 KB", icon: "FileText" },
];
