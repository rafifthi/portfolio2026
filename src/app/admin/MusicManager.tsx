"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import type { CmsEntry, MusicData } from "@/lib/cms";
import { inputClass, jsonFetch } from "./shared";

type Kind = MusicData["kind"];

interface DeezerItem {
  id: number;
  title: string;
  /** Who made it: the artist, or the owner of a playlist. */
  by: string;
}

interface DeezerAnswer {
  id?: number;
  title?: string;
  artist?: { name?: string };
  creator?: { name?: string };
  user?: { name?: string };
  data?: DeezerAnswer[];
  error?: { message?: string } | string;
}

const LABELS: Record<Kind, { title: string; one: string; icon: string; hint: string }> = {
  album: { title: "Albums", one: "album", icon: "Disc3", hint: "Shown in Music and on My Shelf. The first one plays in the Now Playing widget." },
  playlist: { title: "Playlists", one: "playlist", icon: "ListMusic", hint: "Shown in the Music sidebar. Songs follow the playlist on Deezer." },
};

/** Entries of one kind in the order they show, published ones first. */
function inOrder(entries: CmsEntry[], kind: Kind) {
  const ordered = entries
    .filter((entry) => (entry.data as MusicData).kind === kind)
    .sort((left, right) => left.sortOrder - right.sortOrder || right.updatedAt.localeCompare(left.updatedAt));
  return {
    published: ordered.filter((entry) => entry.status === "published"),
    drafts: ordered.filter((entry) => entry.status === "draft"),
  };
}

function Cover({ kind, id, size }: { kind: Kind; id: number; size: string }) {
  return id > 0 ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`https://api.deezer.com/${kind}/${id}/image?size=medium`} alt="" draggable={false} className={`${size} shrink-0 rounded bg-white/[0.06] object-cover`} />
  ) : (
    <span className={`${size} flex shrink-0 items-center justify-center rounded bg-white/[0.06] text-white/25`}>
      <Icon name={LABELS[kind].icon} size={16} />
    </span>
  );
}

export function MusicManager({
  entries,
  busy,
  onCreate,
  onSelect,
  onReorder,
}: {
  entries: CmsEntry[];
  busy: boolean;
  onCreate: (kind: Kind) => void;
  onSelect: (entry: CmsEntry) => void;
  onReorder: (kind: Kind, orderedIds: string[]) => Promise<void>;
}) {
  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-white">Music</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-white/45">
          Drag to set the order. Covers and songs come from Deezer. While a list has nothing published, the site shows its built-in one.
        </p>
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <MusicBoard kind="album" entries={entries} busy={busy} onCreate={onCreate} onSelect={onSelect} onReorder={onReorder} />
        <MusicBoard kind="playlist" entries={entries} busy={busy} onCreate={onCreate} onSelect={onSelect} onReorder={onReorder} />
      </div>
    </div>
  );
}

function MusicBoard({
  kind,
  entries,
  busy,
  onCreate,
  onSelect,
  onReorder,
}: {
  kind: Kind;
  entries: CmsEntry[];
  busy: boolean;
  onCreate: (kind: Kind) => void;
  onSelect: (entry: CmsEntry) => void;
  onReorder: (kind: Kind, orderedIds: string[]) => Promise<void>;
}) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [targetId, setTargetId] = useState<string | null>(null);
  const { published, drafts } = inOrder(entries, kind);
  const label = LABELS[kind];

  function move(group: CmsEntry[], from: number, to: number) {
    if (from < 0 || to < 0 || to >= group.length || from === to) return;
    const next = [...group];
    next.splice(to, 0, ...next.splice(from, 1));
    const all = group === published ? [...next, ...drafts] : [...published, ...next];
    void onReorder(kind, all.map((entry) => entry.id));
  }

  const rows = (group: CmsEntry[]) =>
    group.map((entry, index) => {
      const data = entry.data as MusicData;
      return (
        <li
          key={entry.id}
          onDragOver={(event) => {
            if (!group.some((item) => item.id === draggingId)) return;
            event.preventDefault();
            setTargetId(entry.id);
          }}
          onDrop={(event) => {
            event.preventDefault();
            move(group, group.findIndex((item) => item.id === draggingId), index);
            setDraggingId(null);
            setTargetId(null);
          }}
          className={`flex items-center gap-2 border-t border-white/[0.07] px-3 py-2 ${draggingId === entry.id ? "opacity-40" : targetId === entry.id ? "bg-sky-400/10" : ""}`}
        >
          <span
            aria-hidden
            draggable={!busy}
            onDragStart={(event) => {
              setDraggingId(entry.id);
              event.dataTransfer.effectAllowed = "move";
              event.dataTransfer.setData("text/plain", entry.id);
            }}
            onDragEnd={() => {
              setDraggingId(null);
              setTargetId(null);
            }}
            className="cursor-grab rounded p-1 text-white/30 hover:bg-white/10 hover:text-white/70 active:cursor-grabbing"
          >
            <Icon name="GripVertical" size={15} />
          </span>
          <button
            type="button"
            onClick={() => onSelect(entry)}
            aria-label={`Edit ${entry.title}`}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-md p-1 text-left hover:bg-white/[0.045] focus-visible:outline-2 focus-visible:outline-sky-400"
          >
            <Cover kind={kind} id={data.deezerId} size="size-11" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-white">{entry.title}</span>
              {data.artist && <span className="block truncate text-xs text-white/45">{data.artist}</span>}
            </span>
          </button>
          {([-1, 1] as const).map((by) => (
            <button
              key={by}
              type="button"
              disabled={busy || !group[index + by]}
              onClick={() => move(group, index, index + by)}
              aria-label={`Move ${entry.title} ${by < 0 ? "up" : "down"}`}
              className="rounded p-1.5 text-white/45 hover:bg-white/10 hover:text-white disabled:opacity-20"
            >
              <Icon name={by < 0 ? "ArrowUp" : "ArrowDown"} size={14} />
            </button>
          ))}
        </li>
      );
    });

  return (
    <section className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.02]">
      <div className="flex items-center gap-3 px-4 py-3.5">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-white">
            {label.title} <span className="font-normal text-white/45">{published.length}</span>
          </h2>
          <p className="mt-0.5 text-xs text-white/45">{label.hint}</p>
        </div>
        <button
          type="button"
          onClick={() => onCreate(kind)}
          className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-md bg-sky-500 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
        >
          <Icon name="Plus" size={14} />
          Add {label.one}
        </button>
      </div>
      {published.length > 0 ? (
        <ol>{rows(published)}</ol>
      ) : (
        <p className="border-t border-white/[0.07] px-4 py-6 text-center text-sm text-white/45">Nothing published, so the site shows its built-in {label.title.toLowerCase()}.</p>
      )}
      {drafts.length > 0 && (
        <>
          <h3 className="border-t border-white/10 bg-white/[0.025] px-4 py-2 text-xs font-semibold text-white/55">Drafts, not on the site</h3>
          <ol>{rows(drafts)}</ol>
        </>
      )}
    </section>
  );
}

