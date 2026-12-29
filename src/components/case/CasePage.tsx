"use client";

import { useEffect, useMemo, useRef, useState, ViewTransition } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { useTheme } from "@/components/ThemeProvider";
import { browserImageUrl, type CmsEntry, PORTFOLIO_CATEGORIES, type PortfolioEntryData } from "@/lib/cms";
import { caseTransitionName } from "@/lib/portfolio-slug";
import { siteConfig } from "@/lib/site";
import { award } from "@/lib/xp";
import { Block, getProjectLink, ProjectLinkButton } from "./CaseContent";

interface CaseLink {
  id: string;
  title: string;
  href: string;
  thumb?: string;
}

interface CasePageProps {
  entry: CmsEntry<PortfolioEntryData>;
  position: { index: number; total: number };
  next: CaseLink | null;
  /** Every case, for the rail that jumps between them. */
  cases: CaseLink[];
}

/** A case's picture, or a soft card with its initial when it has none. */
function CaseThumb({ item, className }: { item: Pick<CaseLink, "title" | "thumb">; className: string }) {
  return item.thumb ? (
    <img src={item.thumb} alt="" draggable={false} className={`${className} object-cover`} />
  ) : (
    <span aria-hidden className={`${className} flex items-center justify-center font-display font-semibold`} style={{ background: "var(--bg-card)", color: "var(--text-secondary)" }}>
      {item.title.charAt(0)}
    </span>
  );
}

/**
 * A case study as a page: the hero the shelf thumbnail grows into, the title
 * and facts, then the story with a section list on the left that follows the
 * reader and a rail of the other cases on the right.
 */
