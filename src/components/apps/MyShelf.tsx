"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotionConfig } from "framer-motion";
import { Icon } from "@/components/Icon";
import { albumColor } from "@/lib/data";
import { fetchSongPreview, readyPreview, warmPreviews } from "@/lib/deezer";
import { loadAlbum, useMusicLibrary } from "@/lib/music-library";
import { posterUrl, type NetflixTitle } from "@/lib/netflix-data";
import type { Song } from "@/lib/types";

type LoadedAlbum = Awaited<ReturnType<typeof loadAlbum>>;

type Side = "music" | "video";

interface ShelfItem {
  id: string;
  title: string;
  /** Under the title: the artist, or what it is and when. */
  by: string;
  image: string;
  /** Behind the cover while it loads, or instead of it. */
  color: string;
  about?: string;
  /** Left out when unknown. */
  facts: [label: string, value: string | undefined][];
  /** An album's. Undefined while they load. */
  songs?: Song[];
}

const EASE = [0.16, 1, 0.3, 1] as const;

const SIDES: { id: Side; label: string; width: number; more: string; app: "music" | "netflix" }[] = [
  // One height for both, so changing sides moves nothing.
  { id: "music", label: "Music", width: 154, more: "Open the player and playlists →", app: "music" },
  { id: "video", label: "Films and series", width: 103, more: "Open the full watchlist →", app: "netflix" },
];

function fromTitle(title: NetflixTitle): ShelfItem {
  const film = title.kind === "movie";
  return {
    id: title.id,
    title: title.title,
    by: `${film ? "Film" : "Series"} · ${title.year}`,
    image: posterUrl(title.poster),
    color: "#2b2d33",
    about: title.description,
    facts: [
      [film ? "Director" : "Creator", title.creators?.join(", ")],
      ["Cast", title.cast.join(", ")],
      ["Genre", title.genres.join(", ")],
      ["Length", title.duration],
      ["Rating", title.maturity],
    ],
  };
}

/** "14 songs, 59 min" */
function albumLength(songs: Song[]) {
  const seconds = songs.reduce((sum, song) => {
    const [minutes, rest] = song.duration.split(":").map(Number);
    return sum + (minutes * 60 + rest || 0);
  }, 0);
  return `${songs.length} song${songs.length === 1 ? "" : "s"}, ${Math.round(seconds / 60)} min`;
}

/** Takes one from each list in turn, so films and series share the row. */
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

function Heading({ children }: { children: string }) {
  return <h4 className="mb-2 border-b pb-1.5 text-[12px] font-semibold" style={{ borderColor: "var(--border-subtle)" }}>{children}</h4>;
}

interface MyShelfProps {
  movies: NetflixTitle[];
  series: NetflixTitle[];
  /** Opens the full music player or watchlist. */
  onOpenApp: (appId: "music" | "netflix") => void;
}

/**
 * Everything off the clock, in two rows that take turns: records with square
 * covers, and films and series with posters. The picked cover lifts, its
 * caption sits centred below, and the lower half says more about it.
 */
