"use client";

import { MenuIndex, TermBox } from "@/components/term/Term";

export default function Readme() {
  return (
    <div className="h-full flex flex-col" style={{ background: "var(--bg-app)", color: "var(--text-primary)" }}>
      <div className="flex-1 overflow-auto p-8">
        <div className="max-w-xl mx-auto">
          <h1 className="text-2xl font-bold mb-2">Welcome to rafifthi.com</h1>
          <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
            How this portfolio works.
          </p>

          <div className="space-y-7">
            <TermBox labelAs="h2" label="Getting around">
              <ul className="space-y-1.5 text-sm" style={{ color: "var(--text-secondary)" }}>
                <li className="flex items-start gap-2">
                  <MenuIndex n={1} className="mt-[3px]" />
                  <span>The <strong>orbit</strong> around the core is the menu: Work, About, Personal and Contact.</span>
                </li>
                <li className="flex items-start gap-2">
                  <MenuIndex n={2} className="mt-[3px]" />
                  <span><strong>Click a file</strong> to open it. Windows can be moved by their title bar, maximised and closed.</span>
                </li>
                <li className="flex items-start gap-2">
                  <MenuIndex n={3} className="mt-[3px]" />
                  <span><strong>Start race</strong> flies you through the field to the core. Dodge the rocks and shoot down the aliens, three hits each.</span>
                </li>
              </ul>
            </TermBox>

            <TermBox labelAs="h2" label="Top-right controls">
              <ul className="space-y-1.5 text-sm" style={{ color: "var(--text-secondary)" }}>
                <li className="flex items-start gap-2">
                  <MenuIndex n={1} className="mt-[3px]" />
                  <span><strong>Colour mode</strong> switches between Manga (black and white) and Retro Anime.</span>
                </li>
                <li className="flex items-start gap-2">
                  <MenuIndex n={2} className="mt-[3px]" />
                  <span><strong>Pause</strong> holds all motion.</span>
                </li>
                <li className="flex items-start gap-2">
                  <MenuIndex n={3} className="mt-[3px]" />
                  <span><strong>Full screen</strong> hides the browser around the page.</span>
                </li>
              </ul>
            </TermBox>

            <TermBox labelAs="h2" label="What's where">
              <ul className="space-y-1.5 text-sm" style={{ color: "var(--text-secondary)" }}>
                <li className="flex items-start gap-2">
                  <MenuIndex n={1} className="mt-[3px]" />
                  <span><strong>Work</strong> — case studies.</span>
                </li>
                <li className="flex items-start gap-2">
                  <MenuIndex n={2} className="mt-[3px]" />
                  <span><strong>About</strong> — who I am, my CV, career and education.</span>
                </li>
                <li className="flex items-start gap-2">
                  <MenuIndex n={3} className="mt-[3px]" />
                  <span><strong>Personal</strong> — Kanza, music, photos, my watchlist, and this file.</span>
                </li>
                <li className="flex items-start gap-2">
                  <MenuIndex n={4} className="mt-[3px]" />
                  <span><strong>Contact</strong> — email, LinkedIn and a contact card.</span>
                </li>
              </ul>
            </TermBox>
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
