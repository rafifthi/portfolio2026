import type { AboutData } from "./cms";
import { DESK_TOOLS } from "./desk";
import { siteConfig, siteLinks } from "./site";
import type { Note } from "./types";

export interface Answer {
  id: string;
  question: string;
  reply: string;
  /** A window that has more. */
  opens?: { appId: string; label: string };
}

/** Questions Messages can answer, only from what the site already says. */
export function buildAnswers(about: AboutData, notes: Note[]): Answer[] {
  const paragraphs = about.body.split(/\n\s*\n/).filter(Boolean);
  const available = paragraphs.find((paragraph) => /\bopen (to|for)\b/i.test(paragraph));
  // The current job, wherever it sorts: new CMS notes land at the end.
  const career = notes.filter((note) => note.folder === "Career");
  const job = career.find((note) => /^Period:.*\bPresent\b/im.test(note.content)) ?? career[0];
  const company = job?.content.match(/^Company:\s*(.+)$/m)?.[1];
  const period = job?.content.match(/^Period:\s*(.+)$/m)?.[1] ?? job?.date;

  return [
    { id: "who", question: "Who are you?", reply: paragraphs[0] ?? siteConfig.description, opens: { appId: "about", label: `About ${siteConfig.shortName}` } },
    ...(job
      ? [{ id: "job", question: "Where do you work?", reply: `${job.title}${company ? ` at ${company}` : ""}${period ? `, ${period}` : ""}.`, opens: { appId: "cv", label: "Open my resume" } }]
      : []),
    { id: "work", question: "Can I see your work?", reply: "Yes. The case studies are grouped by kind, and some have a prototype you can try.", opens: { appId: "work", label: "Open the case studies" } },
    { id: "available", question: "Are you open to work?", reply: available ?? siteConfig.description, opens: { appId: "contact", label: "Send me an email" } },
    { id: "tools", question: "What do you design and build with?", reply: `${DESK_TOOLS.map((tool) => tool.name).join(", ")}.` },
    { id: "reach", question: "How do I reach you?", reply: `Email is best: ${siteLinks.email.replace("mailto:", "")}`, opens: { appId: "contact", label: "Send me an email" } },
  ];
}
