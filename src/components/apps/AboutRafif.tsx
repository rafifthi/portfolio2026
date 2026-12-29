"use client";

import type { AboutData } from "@/lib/cms";
import { fallbackAboutData } from "@/lib/profile-content";
import { siteLinks } from "@/lib/site";
import Portrait from "./Portrait";

const LINKS = [
  { label: "LinkedIn", href: siteLinks.linkedin },
  { label: "GitHub", href: siteLinks.github },
  { label: "Instagram", href: siteLinks.instagram },
];

/** About: the portrait, the name, and a few paragraphs in one narrow column. */
export default function AboutRafif({ aboutData = fallbackAboutData, onOpenApp }: { aboutData?: AboutData; onOpenApp: (appId: string) => void }) {
  const paragraphs = aboutData.body.split(/\n\s*\n/).filter(Boolean);

  return (
    <article className="about-sheet h-full overflow-auto px-8 pb-8 pt-6">
      <div className="flex flex-col items-center border-b pb-6 text-center" style={{ borderColor: "var(--border-subtle)" }}>
        <Portrait photo={aboutData.photo} name={aboutData.title} size={140} />
        <h1 className="display-serif mt-4 text-[2.5rem]">{aboutData.title}</h1>
        <p className="mt-1 text-[13px]" style={{ color: "var(--text-secondary)" }}>{aboutData.subtitle}</p>
      </div>

      <div className="mt-6 space-y-3 text-[14px] leading-[1.6]">
        {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        {aboutData.tags.length > 0 && <p style={{ color: "var(--text-secondary)" }}>Focus: {aboutData.tags.join(", ")}.</p>}
        <p>
          Want to talk?{" "}
          <button type="button" onClick={() => onOpenApp("contact")} className="font-semibold underline underline-offset-2">Say hi</button>
          , or read{" "}
          <button type="button" onClick={() => onOpenApp("cv")} className="font-semibold underline underline-offset-2">my resume</button>.
        </p>
      </div>

      <ul className="mt-6 flex justify-center gap-5 text-[12px]" style={{ color: "var(--text-secondary)" }}>
        {LINKS.map((link) => (
          <li key={link.label}><a href={link.href} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">{link.label}</a></li>
        ))}
      </ul>
    </article>
  );
}
