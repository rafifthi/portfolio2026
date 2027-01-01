"use client";

import { type MouseEvent, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";

export interface CaseSection {
  id: string;
  name: string;
}

/**
 * Where the reader is in a case. With room beside the page it's a rail in the
 * left margin: one bar per section, as long as the section is, filling as it's
 * read, with the names shown on hover. Without that room it's a pill at the foot with a step back and on.
 * Pages using it keep the margin free: max width 100vw less 14rem from 1200px.
 */
export default function SectionNav({ title, sections }: { title: string; sections: CaseSection[] }) {
  const [active, setActive] = useState(-1);
  const [lengths, setLengths] = useState<number[]>([]);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const nodes = sections.map((section) => document.getElementById(section.id));
    // A section runs to the next one; the last runs to the end of the story.
    const edges = () => {
      const tops = nodes.map((node) => node?.getBoundingClientRect().top ?? 0);
      const end = nodes.at(-1)?.closest("section, article")?.getBoundingClientRect().bottom ?? 0;
      return [...tops, end];
    };
    const sync = () => {
      const points = edges();
      const atFoot = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const line = atFoot ? Infinity : window.innerHeight * 0.4;
      let current = -1;
      sections.forEach((_, index) => {
        const [from, to] = [points[index], points[index + 1]];
        if (from <= line) current = index;
        const read = Math.min(Math.max((line - from) / Math.max(to - from, 1), 0), 1);
        const fill = fills.current[index];
        if (fill) fill.style.transform = `scaleY(${read})`;
      });
      setActive(current);
    };
    const measure = () => {
      const points = edges();
      const next = sections.map((_, index) => Math.max(Math.round(points[index + 1] - points[index]), 1));
      setLengths((old) => (old.length === next.length && old.every((value, index) => value === next[index]) ? old : next));
      sync();
    };
    measure();
    // Pictures arriving late change how long the sections are.
    const watcher = new ResizeObserver(measure);
    watcher.observe(document.body);
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      watcher.disconnect();
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", measure);
    };
  }, [sections]);

  const go = (index: number) => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(sections[index].id)?.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  };
  const follow = (event: MouseEvent, index: number) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    go(index);
  };
  const shown = active >= 0;

  if (sections.length < 2) return null;
  return (
    <>
      <nav aria-label="Sections" className="group/rail fixed left-4 top-1/2 z-20 hidden h-[min(56vh,480px)] -translate-y-1/2 min-[1200px]:block">
        <ol className="flex h-full flex-col gap-1">
          {sections.map((section, index) => (
            <li key={section.id} className="flex basis-0" style={{ flexGrow: lengths[index] ?? 1 }}>
              <a
                href={`#${section.id}`}
                onClick={(event) => follow(event, index)}
                aria-current={index === active ? "location" : undefined}
                className={`relative flex gap-3 text-[11px] leading-[18px] transition-colors duration-[140ms] hover:duration-[90ms] before:absolute before:-inset-x-2.5 before:inset-y-0 hover:text-(--text-primary) focus-visible:rounded-[2px] focus-visible:text-(--text-primary) focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-(--signal) ${index === active ? "font-medium text-(--text-primary)" : "text-(--text-tertiary)"}`}
              >
                <span aria-hidden className="relative min-h-6 w-[3px] flex-shrink-0 overflow-hidden rounded-[1.5px]" style={{ background: "color-mix(in srgb, var(--text-primary) 10%, transparent)" }}>
                  <span ref={(node) => { fills.current[index] = node; }} className="absolute inset-0 origin-top" style={{ background: "var(--text-primary)", transform: "scaleY(0)" }} />
                </span>
                {/* Names wait for the pointer or the keyboard. Touch has no hover, so there they stay. */}
                <span className="w-[112px] -translate-x-1 self-start text-balance opacity-0 transition-[opacity,translate] duration-[160ms] ease-out [overflow-wrap:anywhere] group-hover/rail:translate-x-0 group-hover/rail:opacity-100 group-hover/rail:duration-[320ms] group-has-focus-visible/rail:translate-x-0 group-has-focus-visible/rail:opacity-100 motion-reduce:transition-none [@media(hover:none)]:translate-x-0 [@media(hover:none)]:opacity-100 min-[1536px]:w-[184px]">{section.name}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <nav
        aria-label="Sections"
        inert={!shown}
        className="fixed inset-x-0 bottom-4 z-20 mx-auto flex h-12 w-[min(26rem,calc(100%-2rem))] items-center gap-1 rounded-full pl-5 pr-1.5 transition-[opacity,translate] duration-300 motion-reduce:transition-none min-[1200px]:hidden"
        style={{ background: "var(--bg-window)", boxShadow: "0 0 0 1px var(--border-subtle), 0 10px 30px rgb(0 0 0 / 0.14)", opacity: shown ? 1 : 0, translate: shown ? "0 0" : "0 16px" }}
      >
        <p className="min-w-0 flex-1 truncate text-[13px]">
          <span className="hidden sm:inline" style={{ color: "var(--text-tertiary)" }}>{title}&ensp;</span>
          <span className="font-medium">{sections[Math.max(active, 0)].name}</span>
        </p>
        <button type="button" aria-label="Previous section" disabled={active <= 0} onClick={() => go(active - 1)} className="ink-control flex size-9 items-center justify-center rounded-full disabled:opacity-35"><Icon name="ChevronLeft" size={17} /></button>
        <button type="button" aria-label="Next section" disabled={active >= sections.length - 1} onClick={() => go(active + 1)} className="ink-control flex size-9 items-center justify-center rounded-full disabled:opacity-35"><Icon name="ChevronRight" size={17} /></button>
      </nav>
    </>
  );
}
