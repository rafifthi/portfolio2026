"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import type { CmsEntry, MusicData } from "@/lib/cms";
import { toMusicSong, type DeezerTrack } from "@/lib/deezer";
import type { MusicSong } from "@/lib/types";
import { inputClass, jsonFetch } from "./shared";

type Kind = MusicData["kind"];
/** What can be looked up on Deezer. */
type Wanted = Kind | "track";

interface DeezerItem {
  id: number;
  title: string;
  /** Who made it: the artist, or the owner of a playlist. */
  by: string;
  cover: string;
}

interface DeezerAnswer {
  id?: number;
  title?: string;
  artist?: { name?: string };
  album?: { cover_medium?: string };
  cover_medium?: string;
  picture_medium?: string;
  creator?: { name?: string };
  user?: { name?: string };
  data?: DeezerAnswer[];
  error?: { message?: string } | string;
}

const LABELS: Record<Kind, { title: string; one: string; icon: string; hint: string }> = {
  album: { title: "Albums", one: "album", icon: "Disc3", hint: "Shown in Music and on My Shelf." },
  playlist: { title: "Playlists", one: "playlist", icon: "ListMusic", hint: "Shown in the Music sidebar. The first one also plays in the Now Playing widget." },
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

const songCount = (songs: MusicSong[]) => `${songs.length} song${songs.length === 1 ? "" : "s"}`;

/** An album's own cover; a playlist shows its first song's. */
const coverOf = (data: MusicData) =>
  data.cover || (data.kind === "playlist" && data.songs?.[0]?.cover) || (data.deezerId > 0 ? `https://api.deezer.com/${data.kind}/${data.deezerId}/image?size=medium` : "");

function Cover({ icon, src, size }: { icon: string; src?: string; size: string }) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" draggable={false} className={`${size} shrink-0 rounded bg-white/[0.06] object-cover`} />
  ) : (
    <span className={`${size} flex shrink-0 items-center justify-center rounded bg-white/[0.06] text-white/25`}>
      <Icon name={icon} size={16} />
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
          Drag to set the order, and open a list to change its songs. Deezer supplies the covers and 30 second previews. While a list has nothing published, the site shows its built-in one.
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
            <Cover icon={label.icon} src={coverOf(data)} size="size-11" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-white">{entry.title}</span>
              <span className="block truncate text-xs text-white/45">{[data.artist, data.songs && songCount(data.songs)].filter(Boolean).join(" · ")}</span>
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

const deezer = async <T = DeezerAnswer,>(path: string) => {
  const answer = await jsonFetch<T & DeezerAnswer>(`/api/deezer?path=${encodeURIComponent(path)}`);
  if (answer.error) throw new Error("Deezer couldn't find that. A playlist has to be public.");
  return answer;
};

const toItem = (answer: DeezerAnswer): DeezerItem => ({
  id: answer.id ?? 0,
  title: answer.title ?? "",
  by: (answer.artist ?? answer.creator ?? answer.user)?.name ?? "",
  cover: answer.cover_medium ?? answer.picture_medium ?? answer.album?.cover_medium ?? "",
});

interface DeezerList {
  title: string;
  artist?: { name: string };
  release_date?: string;
  genres?: { data: { name: string }[] };
  cover_big?: string;
  tracks: { data: DeezerTrack[] };
}

/** An album with its songs, as the CMS keeps it. */
async function readAlbum(id: number) {
  const album = await deezer<DeezerList>(`album/${id}`);
  const cover = album.cover_big ?? "";
  return {
    artist: album.artist?.name ?? "",
    genre: album.genres?.data[0]?.name ?? "",
    year: album.release_date?.slice(0, 4) ?? "",
    cover,
    songs: album.tracks.data.map((track) => toMusicSong(track, { title: album.title, cover })),
  };
}

const readPlaylist = async (id: number) => (await deezer<DeezerList>(`playlist/${id}`)).tracks.data.map((track) => toMusicSong(track));

const SEARCHES: Record<Wanted, { one: string; a: string; label: string; placeholder: string; icon: string }> = {
  album: { one: "album", a: "an album", label: "Find the album", placeholder: "Album name, or a Deezer album link", icon: "Disc3" },
  playlist: { one: "playlist", a: "a playlist", label: "Copy songs from a Deezer playlist", placeholder: "Playlist name, or a Deezer playlist link", icon: "ListMusic" },
  track: { one: "song", a: "a song", label: "Add a song", placeholder: "Song and artist, or a Deezer song link", icon: "Music" },
};

function DeezerSearch({ kind, onPick }: { kind: Wanted; onPick: (item: DeezerItem) => Promise<void> }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<DeezerItem[] | null>(null);
  const [note, setNote] = useState("");
  const [picking, setPicking] = useState(false);
  const { one, a, label, placeholder, icon } = SEARCHES[kind];

  useEffect(() => {
    const text = query.trim();
    if (text.length < 2) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        // A link from Deezer names the exact one.
        const link = text.match(/deezer\.com\/(?:[a-z-]+\/)?(album|playlist|track)\/(\d+)/i);
        const linked = link?.[1].toLowerCase() as Wanted | undefined;
        if (linked && linked !== kind) throw new Error(`That is a link to ${SEARCHES[linked].a}. Paste ${a} link here.`);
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
  }, [query, kind, one, a]);

  const searching = query.trim().length >= 2;

  async function pick(item: DeezerItem) {
    setPicking(true);
    try {
      await onPick(item);
      setQuery("");
      setResults(null);
      setNote("");
    } catch (error) {
      setNote(error instanceof Error ? error.message : "Deezer didn't answer.");
    } finally {
      setPicking(false);
    }
  }

  return (
    <div>
      <label>
        <span className="mb-1 block text-xs font-medium text-white/50">{label}</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
          placeholder={placeholder}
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
                disabled={picking}
                onClick={() => void pick(item)}
                className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none disabled:opacity-50"
              >
                <Cover icon={icon} src={item.cover} size="size-10" />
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

/** The songs of one list: drag or use the arrows to order them, and the cross to take one out. */
function SongList({ songs, onChange }: { songs: MusicSong[]; onChange: (songs: MusicSong[]) => void }) {
  const [dragging, setDragging] = useState<number | null>(null);
  const [target, setTarget] = useState<number | null>(null);

  function move(from: number, to: number) {
    if (from === to || to < 0 || to >= songs.length) return;
    const next = [...songs];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  }
  const drop = () => {
    setDragging(null);
    setTarget(null);
  };

  return (
    <ol aria-label="Songs" className="overflow-hidden rounded-md border border-white/10">
      {songs.map((song, index) => (
        <li
          key={song.deezerId}
          onDragOver={(event) => {
            if (dragging === null) return;
            event.preventDefault();
            setTarget(index);
          }}
          onDrop={(event) => {
            event.preventDefault();
            if (dragging !== null) move(dragging, index);
            drop();
          }}
          className={`flex items-center gap-2 border-t border-white/[0.07] px-2 py-1.5 first:border-t-0 ${dragging === index ? "opacity-40" : target === index ? "bg-sky-400/10" : ""}`}
        >
          <span
            aria-hidden
            draggable
            onDragStart={(event) => {
              setDragging(index);
              event.dataTransfer.effectAllowed = "move";
              event.dataTransfer.setData("text/plain", song.title);
            }}
            onDragEnd={drop}
            className="cursor-grab rounded p-1 text-white/30 hover:bg-white/10 hover:text-white/70 active:cursor-grabbing"
          >
            <Icon name="GripVertical" size={15} />
          </span>
          <Cover icon="Music" src={song.cover} size="size-9" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm text-white">{song.title}</span>
            <span className="block truncate text-xs text-white/45">{song.artist}</span>
          </span>
          <span className="text-xs tabular-nums text-white/45">{song.duration}</span>
          {([-1, 1] as const).map((by) => (
            <button
              key={by}
              type="button"
              disabled={!songs[index + by]}
              onClick={() => move(index, index + by)}
              aria-label={`Move ${song.title} ${by < 0 ? "up" : "down"}`}
              className="rounded p-1.5 text-white/45 hover:bg-white/10 hover:text-white disabled:opacity-20"
            >
              <Icon name={by < 0 ? "ArrowUp" : "ArrowDown"} size={14} />
            </button>
          ))}
          <button
            type="button"
            onClick={() => onChange(songs.filter((item) => item !== song))}
            aria-label={`Remove ${song.title}`}
            className="rounded p-1.5 text-white/45 hover:bg-rose-400/15 hover:text-rose-200"
          >
            <Icon name="X" size={14} />
          </button>
        </li>
      ))}
    </ol>
  );
}

export function MusicForm({ data, title, setData, setTitle }: { data: MusicData; title: string; setData: (updater: (data: MusicData) => MusicData) => void; setTitle: (title: string) => void }) {
  const { kind, deezerId, songs } = data;
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const following = !songs && deezerId > 0;

  // A list saved before songs were kept here: take them over from Deezer, to be saved with it.
  useEffect(() => {
    if (!following) return;
    let cancelled = false;
    const read: Promise<Partial<MusicData>> = kind === "album" ? readAlbum(deezerId) : readPlaylist(deezerId).then((found) => ({ songs: found }));
    read
      .then((found) => {
        // What was typed here wins over what Deezer says.
        if (!cancelled) setData((current) => (current.deezerId === deezerId && !current.songs ? { ...current, ...found, artist: current.artist || found.artist } : current));
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
    // setData is new on every render and always does the same.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [following, kind, deezerId, attempt]);

  /** Puts songs at the end, leaving out the ones already there. */
  const add = (more: MusicSong[]) =>
    setData((current) => {
      const songs = [...(current.songs ?? [])];
      for (const song of more) if (!songs.some((item) => item.deezerId === song.deezerId)) songs.push(song);
      return { ...current, songs };
    });
  const ready = kind === "playlist" || deezerId > 0;

  return (
    <section className="space-y-4 rounded-lg border border-white/10 bg-white/[0.03] p-4">
      {kind === "album" && (
        <DeezerSearch
          kind="album"
          onPick={async (item) => {
            const album = await readAlbum(item.id);
            setTitle(item.title);
            setData((current) => ({ ...current, deezerId: item.id, ...album }));
          }}
        />
      )}
      {kind === "album" && (
        <div className="flex items-center gap-4">
          <Cover icon={LABELS.album.icon} src={coverOf(data)} size="size-20" />
          {deezerId > 0 ? (
            <label className="block w-full max-w-sm">
              <span className="mb-1 block text-xs font-medium text-white/50">Artist</span>
              <input value={data.artist ?? ""} onChange={(event) => setData((current) => ({ ...current, artist: event.target.value }))} className={inputClass()} />
            </label>
          ) : (
            <p className="text-sm text-white/45">Nothing picked yet. Search above and choose an album.</p>
          )}
        </div>
      )}
      {ready && (
        <div className={`space-y-3 ${kind === "album" ? "border-t border-white/10 pt-4" : ""}`}>
          <h2 className="text-sm font-semibold text-white">
            Songs {songs && <span className="font-normal text-white/45">{songs.length}</span>}
          </h2>
          {following ? (
            <p role="status" className="text-sm text-white/45">
              {failed ? "Deezer didn't answer. " : "Loading the songs…"}
              {failed && <button type="button" onClick={() => { setFailed(false); setAttempt(attempt + 1); }} className="text-sky-300 underline underline-offset-2">Try again</button>}
            </p>
          ) : (
            <>
              {songs && songs.length > 0 ? <SongList songs={songs} onChange={(next) => setData((current) => ({ ...current, songs: next }))} /> : <p className="text-sm text-white/45">No songs yet. Add the first one below.</p>}
              <div className={kind === "playlist" ? "grid gap-4 md:grid-cols-2" : undefined}>
                {/* The song on its own names everyone on it; a search result doesn't. */}
                <DeezerSearch kind="track" onPick={async (item) => add([toMusicSong(await deezer<DeezerTrack>(`track/${item.id}`))])} />
                {kind === "playlist" && (
                  <DeezerSearch
                    kind="playlist"
                    onPick={async (item) => {
                      add(await readPlaylist(item.id));
                      if (!title.trim()) setTitle(item.title);
                    }}
                  />
                )}
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
