"use client";

import { ViewTransition } from "react";
import Link from "next/link";
import type { ShelfGroup } from "@/lib/desk";
import { caseTransitionName } from "@/lib/portfolio-slug";
import { ImagePlaceholder } from "@/components/term/Term";

/**
 * The case studies folder, opened: cases laid out in their groups, each a
 * thumbnail that lifts toward you and shows its role and date on hover.
 */
export default function WorkShelf({ groups, onOpenCase }: { groups: ShelfGroup[]; onOpenCase?: (id: string) => void }) {
  const total = groups.reduce((sum, group) => sum + group.cases.length, 0);
  const compact = groups.length > 1 && groups.every((group) => group.cases.length <= 2);

  return (
    <div className="h-full overflow-y-auto px-6 pb-10 pt-8 sm:px-10" style={{ background: "var(--bg-app)", color: "var(--text-primary)" }}>
      <header className="flex items-baseline justify-between gap-4">
        <h2 className="font-display text-[2rem] font-semibold leading-none">Case studies</h2>
        <p className="text-[13px]" style={{ color: "var(--text-tertiary)" }}>
          {total} {total === 1 ? "project" : "projects"}
        </p>
      </header>

      {/* A small portfolio sets its groups side by side; a larger one stacks them, three cases to a row. */}
      <div className={compact ? "grid gap-x-8 lg:grid-cols-[repeat(auto-fit,minmax(14rem,1fr))]" : undefined}>
      {groups.map((group) => (
        <section key={group.id} className="mt-8" aria-labelledby={`shelf-${group.id}`}>
          <h3
            id={`shelf-${group.id}`}
            className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.12em]"
            style={{ color: "var(--text-tertiary)" }}
          >
            {group.label}
            <span aria-hidden className="h-px flex-1" style={{ background: "var(--border-subtle)" }} />
            <span>{String(group.cases.length).padStart(2, "0")}</span>
          </h3>
          <ul className={`mt-4 grid grid-cols-1 gap-5 ${compact ? "sm:grid-cols-2 lg:grid-cols-1" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
            {group.cases.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={() => onOpenCase?.(item.id)}
                  data-cursor-label="View case"
                  className="case-trigger group block rounded-xl outline-offset-4"
                  aria-label={`Open the ${item.title} case study`}
                >
                  <ViewTransition name={caseTransitionName(item.id)} share="case-morph">
                    <span
                      className="relative block aspect-[4/3] overflow-hidden rounded-xl transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:rotate-[-1.2deg] group-focus-visible:-translate-y-1.5"
                      style={{ background: "var(--bg-card)", boxShadow: "0 1px 0 rgb(255 255 255 / 0.5) inset, 0 10px 24px rgb(40 30 15 / 0.16)" }}
                    >
                      {item.thumb ? (
                        <img
                          src={item.thumb}
                          alt=""
                          draggable={false}
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                        />
                      ) : (
                        <ImagePlaceholder label={item.title} className="h-full w-full" />
                      )}
                      <span
                        className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between gap-3 px-3 py-2 text-[12px] font-medium transition-transform duration-300 ease-out group-hover:translate-y-0 group-focus-visible:translate-y-0"
                        style={{ background: "var(--paper)", color: "var(--ink-panel)" }}
                      >
                        <span className="truncate">{item.facts.join("  ·  ") || "Case study"}</span>
                        <span aria-hidden className="flex-shrink-0 whitespace-nowrap">View →</span>
                      </span>
                    </span>
                  </ViewTransition>
                  <span className="mt-3 block text-[15px] font-semibold leading-tight">{item.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      </div>

      {total === 0 && (
        <p className="mt-10 text-[15px]" style={{ color: "var(--text-secondary)" }}>
          No case studies are published yet.
        </p>
      )}
    </div>
  );
}