export default function MyShelf({ movies, series, onOpenApp }: MyShelfProps) {
  const { albums } = useMusicLibrary();
  const [loaded, setLoaded] = useState<Record<number, LoadedAlbum>>({});
  const [sideId, setSideId] = useState<Side>("music");
  // Nothing travels when the window opens, only once a tab has been used.
  const [switched, setSwitched] = useState(false);
  const still = useReducedMotionConfig() || !switched;
  // Each side keeps its own place.
  const [pickedIds, setPickedIds] = useState<Partial<Record<Side, string>>>({});
  const rowRef = useRef<HTMLUListElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    void Promise.all(albums.map(async (album) => [album.id, await loadAlbum(album)] as const)).then((found) => {
      if (!cancelled) setLoaded(Object.fromEntries(found));
    });
    return () => {
      cancelled = true;
    };
  }, [albums]);

  const records = useMemo(
    () =>
      albums.map<ShelfItem>((album, index) => {
        const found = loaded[album.id];
        return {
          id: `album-${album.id}`,
          title: album.title,
          by: [album.artist, found?.year].filter(Boolean).join(" · "),
          image: found?.cover ?? "",
          color: albumColor(index),
          facts: [
            ["Artist", album.artist],
            ["Released", found?.year],
            ["Genre", found?.genre],
            ["Length", found?.songs.length ? albumLength(found.songs) : undefined],
          ],
          songs: found === undefined ? undefined : (found?.songs ?? []),
        };
      }),
    [albums, loaded]
  );
  const titles = useMemo(() => interleave(movies.map(fromTitle), series.map(fromTitle)), [movies, series]);

  const side = SIDES.find((item) => item.id === sideId) ?? SIDES[0];
  const items = sideId === "music" ? records : titles;
  const index = Math.max(0, items.findIndex((item) => item.id === pickedIds[sideId]));
  const picked = items[index];
  const other = SIDES.find((item) => item.id !== sideId) ?? SIDES[1];
  // Films sit to the right of music, so each side comes in from its own.
  const from = sideId === "music" ? -1 : 1;
  const show = (next: Side) => {
    if (next === sideId) return;
    setSwitched(true);
    setSideId(next);
  };
  const pick = (id: string) => setPickedIds((current) => ({ ...current, [sideId]: id }));

  const onKeyDown = (event: React.KeyboardEvent) => {
    const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    event.preventDefault();
    const next = Math.min(items.length - 1, Math.max(0, index + by));
    pick(items[next].id);
    const button = rowRef.current?.querySelectorAll("button")[next];
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  };

  const onTabKey = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = sideId === "music" ? 1 : 0;
    show(SIDES[next].id);
    tabsRef.current?.querySelectorAll("button")[next]?.focus();
  };

  const scroll = (direction: number) => rowRef.current?.scrollBy({ left: direction * rowRef.current.clientWidth * 0.8, behavior: "smooth" });

  const facts = picked && (
    <dl className="text-[11px]">
      {picked.facts.map(([label, value]) => value && (
        <div key={label} className="flex gap-3 py-[3.5px] leading-[1.45]">
          <dt className="w-[58px] flex-shrink-0" style={{ color: "var(--text-tertiary)" }}>{label}</dt>
          <dd className="min-w-0">{value}</dd>
        </div>
      ))}
    </dl>
  );
  const more = (
    <button type="button" onClick={() => onOpenApp(side.app)} className="mt-3 text-[11px] font-medium underline underline-offset-4">{side.more}</button>
  );

  return (
    <div className="flex h-full flex-col overflow-y-auto overflow-x-hidden" style={{ background: "var(--bg-app)", color: "var(--text-primary)" }}>
      <div ref={tabsRef} role="tablist" aria-label="My Shelf" onKeyDown={onTabKey} className="shelf-tabs" data-side={sideId}>
        {SIDES.map((item) => (
          <button key={item.id} type="button" role="tab" id={`shelf-tab-${item.id}`} aria-controls="shelf-panel" aria-selected={item.id === sideId} tabIndex={item.id === sideId ? 0 : -1} onClick={() => show(item.id)}>{item.label}</button>
        ))}
      </div>
      <div role="tabpanel" id="shelf-panel" aria-labelledby={`shelf-tab-${sideId}`} className="flex flex-1 flex-col">
        {/* A row of its own for each side, so each starts at its first cover. */}
        <ul key={`${sideId}-row`} ref={rowRef} onKeyDown={onKeyDown} className="no-scrollbar flex flex-shrink-0 gap-3.5 overflow-x-auto px-[26px] -mb-3 pb-8 pt-5">
          {items.map((item, place) => (
            // The covers reshape from the other side's as they arrive, one just after the other.
            <motion.li
              key={item.id}
              className="flex-shrink-0"
              initial={still ? false : { opacity: 0, x: from * 72, width: other.width }}
              animate={{ opacity: 1, x: 0, width: side.width }}
              transition={{ duration: 0.42, ease: EASE, delay: Math.min(from > 0 ? place : 5 - Math.min(place, 5), 7) * 0.025 }}
            >
              <button
                type="button"
                onClick={() => pick(item.id)}
                aria-pressed={item.id === picked.id}
                aria-label={`${item.title}, ${item.by}`}
                className="shelf-cover block h-[154px] w-full overflow-hidden rounded-md"
                style={{ background: item.color }}
              >
                <Cover item={item} />
              </button>
            </motion.li>
          ))}
        </ul>

        {picked && (
          <motion.div
            key={`${sideId}-about`}
            className="flex flex-1 flex-col"
            initial={still ? false : { opacity: 0, x: from * 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.36, ease: EASE, delay: 0.08 }}
          >
            <div className="relative flex-shrink-0 px-[26px]">
              <div aria-live="polite" className="px-16 text-center">
                <h3 className="text-[14px] font-semibold leading-tight">{picked.title}</h3>
                <p className="mt-1 text-[11px]" style={{ color: "var(--text-tertiary)" }}>{picked.by}</p>
              </div>
              <span className="absolute right-[26px] top-0 hidden sm:flex">
                <button type="button" onClick={() => scroll(-1)} aria-label="Scroll the shelf left" className="ink-control flex size-7 items-center justify-center"><Icon name="ChevronLeft" size={15} /></button>
                <button type="button" onClick={() => scroll(1)} aria-label="Scroll the shelf right" className="ink-control flex size-7 items-center justify-center"><Icon name="ChevronRight" size={15} /></button>
              </span>
            </div>
            <div key={picked.id} className="mx-[26px] mt-5 grid flex-1 content-start gap-x-14 gap-y-5 border-t pb-6 pt-4 sm:grid-cols-2" style={{ borderColor: "var(--border-subtle)" }}>
              {sideId === "music" ? (
                <>
                  <section>
                    <Heading>About the album</Heading>
                    {facts}
                    {more}
                  </section>
                  <section>
                    <Heading>Have a listen</Heading>
                    {picked.songs?.length ? (
                      <Tracks songs={picked.songs} />
                    ) : (
                      <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>{picked.songs ? "Previews come from Deezer, which isn't answering right now." : "Loading songs…"}</p>
                    )}
                  </section>
                </>
              ) : (
                <>
                  <section>
                    <Heading>The story</Heading>
                    <p className="text-[12px] leading-[1.55]" style={{ color: "var(--text-secondary)" }}>{picked.about}</p>
                    {more}
                  </section>
                  <section>
                    <Heading>Details</Heading>
                    {facts}
                  </section>
                </>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
