"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icon";
import { buildAnswers } from "@/lib/answers";
import type { AppAction, AppData } from "@/lib/apps";
import type { AboutData, CmsEntry, NoteData } from "@/lib/cms";
import { useMusicLibrary } from "@/lib/music-library";
import { DESK_TOOLS, type CaseShortcut, type ShelfGroup } from "@/lib/desk";
import { useNotes } from "@/lib/use-notes";
import AppIcon from "./AppIcon";

interface Hit {
  key: string;
  section: string;
  title: string;
  detail: string;
  /** AppIcon id. */
  icon: string;
  photo?: string;
  /** Searched as well as the title, but ranked below it. */
  extra?: string;
  run: () => void;
}

interface SpotlightProps {
  apps: AppData[];
  about: AboutData;
  noteEntries: CmsEntry<NoteData>[];
  /** Null while the case studies are locked. */
  caseGroups: ShelfGroup[] | null;
  cases: CaseShortcut[];
  titles: { id: string; title: string; year: number }[];
  onLaunch: (action: AppAction) => void;
  onOpenItem: (appId: string, item: string) => void;
  onClose: () => void;
}

const PER_SECTION = 4;

/** 3 the title starts with it, 2 a word does, 1 it is somewhere, 0 no match. */
function score(hit: Hit, query: string) {
  const title = hit.title.toLowerCase();
  if (title.startsWith(query)) return 3;
  if (title.split(/[\s/-]+/).some((word) => word.startsWith(query))) return 2;
  return query.length > 1 && `${title} ${(hit.extra ?? "").toLowerCase()}`.includes(query) ? 1 : 0;
}

