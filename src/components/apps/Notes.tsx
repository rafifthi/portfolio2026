"use client";

import { useState, useMemo, useEffect } from "react";
import { MenuIndex } from "@/components/term/Term";
import { Icon } from "@/components/Icon";
import { notes } from "@/lib/data";
import { MobileStack, MobileBackHeader } from "@/components/mobile/MobileStack";
import { CmsEntry, NoteData } from "@/lib/cms";
import { Note } from "@/lib/types";

function entriesToNotes(entries: CmsEntry<NoteData>[]): Note[] {
  return entries.map((entry) => ({
    id: entry.id,
    folder: entry.data.folder,
    title: entry.data.title || entry.title,
    content: entry.data.content,
    date: entry.data.date,
  }));
}

/** Notes grouped by folder, in first-seen order. */
function groupByFolder(list: Note[]) {
  const groups = new Map<string, Note[]>();
  for (const note of list) groups.set(note.folder, [...(groups.get(note.folder) ?? []), note]);
  return Array.from(groups, ([folder, items]) => ({ folder, items }));
}

/**
 * Notes: one list grouped under folder headings, and a reader. No folder pane:
 * with a few folders, headings in the list do the same job in one step.
 * Mobile: list → note.
 */
export default function Notes({
  isMobile = false,
  isTablet = false,
  initialNoteEntries = [],
  initialFolder = null,
}: {
  isMobile?: boolean;
  isTablet?: boolean;
  initialNoteEntries?: CmsEntry<NoteData>[];
  /** Folder to open on, when entered from a folder file on the canvas: its first note is shown. */
  initialFolder?: string | null;
}) {
  const [cmsNotes, setCmsNotes] = useState<Note[]>(() => entriesToNotes(initialNoteEntries));
  const [search, setSearch] = useState("");
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  // Mobile only: whether a note is open over the list.
  const [mobileNoteOpen, setMobileNoteOpen] = useState(false);

  // Published CMS entries are authoritative when available, so drafts or
  // deleted notes are never reintroduced by the static fallback.
  const allNotes = cmsNotes.length > 0 ? cmsNotes : notes;

  useEffect(() => {
    let cancelled = false;
    fetch("/api/content?type=notes")
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: { entries?: CmsEntry<NoteData>[] } | null) => {
        if (cancelled || !payload?.entries?.length) return;
        setCmsNotes(entriesToNotes(payload.entries));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const q = search.trim().toLowerCase();
  const visible = useMemo(
    () => (q ? allNotes.filter((n) => `${n.title} ${n.content} ${n.folder}`.toLowerCase().includes(q)) : allNotes),
    [allNotes, q],
  );
  const groups = useMemo(() => groupByFolder(visible), [visible]);

  const fallback = (initialFolder && visible.find((n) => n.folder === initialFolder)) || visible[0];
  const current = visible.find((n) => n.id === selectedNoteId) || fallback;

  const searchField = (
    <label className="flex items-center gap-2 px-2.5 py-2" style={{ background: "var(--bg-input)" }}>
      <Icon name="Search" size={14} style={{ color: "var(--text-tertiary)" }} />
      <input
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search notes"
        aria-label="Search notes"
        className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--text-tertiary)]"
        style={{ color: "var(--text-primary)" }}
      />
    </label>
  );

  const noteList = (
    <div className="flex-1 overflow-auto overscroll-contain px-2 pb-3">
      {groups.map(({ folder, items }) => (
        <section key={folder} aria-label={folder} className="mt-3 first:mt-1">
          <h2
            className="flex items-baseline justify-between px-3 pb-1.5 font-mono text-[11px] uppercase tracking-[0.04em]"
            style={{ color: "var(--text-tertiary)" }}
          >
            <span>{folder}</span>
            <span>{items.length}</span>
          </h2>
          {items.map((note, i) => {
            const isActive = !isMobile && current?.id === note.id;
            const tone = isActive ? "var(--select-fg, var(--ink))" : "var(--text-tertiary)";
            return (
              <button
                key={note.id}
                type="button"
                onClick={() => {
                  setSelectedNoteId(note.id);
                  if (isMobile) setMobileNoteOpen(true);
                }}
                className="block w-full px-3 py-2.5 text-left"
                style={isActive ? { background: "var(--select-bg, var(--paper))", color: "var(--select-fg, var(--ink))" } : undefined}
                aria-current={isActive ? "true" : undefined}
              >
                <span className="flex items-baseline gap-2 text-sm font-semibold">
                  <MenuIndex n={i + 1} className={isActive ? "!text-[color:var(--select-fg,var(--ink))]" : ""} />
                  <span className="truncate">{note.title}</span>
                </span>
                <span className="mt-0.5 block truncate text-xs" style={{ color: tone }}>
                  {note.date}
                </span>
              </button>
            );
          })}
        </section>
      ))}
      {visible.length === 0 && (
        <p className="px-3 py-12 text-center text-sm" style={{ color: "var(--text-tertiary)" }}>
          No notes found
        </p>
      )}
    </div>
  );

  const reader = (note: Note) => (
    <article className="mx-auto max-w-3xl px-6 py-6 sm:px-8 sm:py-7">
      <p className="font-mono text-[11px] uppercase tracking-[0.04em]" style={{ color: "var(--text-tertiary)" }}>
        {note.folder} · {note.date}
      </p>
      <h1 className="mt-1.5 text-2xl font-semibold tracking-tight">{note.title}</h1>
      <div className="mt-6 whitespace-pre-wrap text-[15px] leading-7" style={{ color: "var(--text-secondary)" }}>
        {note.content}
      </div>
    </article>
  );

  if (isMobile) {
    const open = mobileNoteOpen && current;
    return (
      <div className="flex h-full min-h-0 flex-col" style={{ background: "var(--bg-app)", color: "var(--text-primary)" }}>
        <MobileStack pageKey={open ? `note-${current.id}` : "list"} depth={open ? 1 : 0}>
          {open ? (
            <>
              <MobileBackHeader label="Notes" onBack={() => setMobileNoteOpen(false)} />
              <div className="flex-1 overflow-auto overscroll-contain">{reader(current)}</div>
            </>
          ) : (
            <>
              <div className="shrink-0 p-3">{searchField}</div>
              {noteList}
            </>
          )}
        </MobileStack>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 overflow-hidden" style={{ background: "var(--bg-app)", color: "var(--text-primary)" }}>
      <nav
        className={`flex ${isTablet ? "w-[240px]" : "w-[280px]"} shrink-0 flex-col border-r`}
        style={{ background: "var(--bg-sidebar)", borderColor: "var(--border-subtle)" }}
        aria-label="Notes"
      >
        <div className="shrink-0 p-2.5">{searchField}</div>
        {noteList}
      </nav>
      <main className="min-h-0 min-w-0 flex-1 overflow-auto">
        {current ? (
          reader(current)
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-sm" style={{ color: "var(--text-tertiary)" }}>
            <Icon name="StickyNote" size={28} />
            <span>No note to display</span>
          </div>
        )}
      </main>
    </div>
  );
}
