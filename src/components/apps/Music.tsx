"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { SidebarRow, SidebarWindow } from "@/components/desk/WindowChrome";
import { useTheme } from "@/components/ThemeProvider";
import { fetchSongPreview, readyPreview, warmPreviews } from "@/lib/deezer";
import { useExclusiveAudio } from "@/lib/exclusive-audio";
import { loadAlbum, loadPlaylist, useMusicLibrary } from "@/lib/music-library";
import type { Song } from "@/lib/types";

/** An album or a playlist, opened. */
interface Collection {
  id: string;
  title: string;
  /** Genre and year, or how many songs. */
  detail: string;
  artist: string;
  cover: string;
  songs: Song[];
}

type Repeat = "off" | "all" | "one";
const NEXT_REPEAT: Record<Repeat, Repeat> = { off: "all", all: "one", one: "off" };

const time = (seconds: number) => (Number.isFinite(seconds) ? `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}` : "0:00");
const has = (wanted: string, ...texts: string[]) => texts.some((text) => text.toLowerCase().includes(wanted));

function Cover({ src, icon = "Music", className }: { src?: string; icon?: string; className: string }) {
  return (
    <span className={`music-cover ${className}`}>
      {src ? <img src={src} alt="" className="h-full w-full object-cover" draggable={false} /> : <Icon name={icon} size={18} />}
    </span>
  );
}

function Range({ label, value, max, onChange, text, className }: { label: string; value: number; max: number; onChange: (value: number) => void; text: string; className?: string }) {
  return (
    <input
      type="range"
      aria-label={label}
      aria-valuetext={text}
      min={0}
      max={max}
      step={max / 200}
      value={Math.min(value, max)}
      onChange={(event) => onChange(Number(event.target.value))}
      className={`music-range ${className ?? ""}`}
      style={{ "--fill": `${(value / max) * 100}%` } as React.CSSProperties}
    />
  );
}

