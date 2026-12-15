"use client";

import { siteLinks } from "@/lib/site";
import { FieldRow, TermBox } from "@/components/term/Term";

const ROWS = [
  { label: "Email", value: siteLinks.email.replace("mailto:", ""), href: siteLinks.email },
  { label: "LinkedIn", value: "in/rafifthi", href: siteLinks.linkedin },
  { label: "GitHub", value: "rafifthi", href: siteLinks.github },
  { label: "X", value: "@rafifthi", href: siteLinks.twitter },
  { label: "Instagram", value: "@rafifthi", href: siteLinks.instagram },
];

/** The opening line of contact.txt. */
export const CONTACT_LINE = "Open to product and design work. Tell me about the problem you’re solving.";

/** contact.txt — the ways to reach Rafif, one per line. */
export default function Contact() {
  return (
    <div className="h-full overflow-auto px-7 py-8 sm:px-9" style={{ background: "var(--bg-app)", color: "var(--text-primary)" }}>
      <p className="text-[1.25rem] leading-[1.35]" style={{ textWrap: "balance" }}>
        {CONTACT_LINE}
      </p>
      <TermBox label="Channels" className="mt-8">
      <dl>
        {ROWS.map((row) => (
          <FieldRow key={row.label} label={row.label}>
              <a
                href={row.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[13px] underline decoration-1 underline-offset-4 transition-colors hover:decoration-2"
                style={{ textDecorationColor: "var(--paper-faint)" }}
              >
                {row.value}
              </a>
          </FieldRow>
        ))}
      </dl>
      </TermBox>
    </div>
  );
}
