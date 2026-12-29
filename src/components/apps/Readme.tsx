"use client";

import { TermBox } from "@/components/term/Term";

const SECTIONS: { label: string; items: [string, string][] }[] = [
  {
    label: "Getting around",
    items: [
      ["Everything is on the desktop.", "Click an icon to open it. Nothing is more than one click away."],
      ["Closing a window.", "Use the red button, press Escape, or click outside it. The green button fills the screen."],
      ["Core Run.", "The handheld console starts a short flight to the galaxy's core. Dodge the rocks and shoot down the aliens, three hits each."],
    ],
  },
  {
    label: "Controls",
    items: [
      ["Day and night.", "The moon in the menu bar switches the sky and the windows between light and dark."],
      ["Settings.", "The sliders at the right of the menu bar: night mode, brightness, volume, music and two devices that connect to nothing."],
      ["Search.", "The magnifier in the menu bar, or Command K, finds apps, notes, films and answers."],
      ["Question mark.", "Bottom right. Points out the main things, one tip at a time."],
    ],
  },
  {
    label: "What's where",
    items: [
      ["Case Studies.", "The work, grouped by kind."],
      ["Resume and Notes.", "Career, education and loose notes."],
      ["My Shelf and Photos.", "Music, films, series and pictures."],
      ["Mail and Messages.", "Mail is an email to me, already started. Messages answers a few questions by itself."],
      ["Apps and Finder.", "Apps holds everything, my social links included. Finder also lists the tools I use."],
      ["Weather.", "Jakarta, now and over the next six hours. Data by Open-Meteo.com."],
    ],
  },
];

export default function Readme() {
  return (
    <div className="h-full flex flex-col" style={{ background: "var(--bg-app)", color: "var(--text-primary)" }}>
      <div className="flex-1 overflow-auto p-8">
        <div className="max-w-xl mx-auto">
          <h1 className="display-serif mb-2 text-[2.25rem]">Welcome to rafifthi.com</h1>
          <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
            How this portfolio works.
          </p>

          <div className="space-y-7">
            {SECTIONS.map((section) => (
              <TermBox key={section.label} labelAs="h2" label={section.label}>
                <ul className="space-y-1.5 text-sm" style={{ color: "var(--text-secondary)" }}>
                  {section.items.map(([lead, rest]) => (
                    <li key={lead}>
                      <strong className="font-semibold" style={{ color: "var(--text-primary)" }}>{lead}</strong> {rest}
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
