import { type ReactNode, ViewTransition } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { caseTransitionName } from "@/lib/portfolio-slug";

export interface CaseLink {
  id: string;
  title: string;
  href: string;
  thumb?: string;
  /** Its opening picture, made small. */
  cover?: ReactNode;
}

/** A case's picture, or a soft card with its initial when it has none. */
export function CaseThumb({ item, className }: { item: Pick<CaseLink, "title" | "thumb">; className: string }) {
  return item.thumb ? (
    <img src={item.thumb} alt="" draggable={false} className={`${className} object-cover`} />
  ) : (
    <span aria-hidden className={`${className} flex items-center justify-center font-display font-semibold`} style={{ background: "var(--bg-card)", color: "var(--text-secondary)" }}>
      {item.title.charAt(0)}
    </span>
  );
}

/** The way on to the next case study, whose picture grows into its hero. */
export default function CaseNext({ next }: { next: CaseLink }) {
  return (
    <nav aria-label="Next case study" className="border-t pb-16 pt-10 sm:pb-24" style={{ borderColor: "var(--border-subtle)" }}>
      <Link href={next.href} aria-label={`Next project: ${next.title}`} className="group grid items-center gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
        <span>
          <span className="display-serif flex items-center gap-3 text-[clamp(2.25rem,4.5vw,3.5rem)]">
            {next.title}
            <Icon name="ArrowRight" size={26} className="flex-shrink-0 transition-transform duration-300 group-hover:translate-x-2" />
          </span>
          <span className="mt-2 block text-[13px]" style={{ color: "var(--text-tertiary)" }}>
            Next project
          </span>
        </span>
        <ViewTransition name={caseTransitionName(next.id)} share="case-morph">
          <span className="block aspect-[16/9] overflow-hidden rounded-2xl transition-transform duration-300 group-hover:-translate-y-1" style={{ boxShadow: "0 10px 24px var(--object-shadow)" }}>
            {next.cover ?? <CaseThumb item={next} className="h-full w-full text-[2rem]" />}
          </span>
        </ViewTransition>
      </Link>
    </nav>
  );
}
