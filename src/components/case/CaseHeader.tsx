"use client";

import Link from "next/link";
import { Icon } from "@/components/Icon";
import { useTheme } from "@/components/ThemeProvider";
import { siteConfig } from "@/lib/site";

/** The bar over every case study: back to the shelf, home, and the light switch. */
export default function CaseHeader({ ground = "var(--bg-base)" }: { ground?: string }) {
  const { mode, setMode } = useTheme();
  return (
    <header
      className="sticky top-0 z-30 backdrop-blur-md"
      style={{ background: `color-mix(in srgb, ${ground} 82%, transparent)`, borderBottom: "1px solid var(--border-subtle)" }}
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
  );
}