const deezer = async (path: string) => {
  const answer = await jsonFetch<DeezerAnswer>(`/api/deezer?path=${encodeURIComponent(path)}`);
  if (answer.error) throw new Error("Deezer couldn't find that. A playlist has to be public.");
  return answer;
};

const toItem = (answer: DeezerAnswer): DeezerItem => ({
  id: answer.id ?? 0,
  title: answer.title ?? "",
  by: (answer.artist ?? answer.creator ?? answer.user)?.name ?? "",
});

function DeezerSearch({ kind, onPick }: { kind: Kind; onPick: (item: DeezerItem) => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<DeezerItem[] | null>(null);
  const [note, setNote] = useState("");
  const { one } = LABELS[kind];

  useEffect(() => {
    const text = query.trim();
    if (text.length < 2) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        // A link from Deezer names the exact one.
        const link = text.match(/deezer\.com\/(?:[a-z-]+\/)?(album|playlist)\/(\d+)/i);
        if (link && link[1].toLowerCase() !== kind) throw new Error(`That is a link to ${link[1].toLowerCase() === "album" ? "an album" : "a playlist"}. Paste ${kind === "album" ? "an album" : "a playlist"} link here.`);
        if (!link && /^https?:/i.test(text)) throw new Error(`Paste the full link, like https://www.deezer.com/${kind}/123.`);
        const found = link
          ? [toItem(await deezer(`${kind}/${link[2]}`))]
          : ((await deezer(`search/${kind}?q=${encodeURIComponent(text)}&limit=8`)).data ?? []).map(toItem);
        if (cancelled) return;
        setResults(found);
        setNote(found.length > 0 ? "" : `Deezer has no ${one} called “${text}”.`);
      } catch (error) {
        if (cancelled) return;
        setResults(null);
        setNote(error instanceof Error ? error.message : "Deezer didn't answer.");
      }
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, kind, one]);

  const searching = query.trim().length >= 2;

  return (
    <div>
      <label>
        <span className="mb-1 block text-xs font-medium text-white/50">Find on Deezer</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
          placeholder={kind === "album" ? "Album name, or a Deezer album link" : "Playlist name, or a Deezer playlist link"}
          className={inputClass()}
        />
      </label>
      {searching && note && <p role="status" className="mt-2 text-xs text-amber-200">{note}</p>}
      {searching && results && results.length > 0 && (
        <ul aria-label="Results" className="mt-2 max-h-80 overflow-y-auto rounded-md border border-white/10">
          {results.map((item) => (
            <li key={item.id} className="border-t border-white/[0.07] first:border-t-0">
              <button
                type="button"
                onClick={() => {
                  onPick(item);
                  setQuery("");
                  setResults(null);
                }}
                className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none"
              >
                <Cover kind={kind} id={item.id} size="size-10" />
                <span className="min-w-0">
                  <span className="block truncate text-sm text-white">{item.title}</span>
                  <span className="block truncate text-xs text-white/45">{item.by}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function MusicForm({ data, setData, setTitle }: { data: MusicData; setData: (updater: (data: MusicData) => MusicData) => void; setTitle: (title: string) => void }) {
  return (
    <section className="space-y-4 rounded-lg border border-white/10 bg-white/[0.03] p-4">
      <DeezerSearch
        kind={data.kind}
        onPick={(item) => {
          setTitle(item.title);
          setData((current) => ({ ...current, deezerId: item.id, artist: data.kind === "album" ? item.by : undefined }));
        }}
      />
      <div className="flex items-center gap-4 border-t border-white/10 pt-4">
        <Cover kind={data.kind} id={data.deezerId} size="size-20" />
        {data.deezerId > 0 ? (
          <div className="min-w-0 flex-1 space-y-2">
            {data.kind === "album" && (
              <label className="block max-w-sm">
                <span className="mb-1 block text-xs font-medium text-white/50">Artist</span>
                <input value={data.artist ?? ""} onChange={(event) => setData((current) => ({ ...current, artist: event.target.value }))} className={inputClass()} />
              </label>
            )}
            <a href={`https://www.deezer.com/${data.kind}/${data.deezerId}`} target="_blank" rel="noreferrer" className="inline-block text-xs text-sky-300 underline underline-offset-2">
              Open on Deezer
            </a>
          </div>
        ) : (
          <p className="text-sm text-white/45">Nothing picked yet. Search above and choose {data.kind === "album" ? "an album" : "a playlist"}.</p>
        )}
      </div>
    </section>
  );
}
