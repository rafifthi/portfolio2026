"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { albumColor } from "@/lib/data";
import { fetchSongPreview, readyPreview, warmPreviews } from "@/lib/deezer";
import { loadAlbum, useMusicLibrary } from "@/lib/music-library";
import { posterUrl, type NetflixTitle } from "@/lib/netflix-data";
import type { Song } from "@/lib/types";

type LoadedAlbum = Awaited<ReturnType<typeof loadAlbum>>;

interface ShelfItem {
  id: string;
  kind: "Album" | "Film" | "Series";
  title: string;
  by: string;
  image: string;
  /** Behind the cover while it loads, or instead of it. */
  color: string;
  about?: string;
  facts: string[];
  cast?: string[];
  /** Undefined while they load. */
  songs?: Song[];
}

function fromTitle(title: NetflixTitle): ShelfItem {
  return {
    id: title.id,
    kind: title.kind === "movie" ? "Film" : "Series",
    title: title.title,
    by: [title.creators?.join(", "), title.year].filter(Boolean).join(" · "),
    image: posterUrl(title.poster),
    color: "#2b2d33",
    about: title.description,
    facts: [title.duration, title.genres.join(", ")].filter(Boolean),
    cast: title.cast,
  };
}

/** Takes one from each list in turn, so the row reads as a mixed shelf. */
function interleave(...lists: ShelfItem[][]) {
  const longest = Math.max(0, ...lists.map((list) => list.length));
  return Array.from({ length: longest }, (_, index) => lists.flatMap((list) => (list[index] ? [list[index]] : []))).flat();
}

function Cover({ item }: { item: ShelfItem }) {
  const [failed, setFailed] = useState<string | null>(null);
  if (!item.image || failed === item.image) {
    return <span className="flex h-full w-full items-end p-2.5 text-left text-[12px] font-semibold leading-tight text-white">{item.title}</span>;
  }
  return <img src={item.image} alt="" loading="lazy" draggable={false} onError={() => setFailed(item.image)} className="h-full w-full object-cover" />;
}

/** The first tracks of an album, each with its 30 second preview. */
function Tracks({ songs }: { songs: Song[] }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const wanted = useRef<string | null>(null);
  useEffect(() => warmPreviews(songs.slice(0, 5)), [songs]);
  const toggle = async (song: Song) => {
    const audio = audioRef.current;
    if (!audio) return;
    wanted.current = song.id;
    if (playing === song.id) return audio.pause();
    const source = readyPreview(song) || (await fetchSongPreview(song));
    // Another song was picked meanwhile, or Deezer has no preview.
    if (!source || wanted.current !== song.id) return;
    audio.src = source;
    setPlaying(song.id);
    void audio.play().catch(() => setPlaying(null));
  };
  return (
    <>
      <ol>
        {songs.slice(0, 5).map((song) => (
          <li key={song.id}>
            <button type="button" onClick={() => void toggle(song)} aria-label={`${playing === song.id ? "Pause" : "Play a preview of"} ${song.title}`} className="flex h-[25px] w-full items-center gap-2 text-left text-[11px]">
              <Icon name={playing === song.id ? "Pause" : "Play"} size={10} className="flex-shrink-0" style={{ color: "var(--signal)" }} />
              <span className={`min-w-0 flex-1 truncate ${playing === song.id ? "font-semibold" : ""}`}>{song.title}</span>
              <span style={{ color: "var(--text-tertiary)" }}>{song.duration}</span>
            </button>
          </li>
        ))}
      </ol>
      <audio ref={audioRef} onPause={() => setPlaying(null)} onEnded={() => setPlaying(null)} />
    </>
  );
}

function Heading({ children, count }: { children: string; count?: number }) {
  return (
    <h4 className="mb-2 border-b pb-1.5 text-[12px] font-semibold" style={{ borderColor: "var(--border-subtle)" }}>
      {children}
      {count ? <span className="ml-2 font-normal" style={{ color: "var(--text-tertiary)" }}>({count})</span> : null}
    </h4>
  );
}

interface MyShelfProps {
  movies: NetflixTitle[];
  series: NetflixTitle[];
  /** Opens the full music player or watchlist. */
  onOpenApp: (appId: "music" | "netflix") => void;
}

/**
 * Everything off the clock on one row: records, films and series, mixed. The
 * picked cover lifts, its caption sits centred below, and the lower half says
 * more about it.
 */
