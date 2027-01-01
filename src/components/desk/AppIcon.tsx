/**
 * Icons in public/app-icons, a light and a dark one each, from macosicons.com
 * (the uploads used are listed in DESIGN.md).
 */
const ICONS = new Set(["about", "apps", "arcade", "contact", "finder", "github", "instagram", "linkedin", "messages", "music", "netflix", "notes", "photos", "readme", "trash", "x"]);

/** Case studies with artwork of their own, found by a word in the case's address. */
const CASE_ART = ["lumona", "invitation", "siti", "meat"];

/** Things that already have a picture on the desktop. */
const OBJECTS: Record<string, string> = {
  work: "/objects/folder.svg",
  shelf: "/objects/shelf.webp",
  cv: "/objects/resume.webp",
};

export const caseArt = (slug: string) => CASE_ART.find((word) => slug.includes(word));

/** A case without artwork: its initials on a colour that its name always gives. */
function CaseLetters({ slug }: { slug: string }) {
  const initials = slug.split("-").filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join("");
  const hue = [...slug].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 360, 7);
  return (
    <span className="app-tile" style={{ background: `linear-gradient(180deg, oklch(0.6 0.14 ${hue}), oklch(0.44 0.14 ${hue}))`, containerType: "inline-size" }}>
      <span className="font-semibold text-white" style={{ fontSize: "42cqw", letterSpacing: "-0.04em" }}>{initials}</span>
    </span>
  );
}

/** An app's icon, filling its box. It follows day and night (globals.css). A case study's id is `case-` and its slug. */
export default function AppIcon({ id, photo }: { id: string; photo?: string }) {
  if (photo) return <span className="app-tile"><img src={photo} alt="" draggable={false} className="h-full w-full object-cover" /></span>;
  if (OBJECTS[id]) return <span className="app-tile" data-object><img src={OBJECTS[id]} alt="" draggable={false} className="h-[86%] w-[86%] object-contain" /></span>;
  const slug = id.startsWith("case-") ? id.slice(5) : null;
  const art = slug === null ? undefined : caseArt(slug);
  if (slug !== null && !art) return <CaseLetters slug={slug} />;
  const name = art ? `case-${art}` : ICONS.has(id) ? id : id === "wife" ? "about" : "readme";
  return (
    <span className="relative block h-full w-full">
      <img src={`/app-icons/${name}-light.webp`} alt="" draggable={false} className="app-icon app-icon-light" />
      <img src={`/app-icons/${name}-dark.webp`} alt="" draggable={false} className="app-icon app-icon-dark" />
    </span>
  );
}