/** Spotlight: one field that finds apps, notes, case studies, titles and answers. ⌘K opens it. */
export default function Spotlight({ apps, about, noteEntries, caseGroups, cases, titles, onLaunch, onOpenItem, onClose }: SpotlightProps) {
  const { albums } = useMusicLibrary();
  const router = useRouter();
  const notes = useNotes(noteEntries);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Hands focus back unless what was chosen has taken it.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    inputRef.current?.focus({ preventScroll: true });
    return () => {
      if (!document.activeElement || document.activeElement === document.body) previous?.focus?.({ preventScroll: true });
    };
  }, []);

  const everything = useMemo<Hit[]>(
    () => [
      // Unlocked cases are listed below, with their facts.
      ...apps.filter((app) => app.action.type !== "page" || !caseGroups).map((app) => ({ key: `app-${app.id}`, section: app.action.type === "page" ? "Case studies" : "Apps", title: app.name, detail: app.action.type === "page" ? "Case study, locked" : app.action.type === "link" ? "Opens in a new tab" : "Application", icon: app.id, photo: app.photo, extra: app.keywords, run: () => onLaunch(app.action) })),
      ...(caseGroups ?? []).flatMap((group) =>
        group.cases.map((item) => ({ item, own: cases.find((entry) => entry.href === item.href) })).map(({ item, own }) => ({ key: `case-${item.id}`, section: "Case studies", title: item.title, detail: group.label, icon: own?.id ?? "work", photo: own?.icon, extra: item.facts.join(" "), run: () => router.push(item.href) }))
      ),
      ...notes.map((note) => ({ key: `note-${note.id}`, section: "Notes", title: note.title, detail: `${note.folder}, Notes`, icon: "notes", extra: `${note.folder} ${note.content}`, run: () => onOpenItem("notes", note.title) })),
      ...albums.map((album) => ({ key: `album-${album.id}`, section: "Music and films", title: album.title, detail: `Album by ${album.artist}`, icon: "music", extra: album.artist, run: () => onLaunch({ type: "surface", appId: "music" }) })),
      ...titles.map((title) => ({ key: `title-${title.id}`, section: "Music and films", title: title.title, detail: `${title.year}, Watchlist`, icon: "netflix", run: () => onLaunch({ type: "surface", appId: "netflix" }) })),
      ...DESK_TOOLS.map((tool) => ({ key: `tool-${tool.id}`, section: "Tools", title: tool.name, detail: tool.note, icon: "finder", run: () => onOpenItem("finder", "tools") })),
      ...buildAnswers(about, notes).map((answer) => ({ key: `ask-${answer.id}`, section: "Ask Rafif", title: answer.question, detail: "Answered in Messages", icon: "messages", run: () => onOpenItem("messages", answer.id) })),
    ],
    [apps, about, notes, caseGroups, cases, titles, albums, onLaunch, onOpenItem, router]
  );

  const sections = useMemo(() => {
    const wanted = query.trim().toLowerCase();
    if (!wanted) return [];
    const ranked = everything
      .map((hit) => ({ hit, rank: score(hit, wanted) }))
      .filter((item) => item.rank > 0)
      .sort((a, b) => b.rank - a.rank)
      .map((item) => item.hit);
    if (ranked.length === 0) return [];
    const [top, ...rest] = ranked;
    const groups = new Map<string, Hit[]>();
    for (const hit of rest) {
      const list = groups.get(hit.section) ?? [];
      if (list.length < PER_SECTION) groups.set(hit.section, [...list, hit]);
    }
    return [{ label: "Top hit", hits: [top] }, ...[...groups].map(([label, hits]) => ({ label, hits }))];
  }, [everything, query]);

  const flat = sections.flatMap((section) => section.hits);

  const choose = (hit: Hit | undefined) => {
    if (!hit) return;
    onClose();
    hit.run();
  };

  const move = (by: number) => {
    if (flat.length === 0) return;
    const next = (active + by + flat.length) % flat.length;
    setActive(next);
    listRef.current?.querySelector(`#hit-${next}`)?.scrollIntoView({ block: "nearest" });
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") onClose();
    else if (event.key === "ArrowDown") move(1);
    else if (event.key === "ArrowUp") move(-1);
    else if (event.key === "Enter") choose(flat[active]);
    // The field is the only stop: results are reached with the arrows.
    else if (event.key !== "Tab") return;
    event.preventDefault();
  };

  return (
    <div className="fixed inset-0 z-[55] flex justify-center px-3 pt-[62px] sm:pt-[14vh]" onPointerDown={(event) => event.target === event.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label="Spotlight search" className="glass-light spotlight" onKeyDown={onKeyDown}>
        <div className="flex h-[60px] flex-shrink-0 items-center gap-3.5 px-5">
          <Icon name="Search" size={21} />
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded={flat.length > 0}
            aria-controls="spotlight-results"
            aria-activedescendant={flat.length > 0 ? `hit-${active}` : undefined}
            aria-label="Search"
            autoComplete="off"
            spellCheck={false}
            placeholder="Spotlight Search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            className="glass-field h-full min-w-0 flex-1 text-[20px]"
          />
          <kbd className="hidden rounded-md px-1.5 py-0.5 font-sans text-[11px] sm:block" style={{ background: "color-mix(in srgb, var(--paper) 9%, transparent)" }}>⌘K</kbd>
        </div>
        {query.trim() && (
          <div ref={listRef} id="spotlight-results" role="listbox" aria-label="Results" className="min-h-0 overflow-y-auto border-t px-2.5 pb-2.5 pt-1" style={{ borderColor: "color-mix(in srgb, var(--paper) 10%, transparent)" }}>
            {sections.map((section) => (
              <div key={section.label} role="group" aria-label={section.label}>
                <p aria-hidden className="px-3 pb-1 pt-2.5 text-[11px] font-semibold" style={{ color: "var(--text-tertiary)" }}>{section.label}</p>
                {section.hits.map((hit) => {
                  const index = flat.indexOf(hit);
                  return (
                    <button
                      key={hit.key}
                      id={`hit-${index}`}
                      type="button"
                      role="option"
                      tabIndex={-1}
                      aria-selected={index === active}
                      className="spotlight-hit"
                      onPointerMove={() => setActive(index)}
                      onClick={() => choose(hit)}
                    >
                      <span className={index === 0 ? "size-10" : "size-8"}><AppIcon id={hit.icon} photo={hit.photo} /></span>
                      <span className="min-w-0 flex-1 leading-tight">
                        <span className="block truncate text-[14px] font-semibold">{hit.title}</span>
                        <span className="spotlight-detail block truncate text-[12px]">{hit.detail}</span>
                      </span>
                      {index === active && <Icon name="CornerDownLeft" size={14} />}
                    </button>
                  );
                })}
              </div>
            ))}
            {flat.length === 0 && <p role="status" className="px-3 py-6 text-center text-[13px]" style={{ color: "var(--text-secondary)" }}>Nothing found for “{query.trim()}”</p>}
          </div>
        )}
      </div>
    </div>
  );
}
