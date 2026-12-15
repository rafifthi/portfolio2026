"use client";

import Link from "next/link";
import { Icon } from "@/components/Icon";
import { TitleStack } from "@/components/TitleCard";
import { browserImageUrl, type CmsEntry, PORTFOLIO_CATEGORIES, type PortfolioEntryData } from "@/lib/cms";
import { siteConfig } from "@/lib/site";
import { Block, getProjectLink, ProjectLinkButton } from "./CaseContent";

interface CasePageProps {
  entry: CmsEntry<PortfolioEntryData>;
  position: { index: number; total: number };
  next: { title: string; href: string } | null;
}

/**
 * A case study as a page you read, opened like an episode: a title-card header,
 * a thick rule, the banner in a panel, a sticky column of facts beside the
 * story, and the next project at the end.
 */
export default function CasePage({ entry, position, next }: CasePageProps) {
  const data = entry.data;
  const title = data.title || entry.title;
  const banner = browserImageUrl(data.banner || "");
  const projectLink = getProjectLink(data.projectUrl);
  const category = PORTFOLIO_CATEGORIES.find((item) => item.id === data.category)?.label;
  const facts = [
    ...(category ? [{ label: "Discipline", value: category }] : []),
    ...(data.meta || []),
    { label: "Case", value: `${position.index} of ${position.total}` },
  ];

  return (
    <div className="min-h-full" style={{ background: "var(--bg-base)", color: "var(--text-primary)" }}>
      <header className="mx-auto grid h-14 max-w-[80rem] grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-8">
        <Link
          href="/?view=work"
          className="ink-control inline-flex h-8 items-center gap-1.5 justify-self-start px-2 font-mono text-[11px] font-medium uppercase tracking-[0.04em]"
        >
          <Icon name="ArrowLeft" size={14} />
          Work
        </Link>
        <Link href="/" className="font-display text-[20px] font-bold uppercase leading-none tracking-[-0.01em]">
          {siteConfig.name}
        </Link>
        <span aria-hidden />
      </header>

      <main className="mx-auto max-w-[80rem] px-4 sm:px-8">
        {/* The header is a title card: the stacked title, then a thick paper rule. */}
        <div className="pb-10 pt-12 sm:pt-20">
          <TitleStack
            as="h1"
            size="header"
            title={title}
            data={[`Case ${String(position.index).padStart(2, "0")} / ${String(position.total).padStart(2, "0")}`, ...(category ? [category] : [])]}
          />
        </div>
        <hr className="h-[6px] border-0" style={{ background: "var(--paper)" }} />

        {banner && (
          <div className="mt-10 border-[3px] p-0" style={{ borderColor: "var(--paper)" }}>
            <img
              src={banner}
              alt=""
              className="print-ink block aspect-[16/9] w-full object-cover"
              style={{ background: "var(--bg-app)" }}
            />
          </div>
        )}

        <div className="grid gap-12 py-14 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-20 lg:py-20">
          <aside className="lg:sticky lg:top-8 lg:self-start">
            <dl className="grid grid-cols-2 gap-x-6 border-t lg:grid-cols-1" style={{ borderColor: "var(--border-subtle)" }}>
              {facts.map((fact) => (
                <div key={fact.label} className="border-b py-3" style={{ borderColor: "var(--border-subtle)" }}>
                  <dt className="font-mono text-[11px] font-medium uppercase tracking-[0.04em]" style={{ color: "var(--text-tertiary)" }}>
                    {fact.label}
                  </dt>
                  <dd className="mt-1 text-[15px] leading-snug">{fact.value}</dd>
                </div>
              ))}
            </dl>
            {projectLink && (
              <div className="mt-6">
                <ProjectLinkButton
                  link={projectLink}
                  entryId={entry.id}
                  passcode={data.passcode}
                  gated={Boolean(data.passcodeToAccess)}
                />
              </div>
            )}
          </aside>

          <article className="max-w-[34rem] [&>*:first-child]:mt-0">
            {(data.blocks || []).map((block, index) => (
              <Block key={`${block.type}-${index}`} block={block} />
            ))}
          </article>
        </div>

        {next && (
          <nav aria-label="Next case study" className="border-t-[6px] py-14 sm:py-20" style={{ borderColor: "var(--paper)" }}>
            <Link href={next.href} aria-label={`Next project: ${next.title}`} className="group block">
              <span className="flex items-end justify-between gap-6">
                <span className="font-display text-[clamp(1.5rem,3.6vw,2.75rem)] font-bold uppercase leading-[0.9] transition-transform duration-150 ease-[steps(2,end)] group-hover:translate-x-2">
                  {next.title}
                </span>
                <span className="mb-0.5 flex flex-shrink-0 items-center gap-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.04em]" style={{ color: "var(--text-secondary)" }}>
                  Next
                  <Icon name="ArrowRight" size={18} style={{ color: "var(--text-primary)" }} />
                </span>
              </span>
            </Link>
          </nav>
        )}
      </main>

      <footer
        className="mx-auto flex h-14 max-w-[80rem] items-center justify-between border-t px-4 font-mono text-[11px] font-medium uppercase tracking-[0.04em] sm:px-8"
        style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}
      >
        <span>{siteConfig.name}</span>
        <span style={{ color: "var(--text-primary)" }}>UX Designer</span>
      </footer>
    </div>
  );
}
