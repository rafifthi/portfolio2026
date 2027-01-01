"use client";

import { useMemo, ViewTransition } from "react";
import Link from "next/link";
import { browserImageUrl, type CmsEntry, PORTFOLIO_CATEGORIES, type PortfolioEntryData } from "@/lib/cms";
import { caseTransitionName } from "@/lib/portfolio-slug";
import CaseHeader from "./CaseHeader";
import CaseNext, { CaseThumb, type CaseLink } from "./CaseNext";
import SectionNav from "./SectionNav";
import { Block, getProjectLink, ProjectLinkButton } from "./CaseContent";

interface CasePageProps {
  entry: CmsEntry<PortfolioEntryData>;
  position: { index: number; total: number };
  next: CaseLink | null;
  /** Every case, for the rail that jumps between them. */
  cases: CaseLink[];
}

/**
 * A case study as a page: the hero the shelf thumbnail grows into, the title
 * and facts, then the story with a rail of the other cases on the right.
 * SectionNav follows the reader in the left margin.
 */
export default function CasePage({ entry, position, next, cases }: CasePageProps) {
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
    () => blocks.flatMap((block, index) => (block.type === "heading" && block.level === 2 ? [{ id: `section-${index}`, name: block.text }] : [])),
    [blocks]
  );

  return (
    <div className="min-h-dvh" style={{ background: "var(--bg-base)", color: "var(--text-primary)" }}>
      <CaseHeader title={title} />

      <main className="mx-auto max-w-[76rem] px-4 sm:px-8 min-[1200px]:max-w-[min(76rem,calc(100vw-14rem))]">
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
              <h1 className="display-serif text-[clamp(2.75rem,6vw,4.5rem)]" style={{ textWrap: "balance" }}>
                {title}
              </h1>
              <p className="mt-2 text-[13px]" style={{ color: "var(--text-tertiary)" }}>
                Case {position.index} of {position.total}
              </p>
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
                <dt className="text-[13px]" style={{ color: "var(--text-tertiary)" }}>
                  {fact.label}
                </dt>
                <dd className="mt-1.5 text-[15px] leading-snug">{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="grid gap-10 py-12 lg:py-16 xl:grid-cols-[3rem_minmax(0,1fr)_3rem]">
          <article className="mx-auto w-full min-w-0 max-w-[42rem] [&>*:first-child]:mt-0 xl:col-start-2">
            {blocks.map((block, index) => (
              <Block
                key={`${block.type}-${index}`}
                block={block}
                id={block.type === "heading" && block.level === 2 ? `section-${index}` : undefined}
              />
            ))}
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

        {next && <CaseNext next={next} />}
      </main>
      <SectionNav title={title} sections={sections} />
    </div>
  );
}
