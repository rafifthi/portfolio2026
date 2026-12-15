"use client";

import type { AboutData } from "@/lib/cms";
import { fallbackAboutData } from "@/lib/profile-content";
import { MenuIndex, TermBox } from "@/components/term/Term";

/** about.txt — a plain reading sheet, not a profile card. */
export default function AboutRafif({ aboutData = fallbackAboutData }: { aboutData?: AboutData }) {
  const paragraphs = aboutData.body.split(/\n\s*\n/).filter(Boolean);

  return (
    <article className="h-full overflow-auto px-7 py-8 sm:px-10" style={{ background: "var(--bg-app)", color: "var(--text-primary)" }}>
      <div className="mx-auto max-w-[34rem]">
        {aboutData.photo && (
          <img
            src={aboutData.photo}
            alt={aboutData.title}
            className="dither mb-7 aspect-[3/2] w-full border-[3px] object-cover"
            style={{ borderColor: "var(--paper)" }}
            draggable={false}
          />
        )}
        <h1 className="font-display text-[1.75rem] font-bold uppercase leading-[0.95]" style={{ textWrap: "balance" }}>
          {aboutData.title}
        </h1>
        <p className="mt-2 font-mono text-[11px] font-medium uppercase tracking-[0.04em]" style={{ color: "var(--text-secondary)" }}>{aboutData.subtitle}</p>

        <div className="mt-6 space-y-3.5 text-[15px] leading-[1.55]" style={{ color: "var(--text-primary)" }}>
          {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>

        {aboutData.tags.length > 0 && (
          <TermBox label="Focus" className="mt-8">
            <ul className="font-mono text-[11px] font-medium uppercase leading-7 tracking-[0.04em]">
              {aboutData.tags.map((tag, i) => (
                <li key={tag} className="flex items-baseline gap-3">
                  <MenuIndex n={i + 1} />
                  {tag}
                </li>
              ))}
            </ul>
          </TermBox>
        )}
      </div>
    </article>
  );
}
