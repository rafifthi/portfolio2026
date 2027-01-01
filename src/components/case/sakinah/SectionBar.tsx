"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";

/** The section the reader is in, floating at the foot, with a step back and on. */
export default function SectionBar({ title, sections }: { title: string; sections: { id: string; name: string }[] }) {
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const sync = () => {
      const line = window.innerHeight * 0.4;
      let current = -1;
      sections.forEach((section, index) => {
        const top = document.getElementById(section.id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= line) current = index;
      });
      setActive(current);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, [sections]);

  const go = (index: number) => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(sections[index].id)?.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  };
  const shown = active >= 0;

  return (
    <nav
      aria-label="Sections"
      inert={!shown}
      className="fixed inset-x-0 bottom-4 z-20 mx-auto flex h-12 w-[min(26rem,calc(100%-2rem))] items-center gap-1 rounded-full pl-5 pr-1.5 transition-[opacity,translate] duration-300 motion-reduce:transition-none"
      style={{ background: "var(--bg-window)", boxShadow: "0 0 0 1px var(--border-subtle), 0 10px 30px rgb(0 0 0 / 0.14)", opacity: shown ? 1 : 0, translate: shown ? "0 0" : "0 16px" }}
    >
      <p className="min-w-0 flex-1 truncate text-[13px]">
        <span className="hidden sm:inline" style={{ color: "var(--text-tertiary)" }}>{title}&ensp;</span>
        <span className="font-medium">{sections[Math.max(active, 0)].name}</span>
      </p>
      <button type="button" aria-label="Previous section" disabled={active <= 0} onClick={() => go(active - 1)} className="ink-control flex size-9 items-center justify-center rounded-full disabled:opacity-35"><Icon name="ChevronLeft" size={17} /></button>
      <button type="button" aria-label="Next section" disabled={active >= sections.length - 1} onClick={() => go(active + 1)} className="ink-control flex size-9 items-center justify-center rounded-full disabled:opacity-35"><Icon name="ChevronRight" size={17} /></button>
    </nav>
  );
}
