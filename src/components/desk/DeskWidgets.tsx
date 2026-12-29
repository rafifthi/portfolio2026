"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Icon } from "@/components/Icon";
import { useTheme } from "@/components/ThemeProvider";
import { browserImageUrl, type CmsEntry, type GalleryImageData } from "@/lib/cms";
import { albumIds } from "@/lib/data";
import { fetchAlbumById } from "@/lib/deezer";
import { describeWeather, type JakartaWeather } from "@/lib/weather";

type LoadedAlbum = NonNullable<Awaited<ReturnType<typeof fetchAlbumById>>>;
type OpenSurface = (appId: string, origin?: DOMRect) => void;

const SLIDE_MS = 6000;

/** Stands in for a picture that isn't there. */
function EmptyArt({ image, label }: { image: string; label: string }) {
  return (
    <span className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[11px] font-medium">
      <img src={image} alt="" className="size-[84px]" draggable={false} />
      {label}
    </span>
  );
}

/** The first record on the shelf: its cover, with the track and its controls on top. Plays 30 second previews. */
function NowPlaying({ onOpen }: { onOpen: OpenSurface }) {
  const [album, setAlbum] = useState<LoadedAlbum | null>(null);
  const [track, setTrack] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Deezer turns requests away now and then: ask again shortly, then each minute until it answers.
  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    let wait = 3_000;
    const load = async () => {
      const found = await fetchAlbumById(albumIds[0]);
      if (cancelled) return;
      setAlbum(found);
      setFailed(!found);
      if (found) return;
      timer = window.setTimeout(load, wait);
      wait = 60_000;
    };
    void load();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const songs = album?.songs.filter((song) => song.audioUrl) ?? [];
  const song = songs[track];

  const play = (index: number) => {
    const audio = audioRef.current;
    if (!audio || !songs[index]) return;
    if (index !== track || !audio.src) audio.src = songs[index].audioUrl;
    setTrack(index);
    void audio.play().catch(() => setPlaying(false));
  };
  const next = () => play((track + 1) % songs.length);

  return (
    <section className="widget" aria-label="Now playing">
      <button type="button" className="widget-art" aria-label="Open my shelf" onClick={(event) => onOpen("shelf", event.currentTarget.getBoundingClientRect())}>
        {album && <img src={album.cover} alt="" className="h-full w-full object-cover" draggable={false} />}
        {failed && <EmptyArt image="/objects/shelf.webp" label="My Shelf" />}
      </button>
      {song && (
        <div className="now-playing">
          <p className="min-w-0 flex-1 text-[11px] leading-[1.25]">
            <span className="block truncate font-semibold">{song.title}</span>
            <span className="block truncate" style={{ color: "rgb(255 255 255 / 0.82)" }}>{song.artist || album?.artist}</span>
          </p>
          <button type="button" className="now-playing-button" aria-label={playing ? "Pause preview" : `Play a preview of ${song.title}`} onClick={() => (playing ? audioRef.current?.pause() : play(track))}>
            <Icon name={playing ? "Pause" : "Play"} size={11} className="fill-current" />
          </button>
          <button type="button" className="now-playing-button" aria-label="Next track" onClick={next}>
            <Icon name="FastForward" size={12} className="fill-current" />
          </button>
        </div>
      )}
      <audio ref={audioRef} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={next} />
    </section>
  );
}

/** The gallery, one picture at a time. It waits while pointed at or focused, and holds still under reduced motion. */
function PhotoSlides({ onOpen }: { onOpen: OpenSurface }) {
  const { motionPaused } = useTheme();
  const [photos, setPhotos] = useState<{ id: string; src: string }[]>([]);
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/content?type=gallery")
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: { entries?: CmsEntry<GalleryImageData>[] } | null) => {
        if (cancelled || !payload?.entries) return;
        // The tile is small: ask the image host for a small copy.
        setPhotos(
          payload.entries
            .filter((entry) => entry.data.src)
            .map((entry) => ({ id: entry.id, src: browserImageUrl(entry.data.src).replace("/f_auto,q_auto/", "/f_auto,q_auto,w_480/") }))
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const count = photos.length;
  useEffect(() => {
    if (count < 2 || held || motionPaused) return;
    const id = window.setInterval(() => setIndex((current) => current + 1), SLIDE_MS);
    return () => window.clearInterval(id);
  }, [count, held, motionPaused]);

  const photo = count > 0 ? photos[index % count] : null;
  // Fetched ahead, so the change never fades into an empty tile.
  const upcoming = count > 1 ? photos[(index + 1) % count].src : null;
  useEffect(() => {
    if (upcoming) new Image().src = upcoming;
  }, [upcoming]);

  return (
    <button
      type="button"
      className="widget"
      aria-label="Open Photos"
      onClick={(event) => onOpen("photos", event.currentTarget.getBoundingClientRect())}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <span className="widget-art">
        {photo ? (
          <AnimatePresence initial={false}>
            <motion.img
              key={photo.id}
              src={photo.src}
              alt=""
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: "easeInOut" }}
              onError={() => setPhotos((current) => current.filter((item) => item.id !== photo.id))}
            />
          </AnimatePresence>
        ) : (
          <EmptyArt image="/objects/camera.webp" label="Photos" />
        )}
      </span>
    </button>
  );
}

/** Jakarta now and the six hours after. Leads to the source, as its licence asks. */
function Weather() {
  const [weather, setWeather] = useState<JakartaWeather | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = () =>
      fetch("/api/weather")
        .then((response) => (response.ok ? response.json() : Promise.reject()))
        .then((found: JakartaWeather) => {
          if (cancelled) return;
          setWeather(found);
          setFailed(false);
        })
        .catch(() => !cancelled && setFailed(true));
    void load();
    const id = window.setInterval(load, 15 * 60 * 1000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  const now = weather && describeWeather(weather.code, weather.isDay);
  return (
    <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" title="Weather data by Open-Meteo.com" className="widget widget-wide">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-[13px] font-semibold">Jakarta</h2>
          <p className="mt-0.5 text-[36px] leading-none tracking-[-0.03em]">{weather ? `${weather.temperature}°` : "--°"}</p>
        </div>
        {weather && now ? (
          <div className="flex flex-col items-end text-right text-[12px] font-medium leading-[1.35]">
            <Icon name={now.icon} size={17} className="mb-1 fill-current" />
            <span>{now.label}</span>
            <span>{weather.low}° to {weather.high}°</span>
          </div>
        ) : (
          <p className="text-[12px]">{failed ? "Weather unavailable" : "Loading"}</p>
        )}
      </div>
      {weather && (
        <ol className="mt-3 flex justify-between text-center text-[11px] font-medium">
          {weather.hours.map((item) => {
            const sky = describeWeather(item.code, item.isDay);
            return (
              <li key={item.hour} className="flex w-9 flex-col items-center gap-1.5">
                <span style={{ color: "rgb(255 255 255 / 0.82)" }}>{item.hour}</span>
                <Icon name={sky.icon} size={16} className="fill-current" />
                <span className="sr-only">{sky.label}</span>
                <span>{item.temperature}°</span>
              </li>
            );
          })}
        </ol>
      )}
    </a>
  );
}

/** The column at the top right: the weather, what is playing and the photos, sized like Mac widgets. */
export default function DeskWidgets({ onOpen }: { onOpen: OpenSurface }) {
  return (
    <aside aria-label="Widgets" className="absolute right-4 top-[50px] z-20 hidden w-[336px] grid-cols-2 gap-3 lg:grid">
      <Weather />
      <NowPlaying onOpen={onOpen} />
      <PhotoSlides onOpen={onOpen} />
    </aside>
  );
}
