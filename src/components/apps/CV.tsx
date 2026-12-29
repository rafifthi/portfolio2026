import { RESUME, RESUME_PDF } from "@/lib/resume";
import { siteLinks } from "@/lib/site";

const LINKS = [
  { label: "rafifthi.com", href: "https://rafifthi.com" },
  { label: siteLinks.email.replace("mailto:", ""), href: siteLinks.email },
  { label: siteLinks.linkedin.replace("https://", ""), href: siteLinks.linkedin },
];

/** One part of the resume: its name at the left, what it holds at the right. */
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="resume-section">
      <h2 className="resume-heading">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** The resume as one typeset sheet of paper, with the full PDF under it. */
export default function CV() {
  return (
    <div className="resume-desk">
      <article className="resume-paper">
        <header className="resume-section">
          <h1 className="resume-heading">{RESUME.name}</h1>
          <ul className="resume-small">
            {LINKS.map((link) => (
              <li key={link.href}><a href={link.href} target={link.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="underline-offset-2 hover:underline">{link.label}</a></li>
            ))}
          </ul>
        </header>

        <Section title="Experience">
          <ol className="grid gap-6">
            {RESUME.experience.map((job) => (
              <li key={job.period}>
                <h3 className="resume-heading">{job.company} <span>{job.role}</span></h3>
                {job.summary && <p className="resume-small mt-1">{job.summary}</p>}
                <p className="resume-small resume-soft mt-1">{[job.period, job.place].filter(Boolean).join(" | ")}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section title="Skills">
          <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {RESUME.skills.map((group) => (
              <div key={group.label}>
                <h3 className="resume-heading resume-soft">{group.label}</h3>
                <ul className="resume-small mt-1.5 grid gap-1">{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Education">
          <h3 className="resume-heading">{RESUME.education.school}</h3>
          <p className="resume-small mt-1">{RESUME.education.degree}</p>
          <p className="resume-small resume-soft mt-1">{RESUME.education.period} | {RESUME.education.place}</p>
        </Section>
      </article>
      <a href={RESUME_PDF} target="_blank" rel="noopener noreferrer" className="resume-pdf">Open PDF <span aria-hidden>↗</span></a>
    </div>
  );
}