export default function CasePage({ entry, position, next, cases }: CasePageProps) {
  const { mode, setMode } = useTheme();
  const data = entry.data;
  const title = data.title || entry.title;
  const banner = browserImageUrl(data.banner || "");
  const icon = browserImageUrl(data.finderIcon || "");
  const projectLink = getProjectLink(data.projectUrl);
  const category = PORTFOLIO_CATEGORIES.find((item) => item.id === data.category)?.label;
  const facts = [...(category ? [{ label: "Group", value: category }] : []), ...(data.meta || [])];
  const blocks = useMemo(() => data.blocks || [], [data.blocks]);

  // Level-2 headings are the sections; their block index is their anchor.
  const sections = useMemo(
    () => blocks.flatMap((block, index) => (block.type === "heading" && block.level === 2 ? [{ id: `section-${index}`, text: block.text }] : [])),
    [blocks]
  );
  const [active, setActive] = useState<string | null>(sections[0]?.id ?? null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    award("case", entry.id);
  }, [entry.id]);

  // Follow the reader: the section whose heading last crossed the top third.
  useEffect(() => {
    const headings = sections.map((section) => document.getElementById(section.id)).filter((node): node is HTMLElement => node !== null);
    if (headings.length === 0) return;
    const sync = () => {
      const line = window.innerHeight * 0.35;
      let current = headings[0].id;
      for (const heading of headings) if (heading.getBoundingClientRect().top <= line) current = heading.id;
      setActive(current);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, [sections]);

  // Reaching the end of the story counts as reading it.
  useEffect(() => {
    const end = endRef.current;
    if (!end) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((item) => item.isIntersecting)) award("case-end", entry.id);
    });
    observer.observe(end);
    return () => observer.disconnect();
  }, [entry.id]);

  return (
    <div className="min-h-dvh" style={{ background: "var(--bg-base)", color: "var(--text-primary)" }}>
      <header
        className="sticky top-0 z-30 backdrop-blur-md"
        style={{ background: "color-mix(in srgb, var(--bg-base) 82%, transparent)", borderBottom: "1px solid var(--border-subtle)" }}
      >
        <div className="mx-auto grid h-14 max-w-[76rem] grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-8">
          <Link href="/?view=work" className="ink-control inline-flex h-9 items-center gap-1.5 justify-self-start px-2.5 text-[13px] font-medium">
            <Icon name="ArrowLeft" size={15} />
            Case studies
          </Link>
          <Link href="/" className="text-[15px] font-semibold tracking-[-0.01em]">
            {siteConfig.name}
          </Link>
          <button
            type="button"
            onClick={() => setMode(mode === "night" ? "day" : "night")}
            aria-label={mode === "night" ? "Switch to day" : "Switch to night"}
            className="ink-control flex size-9 items-center justify-center justify-self-end"
          >
            <Icon name={mode === "night" ? "Sun" : "Moon"} size={17} />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[76rem] px-4 sm:px-8">
        <ViewTransition name={caseTransitionName(entry.id)} share="case-morph">
          <div className="mt-6 aspect-[16/9] max-h-[34rem] w-full overflow-hidden rounded-3xl sm:mt-8" style={{ background: "var(--bg-card)" }}>
            {banner ? (
              <img src={banner} alt="" className="h-full w-full object-cover" />
            ) : (
              <span aria-hidden className="flex h-full w-full items-center justify-center font-display text-[clamp(2rem,6vw,4rem)] font-semibold" style={{ color: "var(--text-tertiary)" }}>
                {title}
              </span>
            )}
          </div>
        </ViewTransition>

        <div className="mt-8 flex flex-col gap-6 sm:mt-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-center gap-4">
            {icon && <img src={icon} alt="" className="size-14 flex-shrink-0 rounded-2xl object-cover sm:size-16" style={{ boxShadow: "0 6px 16px var(--object-shadow)" }} />}
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--text-tertiary)" }}>
                Case {String(position.index).padStart(2, "0")} of {String(position.total).padStart(2, "0")}
              </p>
              <h1 className="mt-1 font-display text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-[1.02]" style={{ textWrap: "balance" }}>
                {title}
              </h1>
            </div>
          </div>
          {projectLink && (
            <div className="flex-shrink-0">
              <ProjectLinkButton link={projectLink} entryId={entry.id} passcode={data.passcode} gated={Boolean(data.passcodeToAccess)} />
            </div>
          )}
        </div>

        {facts.length > 0 && (
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y py-6 sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]" style={{ borderColor: "var(--border-subtle)" }}>
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-[12px] font-semibold uppercase tracking-[0.1em]" style={{ color: "var(--text-tertiary)" }}>
                  {fact.label}
                </dt>
                <dd className="mt-1.5 text-[15px] leading-snug">{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="grid gap-10 py-12 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-14 lg:py-16 xl:grid-cols-[11rem_minmax(0,1fr)_3rem]">
          {sections.length > 1 ? (
            <nav aria-label="Sections" className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
              <ol className="space-y-0.5 border-l" style={{ borderColor: "var(--border-subtle)" }}>
                {sections.map((section) => {
                  const current = section.id === active;
                  return (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        aria-current={current ? "location" : undefined}
                        className="-ml-px block border-l-2 py-1.5 pl-4 text-[13px] leading-snug transition-colors"
                        style={{
                          borderColor: current ? "var(--signal)" : "transparent",
                          color: current ? "var(--text-primary)" : "var(--text-tertiary)",
                          fontWeight: current ? 600 : 400,
                        }}
                      >
                        {section.text}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </nav>
          ) : (
            <span aria-hidden className="hidden lg:block" />
          )}

          <article className="mx-auto w-full min-w-0 max-w-[42rem] [&>*:first-child]:mt-0">
            {blocks.map((block, index) => (
              <Block
                key={`${block.type}-${index}`}
                block={block}
                id={block.type === "heading" && block.level === 2 ? `section-${index}` : undefined}
                onDemoUse={(demo) => award("demo", demo)}
              />
            ))}
            <div ref={endRef} aria-hidden className="h-px" />
          </article>

          {cases.length > 1 && (
            <nav aria-label="All case studies" className="hidden xl:sticky xl:top-24 xl:block xl:self-start">
              <ul className="flex flex-col items-center gap-2.5">
                {cases.map((item) => {
                  const current = item.id === entry.id;
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        title={item.title}
                        aria-current={current ? "page" : undefined}
                        className="block rounded-[14px] p-0.5 transition-transform duration-200 hover:scale-110"
                        style={{ boxShadow: current ? "0 0 0 2px var(--signal)" : undefined, opacity: current ? 1 : 0.7 }}
                      >
                        <CaseThumb item={item} className="size-10 rounded-xl text-[15px]" />
                        <span className="sr-only">{item.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
        </div>

        {next && (
          <nav aria-label="Next case study" className="border-t pb-16 pt-10 sm:pb-24" style={{ borderColor: "var(--border-subtle)" }}>
            <Link href={next.href} aria-label={`Next project: ${next.title}`} data-cursor-label="Next case" className="group grid items-center gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
              <span>
                <span className="text-[12px] font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--text-tertiary)" }}>
                  Next project
                </span>
                <span className="mt-2 flex items-center gap-3 font-display text-[clamp(1.75rem,4vw,3rem)] font-semibold leading-[1.05]">
                  {next.title}
                  <Icon name="ArrowRight" size={26} className="flex-shrink-0 transition-transform duration-300 group-hover:translate-x-2" />
                </span>
              </span>
              <ViewTransition name={caseTransitionName(next.id)} share="case-morph">
                <span className="block aspect-[16/9] overflow-hidden rounded-2xl transition-transform duration-300 group-hover:-translate-y-1" style={{ boxShadow: "0 10px 24px var(--object-shadow)" }}>
                  <CaseThumb item={next} className="h-full w-full text-[2rem]" />
                </span>
              </ViewTransition>
            </Link>
          </nav>
        )}
      </main>
    </div>
  );
}
