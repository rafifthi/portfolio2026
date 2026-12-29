"use client";

import { useEffect, useState } from "react";
import type { CmsEntry, NoteData } from "./cms";
import { notes as fallback } from "./data";
import type { Note } from "./types";

const toNotes = (entries: CmsEntry<NoteData>[]): Note[] =>
  entries.map((entry) => ({ id: entry.id, folder: entry.data.folder, title: entry.data.title || entry.title, content: entry.data.content, date: entry.data.date }));

/**
 * The published notes. CMS entries are authoritative when there are any, so
 * drafts or deleted notes never come back through the static fallback.
 */
export function useNotes(initial: CmsEntry<NoteData>[]): Note[] {
  const [notes, setNotes] = useState<Note[]>(() => toNotes(initial));
  useEffect(() => {
    let cancelled = false;
    fetch("/api/content?type=notes")
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: { entries?: CmsEntry<NoteData>[] } | null) => {
        if (!cancelled && payload?.entries?.length) setNotes(toNotes(payload.entries));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  return notes.length > 0 ? notes : fallback;
}
