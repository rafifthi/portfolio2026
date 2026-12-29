"use client";

import { MenuIndex, TermBox } from "@/components/term/Term";

const SECTIONS: { label: string; items: [string, string][] }[] = [
  {
    label: "Getting around",
    items: [
      ["Everything is on the desk.", "Click an object to open it. Nothing is more than one click away."],
      ["Putting things away.", "Use the close button on the corner, press Escape, or click the desk behind."],
      ["Core Run.", "The handheld console starts a short flight to the galaxy's core. Dodge the rocks and shoot down the aliens, three hits each."],
    ],
  },
  {
    label: "Top-right controls",
    items: [
      ["Day and night.", "Switches the desk between daylight and lamp light."],
      ["Pause.", "Holds all motion."],
    ],
  },
  {
    label: "What's where",
    items: [
      ["Case Studies.", "The work, grouped by kind."],
      ["CV and Notes.", "Career, education and loose notes."],
      ["My Shelf and Photos.", "Music, films, series and pictures."],
      ["Contact.", "Email, LinkedIn and the rest."],
    ],
  },
];

export default function Readme() {
  return (
    <div className="h-full flex flex-col" style={{ background: "var(--bg-app)", color: "var(--text-primary)" }}>
      <div className="flex-1 overflow-auto p-8">
        <div className="max-w-xl mx-auto">
          <h1 className="font-display text-[1.75rem] font-semibold leading-tight mb-2">Welcome to rafifthi.com</h1>
          <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
            How this portfolio works.
          </p>

          <div className="space-y-7">
            {SECTIONS.map((section) => (
              <TermBox key={section.label} labelAs="h2" label={section.label}>
                <ul className="space-y-1.5 text-sm" style={{ color: "var(--text-secondary)" }}>
                  {section.items.map(([lead, rest], index) => (
                    <li key={lead} className="flex items-start gap-2">
                      <MenuIndex n={index + 1} className="mt-[3px]" />
                      <span>
                        <strong style={{ color: "var(--text-primary)" }}>{lead}</strong> {rest}
                      </span>
                    </li>
                  ))}
                </ul>
              </TermBox>
            ))}
          </div>

          <div className="mt-8 pt-4 text-xs text-center" style={{ color: "var(--text-tertiary)" }}>
            Built with Next.js, Tailwind CSS, three.js and Framer Motion.
            <br />
            Designed & developed by rafifthi.
          </div>
        </div>
      </div>
    </div>
  );
}
