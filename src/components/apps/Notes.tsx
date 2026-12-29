"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { SidebarRow, SidebarWindow } from "@/components/desk/WindowChrome";
import { MobileStack, MobileBackHeader } from "@/components/mobile/MobileStack";
import type { CmsEntry, NoteData } from "@/lib/cms";
import type { Note } from "@/lib/types";
import { useNotes } from "@/lib/use-notes";

const BULLET = /^\s*[•\-*]\s+/;
const NUMBERED = /^\s*\d+[.)]\s+/;
/** "Company: Alturian": a short capitalised label, then its value. */
const LABELLED = /^([A-Z][A-Za-z &/]{1,24}):\s+(.+)$/;

/** The lines a list shows under a title: the text without its labels and bullets. */
function preview(content: string) {
  return content.split("\n").filter(Boolean).slice(0, 4).map((line) => line.replace(BULLET, "").replace(LABELLED, "$2")).join(", ");
}

/** Note text with its plain-text habits set properly: labels, headings and lists. */
function NoteBody({ content }: { content: string }) {
  const lines = content.split("\n");
  const blocks: React.ReactNode[] = [];
  for (let at = 0; at < lines.length; at += 1) {
    const line = lines[at].trim();
    if (!line) continue;
    const marker = BULLET.test(line) ? BULLET : NUMBERED.test(line) ? NUMBERED : null;
    if (marker) {
      const items: string[] = [];
      const start = at;
      while (at < lines.length && marker.test(lines[at])) items.push(lines[at++].replace(marker, ""));
      at -= 1;
      const List = marker === NUMBERED ? "ol" : "ul";
      blocks.push(<List key={start} className={`my-2 space-y-1 pl-5 ${marker === NUMBERED ? "list-decimal" : "list-disc"}`}>{items.map((item, index) => <li key={index} className="pl-1">{item}</li>)}</List>);
      continue;
    }
    const labelled = line.match(LABELLED);
    const next = lines[at + 1] ?? "";
    if (labelled) blocks.push(<p key={at} className={lines[at - 1]?.trim() === "" ? "mt-3" : undefined}><strong className="font-semibold">{labelled[1]}:</strong> {labelled[2]}</p>);
    else if (BULLET.test(next) || NUMBERED.test(next)) blocks.push(<h3 key={at} className="mt-5 font-semibold">{line}</h3>);
    else blocks.push(<p key={at} className="mt-3">{line}</p>);
  }
  return <div className="text-[14px] leading-[1.6]">{blocks}</div>;
}

function Reader({ note }: { note: Note }) {
  return (
    <article className="max-w-[68ch] px-6 pb-8 pt-1">
      <p className="text-center text-[11px]" style={{ color: "var(--text-tertiary)" }}>{note.date}</p>
      <h1 className="mb-3 mt-3 text-[20px] font-bold leading-tight">{note.title}</h1>
      <NoteBody content={note.content} />
    </article>
  );
}

function NoteRow({ note, active, onClick }: { note: Note; active: boolean; onClick: () => void }) {
  return (
    <li>
      <button type="button" onClick={onClick} aria-current={active || undefined} className="note-row">
        <span className="block truncate text-[13px] font-semibold">{note.title}</span>
        <span className="note-preview">{preview(note.content)}</span>
      </button>
    </li>
  );
}

/**
 * Notes, laid out as on a Mac: folders, the notes in one, and the note itself.
 * Search looks through every folder. On a phone: the list, then the note, with the folders behind the sidebar button.
 */
export default function Notes({ isMobile = false, initialNoteEntries = [], initialTitle }: { isMobile?: boolean; initialNoteEntries?: CmsEntry<NoteData>[]; /** Opens on this note. By title, because ids change when the CMS notes replace the built-in ones. */ initialTitle?: string }) {
  const notes = useNotes(initialNoteEntries);
  const [folder, setFolder] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [reading, setReading] = useState(Boolean(initialTitle));
  const [searching, setSearching] = useState(false);
  const [search, setSearch] = useState("");

  const folders = useMemo(() => {
    const groups = new Map<string, Note[]>();
    for (const note of notes) groups.set(note.folder, [...(groups.get(note.folder) ?? []), note]);
    return groups;
  }, [notes]);

  const query = search.trim().toLowerCase();
  const chosen = notes.find((note) => (selected ? note.id === selected : !folder && note.title === initialTitle));
  const openFolder = folder ?? chosen?.folder ?? notes[0]?.folder ?? "";
  const list = query ? notes.filter((note) => `${note.title} ${note.content} ${note.folder}`.toLowerCase().includes(query)) : (folders.get(openFolder) ?? []);
  const current = list.find((note) => note.id === chosen?.id) ?? list[0];
  const empty = <p className="px-3 py-10 text-center text-[13px]" style={{ color: "var(--text-tertiary)" }}>No notes found</p>;

  const open = isMobile && reading ? current : undefined;
  return (
    <SidebarWindow
      label="Note folders"
      title={query ? "Search" : openFolder}
      subtitle={`${list.length} ${list.length === 1 ? "note" : "notes"}`}
      sidebar={[...folders].map(([name, items]) => (
        <SidebarRow key={name} icon="Folder" label={name} count={items.length} active={!query && name === openFolder} onClick={() => { setFolder(name); setSelected(null); setReading(false); setSearch(""); }} />
      ))}
      hideTitle={isMobile && searching}
      actions={
        searching ? (
          <label className="flex h-9 w-52 max-sm:min-w-0 max-sm:flex-1 items-center gap-2 rounded-full px-3" style={{ background: "var(--bg-hover)" }}>
            <Icon name="Search" size={15} />
            <input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} onBlur={() => !search && setSearching(false)} aria-label="Search notes" placeholder="Search" className="glass-field min-w-0 flex-1 text-[16px] sm:text-[13px]" />
          </label>
        ) : (
          <button type="button" onClick={() => setSearching(true)} aria-label="Search notes" className="round-control" data-raised><Icon name="Search" size={16} /></button>
        )
      }
    >
      {isMobile ? (
        <MobileStack pageKey={open ? `note-${open.id}` : `list-${openFolder}`} depth={open ? 1 : 0}>
          {open ? (
            <>
              <MobileBackHeader label={query ? "Search" : openFolder} onBack={() => setReading(false)} />
              <div className="flex-1 overflow-auto overscroll-contain pt-4"><Reader note={open} /></div>
            </>
          ) : (
            <div className="flex-1 overflow-auto overscroll-contain px-2 pb-4">
              <ul aria-label="Notes">{list.map((note) => <NoteRow key={note.id} note={note} active={false} onClick={() => { setSelected(note.id); setFolder(query ? folder : note.folder); setReading(true); }} />)}</ul>
              {list.length === 0 && empty}
            </div>
          )}
        </MobileStack>
      ) : (
      <div className="flex h-full min-h-0">
        <div className="w-[232px] flex-shrink-0 overflow-auto border-r px-2 pb-3" style={{ borderColor: "var(--border-subtle)" }}>
          <ul aria-label="Notes">{list.map((note) => <NoteRow key={note.id} note={note} active={note.id === current?.id} onClick={() => { setSelected(note.id); setFolder(query ? folder : note.folder); }} />)}</ul>
          {list.length === 0 && empty}
        </div>
        <div className="min-w-0 flex-1 overflow-auto" key={current?.id}>{current && <Reader note={current} />}</div>
      </div>
      )}
    </SidebarWindow>
  );
}
