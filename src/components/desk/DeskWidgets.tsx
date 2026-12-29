"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { useTheme } from "@/components/ThemeProvider";
import { albumIds } from "@/lib/data";
import { fetchAlbumById } from "@/lib/deezer";
import { useXp } from "@/lib/xp";

type LoadedAlbum = NonNullable<Awaited<ReturnType<typeof fetchAlbumById>>>;

const MODES = [
  { id: "day", label: "Day", swatch: "linear-gradient(160deg, #fbf8f1, #d3cbbb)" },
  { id: "night", label: "Night", swatch: "linear-gradient(160deg, #4a4239, #0f0f10)" },
] as const;

/** One record from the shelf, with a 30 second preview of its opening tracks. */
function OnRepeat({ onOpenShelf }: { onOpenShelf: () => void }) {
  const [album, setAlbum] = useState<LoadedAlbum | null>(null);
  const [track, setTrack] = useState(0);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchAlbumById(albumIds[0]).then((found) => !cancelled && setAlbum(found));
    return () => {
      cancelled = true;
    };
  }, []);

  if (!album || album.songs.length === 0) return null;
  const songs = album.songs.slice(0, 4);

  const play = (index: number) => {
    const audio = audioRef.current;
    if (!audio || !songs[index]?.audioUrl) return;
    if (index === track && playing) return audio.pause();
    if (index !== track || !audio.src) audio.src = songs[index].audioUrl;
    setTrack(index);
    void audio.play().catch(() => setPlaying(false));
  };

  return (
    <section className="desk-widget p-[13px]" aria-label="On repeat">
      <h2 className="widget-label">On repeat</h2>
      <div className="mt-2 rounded-xl bg-[#1d1c1a] p-3 text-[#f4f0e8]">
        <div className="flex gap-3">
          <img src={album.cover} alt="" className="size-[82px] flex-shrink-0 rounded-md object-cover" draggable={false} />
          <ol className="min-w-0 flex-1">
            {songs.map((song, index) => (
              <li key={song.id}>
                <button type="button" onClick={() => play(index)} className="flex h-[21px] w-full items-center gap-2 text-left text-[11px]" aria-label={`Play a preview of ${song.title}`}>
                  <span className="w-2 opacity-55">{index + 1}</span>
                  <span className={`truncate ${index === track && playing ? "font-semibold text-[#ff9a5c]" : ""}`}>{song.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-3">
          <p className="min-w-0 text-[12px] leading-tight">
            <span className="block truncate font-medium">{album.title}</span>
            <span className="block truncate text-[11px] opacity-65">{album.artist}</span>
          </p>
          <button type="button" onClick={() => play(track)} aria-label={playing ? "Pause preview" : "Play preview"} className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-full bg-[#f4f0e8] text-[#1d1c1a]">
            <Icon name={playing ? "Pause" : "Play"} size={13} />
          </button>
        </div>
        <audio ref={audioRef} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
      </div>
      <button type="button" onClick={onOpenShelf} className="mt-1.5 text-[10px] opacity-70 hover:underline">
        open my shelf →
      </button>
    </section>
  );
}

/** The column at the top right: light, local time, progress and a record. */
export default function DeskWidgets({ time, onOpenShelf }: { time: string; onOpenShelf: () => void }) {
  const { mode, setMode } = useTheme();
  const { xp, level, progress, toNext } = useXp();
  return (
    <aside aria-label="Widgets" className="absolute right-3.5 top-12 z-20 hidden w-[300px] flex-col gap-3 lg:flex">
      <div className="desk-widget flex h-11 items-center justify-between px-[13px]">
        <h2 className="widget-label">Choose the light</h2>
        <div className="flex gap-1.5">
          {MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              aria-label={item.label}
              aria-pressed={mode === item.id}
              title={item.label}
              className="size-[26px] rounded-full"
              style={{ background: item.swatch, boxShadow: mode === item.id ? "0 0 0 2px var(--signal)" : "0 0 0 1px rgb(120 110 95 / 0.5)" }}
            />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <section className="desk-widget flex h-[130px] flex-col justify-between p-[11px]">
          <h2 className="text-[11px] font-bold">Jakarta</h2>
          <p className="text-[34px] font-bold leading-none tracking-[-0.03em]">
            <time suppressHydrationWarning>{time || "--:--"}</time>
          </p>
          <p className="text-[10.5px]" style={{ color: "var(--text-secondary)" }}>GMT+7</p>
        </section>
        <section className="desk-widget flex h-[130px] flex-col justify-between p-[11px]">
          <h2 className="text-[11px] font-bold">Your level</h2>
          <p className="text-[34px] font-bold leading-none tracking-[-0.03em]">{level}</p>
          <div>
            <div className="h-1 overflow-hidden rounded-full" style={{ background: "color-mix(in srgb, var(--paper) 14%, transparent)" }}>
              <div className="h-full rounded-full" style={{ width: `${Math.round(progress * 100)}%`, background: "var(--signal)" }} />
            </div>
            <p className="mt-1.5 text-[10.5px]" style={{ color: "var(--text-secondary)" }}>{toNext > 0 ? `${toNext} XP to go` : `${xp} XP`}</p>
          </div>
        </section>
      </div>
      <OnRepeat onOpenShelf={onOpenShelf} />
    </aside>
  );
}
