import { CASE_STUDIES, caseIcon } from "@/lib/cases";

/**
 * Icons in public/app-icons, a light and a dark one each, from macosicons.com
 * (the uploads used are listed in DESIGN.md).
 */
const ICONS = new Set(["about", "apps", "arcade", ...CASE_STUDIES.map(caseIcon), "contact", "finder", "github", "instagram", "linkedin", "messages", "music", "netflix", "notes", "photos", "readme", "trash", "x"]);

/** Things that already have a picture on the desktop. */
const OBJECTS: Record<string, string> = {
  work: "/objects/folder.svg",
  shelf: "/objects/shelf.webp",
  cv: "/objects/resume.webp",
};

/** An app's icon, filling its box. It follows day and night (globals.css). */
export default function AppIcon({ id, photo }: { id: string; photo?: string }) {
  if (photo) return <span className="app-tile"><img src={photo} alt="" draggable={false} className="h-full w-full object-cover" /></span>;
  if (OBJECTS[id]) return <span className="app-tile" data-object><img src={OBJECTS[id]} alt="" draggable={false} className="h-[86%] w-[86%] object-contain" /></span>;
  const name = ICONS.has(id) ? id : id === "wife" ? "about" : "readme";
  return (
    <span className="relative block h-full w-full">
      <img src={`/app-icons/${name}-light.webp`} alt="" draggable={false} className="app-icon app-icon-light" />
      <img src={`/app-icons/${name}-dark.webp`} alt="" draggable={false} className="app-icon app-icon-dark" />
    </span>
  );
}