/** Music: the albums and playlists from the CMS, played as 30 second previews from Deezer. */
export default function Music({ isMobile = false, openList, turn }: {
  isMobile?: boolean;
  /** The playlist to open on. */
  openList?: string;
  /** Changes when it is opened again, so an open window goes to the playlist without stopping the song. */
  turn?: number;
}) {
  const { volume: siteVolume } = useTheme();
  const { albums: records, playlists } = useMusicLibrary();
  const audioRef = useRef<HTMLAudioElement>(null);
  useExclusiveAudio(audioRef);

  // What is on screen. Undefined is loading, null is no answer.
  const [albums, setAlbums] = useState<Collection[] | null | undefined>(undefined);
  const [lists, setLists] = useState<Record<string, Collection | null>>({});
  const [attempt, setAttempt] = useState(0);
  const [place, setPlace] = useState(openList ?? "albums");
  const [albumId, setAlbumId] = useState<string | null>(null);
  const [levelOpen, setLevelOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");

  // What is playing. The queue stays as it was started, whatever is opened next.
  const [queue, setQueue] = useState<Collection | null>(null);
  const [song, setSong] = useState<Song | null>(null);
  const [playing, setPlaying] = useState(false);
  const [finding, setFinding] = useState(false);
  const [position, setPosition] = useState(0);
  const [length, setLength] = useState(0);
  const [level, setLevel] = useState(0.7);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<Repeat>("off");
  const request = useRef(0);

  useEffect(() => {
    let cancelled = false;
    void Promise.all(records.map(loadAlbum)).then((found) => {
      if (cancelled) return;
      const loaded = found.flatMap((album, index) =>
        album ? [{ id: `album-${records[index].id}`, title: records[index].title, detail: [album.genre, album.year].filter(Boolean).join(" · "), artist: records[index].artist || album.artist, cover: album.cover, songs: album.songs }] : []
      );
      setAlbums(loaded.length > 0 ? loaded : null);
    });
    return () => {
      cancelled = true;
    };
  }, [attempt, records]);

  // All of them at once: the sidebar shows their covers.
  useEffect(() => {
    let cancelled = false;
    for (const item of playlists) {
      void loadPlaylist(item).then((found) => {
        if (cancelled) return;
        const loaded = found && { id: item.id, title: item.name, detail: `${found.songs.length} song${found.songs.length === 1 ? "" : "s"}`, artist: "", cover: found.cover, songs: found.songs };
        setLists((current) => ({ ...current, [item.id]: loaded }));
      });
    }
    return () => {
      cancelled = true;
    };
  }, [attempt, playlists]);
  const playlist = playlists.find((item) => item.id === place);
  const listLoaded = playlist ? playlist.id in lists : true;

  useEffect(() => {
    // The player's own level, under the one in the settings.
    if (audioRef.current) audioRef.current.volume = level * siteVolume;
  }, [level, siteVolume]);

  const count = (total: number, word: string) => `${total} ${word}${total === 1 ? "" : "s"}`;

  const play = useCallback(async (next: Song, from: Collection) => {
    const audio = audioRef.current;
    if (!audio) return;
    const id = ++request.current;
    audio.pause();
    setQueue(from);
    setSong(next);
    setPosition(0);
    setLength(0);
    let source = readyPreview(next);
    if (!source) {
      setFinding(true);
      source = await fetchSongPreview(next);
      // Another song was picked meanwhile.
      if (id !== request.current) return;
      setFinding(false);
    }
    if (!source) return;
    audio.src = source;
    await audio.play().catch(() => setPlaying(false));
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio || !song) return;
    if (!audio.paused) audio.pause();
    else if (audio.src) void audio.play().catch(() => setPlaying(false));
  };

  const step = (by: number, ended = false) => {
    if (!queue || !song) return;
    const at = queue.songs.findIndex((item) => item.id === song.id);
    const last = queue.songs.length - 1;
    if (ended && repeat === "one") return void play(song, queue);
    if (shuffle && last > 0) {
      const pick = Math.floor(Math.random() * last);
      return void play(queue.songs[pick >= at ? pick + 1 : pick], queue);
    }
    const next = at + by;
    if (next >= 0 && next <= last) void play(queue.songs[next], queue);
    else if (repeat === "all") void play(queue.songs[next < 0 ? last : 0], queue);
  };

  const go = (id: string) => {
    setPlace(id);
    setAlbumId(null);
    setQuery("");
    setSearching(false);
  };

  const [shownTurn, setShownTurn] = useState(turn);
  if (turn !== shownTurn) {
    setShownTurn(turn);
    if (openList) go(openList);
  }

  const wanted = query.trim().toLowerCase();
  const collection = playlist ? lists[playlist.id] : albums?.find((album) => album.id === albumId);

  // Previews at hand start at once, which Safari insists on.
  const opened = collection?.songs;
  useEffect(() => (opened ? warmPreviews(opened.slice(0, 30)) : undefined), [opened]);

  const shownAlbums = albums?.filter((album) => !wanted || has(wanted, album.title, album.artist, ...album.songs.map((item) => item.title)));
  const shownSongs = collection?.songs.filter((item) => !wanted || has(wanted, item.title, item.artist, item.album ?? ""));
  const loading = playlist ? !listLoaded : albums === undefined;
  const failed = playlist ? lists[playlist.id] === null : albums === null;

  const shuffleAll = (from: Collection) => {
    setShuffle(true);
    void play(from.songs[Math.floor(Math.random() * from.songs.length)], from);
  };

  const retry = () => {
    if (playlist) setLists((current) => Object.fromEntries(Object.entries(current).filter(([, list]) => list)));
    else setAlbums(undefined);
    setAttempt(attempt + 1);
  };

  const field = (
    <label className="music-search">
      <Icon name="Search" size={14} />
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          setQuery("");
          setSearching(false);
        }}
        autoFocus={isMobile}
        aria-label={collection ? `Search ${collection.title}` : "Search albums"}
        placeholder={playlist ? "Find in Playlist" : collection ? "Find in Album" : "Find an Album"}
        className="glass-field min-w-0 flex-1 text-[16px] sm:text-[13px]"
      />
      {isMobile && <button type="button" aria-label="Close search" onClick={() => { setQuery(""); setSearching(false); }}><Icon name="X" size={14} /></button>}
    </label>
  );

  return (
    <SidebarWindow
      label="Music library"
      title={collection?.title ?? playlist?.name ?? "Albums"}
      subtitle={loading || failed ? undefined : playlist ? count(collection?.songs.length ?? 0, "song") : count(albums?.length ?? 0, "album")}
      hideTitle={Boolean(collection)}
      leading={
        collection && !playlist && !(isMobile && searching) ? (
          <button type="button" className="music-round" aria-label="Back to Albums" onClick={() => { setAlbumId(null); setQuery(""); }}><Icon name="ChevronLeft" size={19} /></button>
        ) : undefined
      }
      actions={isMobile && !searching ? <button type="button" className="music-round ml-auto" aria-label="Search" onClick={() => setSearching(true)}><Icon name="Search" size={17} /></button> : field}
      sidebar={
        <>
          <h3 className="px-2.5 pb-1 pt-2 text-[11px] font-semibold" style={{ color: "var(--text-tertiary)" }}>Library</h3>
          <SidebarRow icon="Disc" label="Albums" active={!playlist} onClick={() => go("albums")} />
          <h3 className="px-2.5 pb-1 pt-4 text-[11px] font-semibold" style={{ color: "var(--text-tertiary)" }}>Playlists</h3>
          {playlists.map((item) => <SidebarRow key={item.id} icon="ListMusic" image={lists[item.id]?.cover} label={item.name} active={item.id === place} onClick={() => go(item.id)} />)}
        </>
      }
    >
      <div className="music relative h-full">
        <div key={collection?.id ?? place} className="h-full overflow-auto px-8 pb-[92px] max-sm:px-4">
          {loading ? (
            <p role="status" className="flex h-full items-center justify-center text-[13px]" style={{ color: "var(--text-secondary)" }}>Loading…</p>
          ) : failed ? (
            <div role="status" className="flex h-full flex-col items-center justify-center gap-3 text-[13px]">
              <p>Deezer didn&apos;t answer.</p>
              <button type="button" onClick={retry} className="h-9 rounded-full px-5 font-semibold" style={{ background: "var(--accent-fill)", color: "var(--accent-on)" }}>Try again</button>
            </div>
          ) : collection ? (
            <>
              <div className="flex gap-8 pb-7 pt-1 max-sm:gap-4 max-sm:pb-5">
                <Cover src={collection.cover} icon={playlist ? "ListMusic" : undefined} className="music-hero" />
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 py-1 sm:pt-9">
                  <div>
                    <h3 className="text-[26px] font-bold leading-[1.15] tracking-[-0.02em] max-sm:text-[18px]">{collection.title}</h3>
                    {collection.artist && <p className="music-tint text-[24px] leading-[1.25] tracking-[-0.02em] max-sm:text-[16px]">{collection.artist}</p>}
                    <p className="mt-1.5 text-[12px] font-medium" style={{ color: "var(--text-tertiary)" }}>{collection.detail}</p>
                  </div>
                  <div className="flex flex-wrap gap-2.5 max-sm:gap-2">
                    <button type="button" disabled={collection.songs.length === 0} onClick={() => void play(collection.songs[0], collection)} className="music-action"><Icon name="Play" size={13} className="fill-current" />Play</button>
                    <button type="button" disabled={collection.songs.length === 0} onClick={() => shuffleAll(collection)} className="music-action"><Icon name="Shuffle" size={14} />Shuffle</button>
                  </div>
                </div>
              </div>
              {playlist && (
                <div aria-hidden className="music-columns">
                  <span className="flex-1">Song</span>
                  <span className="music-artist">Artist</span>
                  <span className="w-10 text-right">Time</span>
                </div>
              )}
              <ol aria-label="Songs" className="music-songs">
                {shownSongs?.map((item) => {
                  const current = song?.id === item.id;
                  const state = current && <Icon name={finding ? "Loader" : playing ? "Pause" : "Play"} size={14} className={finding ? "animate-spin" : "fill-current"} />;
                  return (
                    <li key={item.id}>
                      <button type="button" aria-current={current || undefined} aria-label={`${current && playing ? "Pause" : "Play"} ${item.title}${item.artist ? ` by ${item.artist}` : ""}`} onClick={() => (current ? toggle() : void play(item, collection))} className="music-song">
                        {playlist ? (
                          <span className="relative flex-shrink-0">
                            <Cover src={item.cover} className="size-10" />
                            {state && <span className="absolute inset-0 flex items-center justify-center rounded-[6px] bg-black/50 text-white">{state}</span>}
                          </span>
                        ) : (
                          <span className="flex w-6 flex-shrink-0 justify-center tabular-nums" style={{ color: current ? undefined : "var(--text-tertiary)" }}>{state || item.track}</span>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="music-song-title block truncate">{item.title}</span>
                          {playlist && (
                            <span className="block truncate text-[12px]" style={{ color: "var(--text-tertiary)" }}>
                              <span className="max-sm:hidden">{item.album}</span>
                              <span className="sm:hidden">{item.artist}</span>
                            </span>
                          )}
                        </span>
                        {playlist && <span className="music-artist truncate" style={{ color: "var(--text-tertiary)" }}>{item.artist}</span>}
                        <span className="w-10 flex-shrink-0 text-right tabular-nums" style={{ color: "var(--text-tertiary)" }}>{item.duration}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </>
          ) : (
            <ul aria-label="Albums" className="music-albums">
              {shownAlbums?.map((album) => (
                <li key={album.id}>
                  <button type="button" onClick={() => { setAlbumId(album.id); setQuery(""); setSearching(false); }} className="group block w-full text-left">
                    <Cover src={album.cover} className="aspect-square w-full transition-transform duration-200 group-hover:-translate-y-0.5" />
                    <span className="mt-2 block truncate text-[13px] font-semibold">{album.title}</span>
                    <span className="block truncate text-[12px]" style={{ color: "var(--text-tertiary)" }}>{album.artist}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {wanted && !loading && !failed && (collection ? shownSongs : shownAlbums)?.length === 0 && <p role="status" className="py-10 text-center text-[13px]">Nothing here called “{query.trim()}”</p>}
        </div>

        <section aria-label="Player" className="music-player">
          <div className="flex flex-shrink-0 items-center max-sm:order-last">
            <button type="button" aria-label="Shuffle" aria-pressed={shuffle} onClick={() => setShuffle(!shuffle)} className="music-button music-button-extra"><Icon name="Shuffle" size={14} /></button>
            <button type="button" aria-label="Previous song" disabled={!song} onClick={() => step(-1)} className="music-button music-button-extra"><Icon name="Rewind" size={18} className="fill-current" /></button>
            <button type="button" aria-label={playing ? "Pause" : "Play"} disabled={!song} onClick={toggle} className="music-button"><Icon name={playing ? "Pause" : "Play"} size={22} className="fill-current" /></button>
            <button type="button" aria-label="Next song" disabled={!song} onClick={() => step(1)} className="music-button"><Icon name="FastForward" size={18} className="fill-current" /></button>
            <button type="button" aria-label={`Repeat: ${repeat}`} aria-pressed={repeat !== "off"} onClick={() => setRepeat(NEXT_REPEAT[repeat])} className="music-button music-button-extra"><Icon name={repeat === "one" ? "Repeat1" : "Repeat"} size={14} /></button>
          </div>
          <div className="relative flex min-w-0 flex-1 items-center gap-2.5 self-stretch">
            <Cover src={song?.cover || queue?.cover} className="size-9" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold leading-[1.3]">{song?.title ?? "Not playing"}</p>
              <p className="truncate text-[12px] leading-[1.3]" style={{ color: "var(--text-secondary)" }}>
                {song ? [song.artist || queue?.artist, song.album || (queue?.artist ? queue.title : "")].filter(Boolean).join(" — ") : "Pick a song"}
              </p>
            </div>
            <Range label="Position" value={position} max={length || 1} text={`${time(position)} of ${time(length)}`} onChange={(to) => { if (audioRef.current && length) audioRef.current.currentTime = to; }} className="music-seek" />
          </div>
          <div
            className="music-button-extra relative flex-shrink-0"
            onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setLevelOpen(false)}
            onKeyDown={(event) => {
              if (event.key !== "Escape" || !levelOpen) return;
              event.preventDefault();
              event.stopPropagation();
              setLevelOpen(false);
            }}
          >
            <button type="button" aria-label="Volume" aria-expanded={levelOpen} onClick={() => setLevelOpen(!levelOpen)} className="music-button"><Icon name={level === 0 ? "VolumeX" : level < 0.5 ? "Volume1" : "Volume2"} size={18} /></button>
            {levelOpen && <div className="music-level"><Range label="Volume level" value={level} max={1} text={`${Math.round(level * 100)}%`} onChange={setLevel} className="w-full" /></div>}
          </div>
        </section>
      </div>
      <audio
        ref={audioRef}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setLength(event.currentTarget.duration)}
        onEnded={() => step(1, true)}
      />
    </SidebarWindow>
  );
}
