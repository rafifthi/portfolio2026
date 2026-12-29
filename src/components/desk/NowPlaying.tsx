"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { fetchAlbumById } from "@/lib/deezer";
import { useExclusiveAudio } from "@/lib/exclusive-audio";
import { useMusicLibrary } from "@/lib/music-library";

type LoadedAlbum = NonNullable<Awaited<ReturnType<typeof fetchAlbumById>>>;

interface Player {
  album: LoadedAlbum | null;
  /** Deezer did not answer. */
  failed: boolean;
  song: LoadedAlbum["songs"][number] | null;
  playing: boolean;
  toggle: () => void;
  /** 1 for the next track, -1 for the one before. */
  skip: (by: number) => void;
}

const PlayerContext = createContext<Player>({ album: null, failed: false, song: null, playing: false, toggle: () => {}, skip: () => {} });

/** The first record on the shelf, in 30 second previews. The widget and the settings control the same player. */
export function NowPlayingProvider({ children }: { children: React.ReactNode }) {
  const [album, setAlbum] = useState<LoadedAlbum | null>(null);
  const [track, setTrack] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const { volume } = useTheme();
  const firstAlbum = useMusicLibrary().albums[0].id;
  const audioRef = useRef<HTMLAudioElement>(null);
  useExclusiveAudio(audioRef);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  // Deezer turns requests away now and then: ask again shortly, then each minute until it answers.
  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    let wait = 3_000;
    const load = async () => {
      const found = await fetchAlbumById(firstAlbum);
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
  }, [firstAlbum]);

  const songs = album?.songs.filter((song) => song.audioUrl) ?? [];

  const play = (index: number) => {
    const audio = audioRef.current;
    if (!audio || !songs[index]) return;
    if (index !== track || !audio.src) audio.src = songs[index].audioUrl;
    setTrack(index);
    void audio.play().catch(() => setPlaying(false));
  };
  const skip = (by: number) => play((track + by + songs.length) % songs.length);
  const toggle = () => (playing ? audioRef.current?.pause() : play(track));

  return (
    <PlayerContext.Provider value={{ album, failed, song: songs[track] ?? null, playing, toggle, skip }}>
      {children}
      <audio ref={audioRef} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => skip(1)} />
    </PlayerContext.Provider>
  );
}

export const useNowPlaying = () => useContext(PlayerContext);