export default function MyShelf({ movies, series, onOpenApp }: MyShelfProps) {
  const { albums } = useMusicLibrary();
  const [loaded, setLoaded] = useState<Record<number, LoadedAlbum>>({});
  const [pickedId, setPickedId] = useState<string | null>(null);
  const rowRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    let cancelled = false;
    void Promise.all(albums.map(async (album) => [album.id, await loadAlbum(album)] as const)).then((found) => {
      if (!cancelled) setLoaded(Object.fromEntries(found));
    });
    return () => {
      cancelled = true;
    };
  }, [albums]);

  const items = useMemo(() => {
    const records = albums.map<ShelfItem>((album, index) => {
      const found = loaded[album.id];
      return {
        id: `album-${album.id}`,
        kind: "Album",
        title: album.title,
        by: [album.artist, found?.year].filter(Boolean).join(" · "),
        image: found?.cover ?? "",
        color: albumColor(index),
        facts: found ? [`${found.songs.length} tracks`] : [],
        songs: found === undefined ? undefined : (found?.songs ?? []),
      };
    });
    return interleave(records, movies.map(fromTitle), series.map(fromTitle));
  }, [albums, loaded, movies, series]);

  const index = Math.max(0, items.findIndex((item) => item.id === pickedId));
  const picked = items[index];

  const onKeyDown = (event: React.KeyboardEvent) => {
    const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    event.preventDefault();
    const next = Math.min(items.length - 1, Math.max(0, index + by));
    setPickedId(items[next].id);
    const button = rowRef.current?.querySelectorAll("button")[next];
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  };

  const scroll = (direction: number) => rowRef.current?.scrollBy({ left: direction * rowRef.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <div className="flex h-full flex-col overflow-y-auto" style={{ background: "var(--bg-app)", color: "var(--text-primary)" }}>
      <ul ref={rowRef} onKeyDown={onKeyDown} className="no-scrollbar flex flex-shrink-0 gap-3.5 overflow-x-auto px-[26px] pb-5 pt-7">
        {items.map((item) => (
          <li key={item.id} className="flex-shrink-0">
            <button
              type="button"
              onClick={() => setPickedId(item.id)}
              aria-pressed={item.id === picked.id}
              aria-label={`${item.kind}: ${item.title}`}
              className="shelf-cover block h-[154px] w-[110px] overflow-hidden rounded-md"
              style={{ background: item.color }}
            >
              <Cover item={item} />
            </button>
          </li>
        ))}
      </ul>

      {picked && (
        <>
          <div className="relative flex-shrink-0 px-[26px]">
            <div aria-live="polite" className="px-16 text-center">
              <h3 className="text-[14px] font-semibold leading-tight">{picked.title}</h3>
              <p className="mt-1 text-[11px]" style={{ color: "var(--text-tertiary)" }}>{[picked.kind, picked.by].filter(Boolean).join(" · ")}</p>
            </div>
            <span className="absolute right-[26px] top-0 hidden sm:flex">
              <button type="button" onClick={() => scroll(-1)} aria-label="Scroll the shelf left" className="ink-control flex size-7 items-center justify-center"><Icon name="ChevronLeft" size={15} /></button>
              <button type="button" onClick={() => scroll(1)} aria-label="Scroll the shelf right" className="ink-control flex size-7 items-center justify-center"><Icon name="ChevronRight" size={15} /></button>
            </span>
          </div>
          <div key={picked.id} className="mx-[26px] mt-5 grid flex-1 content-start gap-x-14 gap-y-5 border-t pb-6 pt-4 sm:grid-cols-[1.35fr_1fr]" style={{ borderColor: "var(--border-subtle)" }}>
            <section>
              <Heading>About this one</Heading>
              {picked.about && <p className="mb-2 text-[12px] leading-[1.55]" style={{ color: "var(--text-secondary)" }}>{picked.about}</p>}
              <p className="text-[11px]" style={{ color: "var(--text-tertiary)" }}>{picked.facts.join(" · ")}</p>
              <button type="button" onClick={() => onOpenApp(picked.kind === "Album" ? "music" : "netflix")} className="mt-3 text-[11px] font-medium underline underline-offset-4">
                {picked.kind === "Album" ? "Open the player and playlists →" : "Open the full watchlist →"}
              </button>
            </section>
            {picked.kind === "Album" ? (
              <section>
                <Heading count={picked.songs?.length}>Have a listen</Heading>
                {picked.songs?.length ? (
                  <Tracks songs={picked.songs} />
                ) : (
                  <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>{picked.songs ? "Previews come from Deezer, which isn't answering right now." : "Loading tracks…"}</p>
                )}
              </section>
            ) : (
              picked.cast && picked.cast.length > 0 && (
                <section>
                  <Heading>Cast</Heading>
                  <ul>
                    {picked.cast.slice(0, 5).map((name) => (
                      <li key={name} className="flex h-[25px] items-center text-[11px]">{name}</li>
                    ))}
                  </ul>
                </section>
              )
            )}
          </div>
        </>
      )}
    </div>
  );
}
