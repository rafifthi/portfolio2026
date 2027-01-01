"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { fetchSongPreview, readyPreview, warmPreviews } from "@/lib/deezer";
import { useExclusiveAudio } from "@/lib/exclusive-audio";
import { loadPlaylist, useMusicLibrary } from "@/lib/music-library";
import type { Song } from "@/lib/types";

interface Player {
  /** Deezer did not answer. */
  failed: boolean;
  song: Song | null;
  playing: boolean;
  toggle: () => void;
  /** 1 for the next song, -1 for the one before. */
  skip: (by: number) => void;
}

const PlayerContext = createContext<Player>({ failed: false, song: null, playing: false, toggle: () => {}, skip: () => {} });

/** The first playlist in Music, in 30 second previews. The widget and the settings control the same player. */
export function NowPlayingProvider({ children }: { children: React.ReactNode }) {
  const [songs, setSongs] = useState<Song[]>([]);
  const [current, setCurrent] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const { volume } = useTheme();
  const playlist = useMusicLibrary().playlists[0];
  const audioRef = useRef<HTMLAudioElement>(null);
  /** The song in the audio element, and the one last asked for. */
  const loaded = useRef<string | null>(null);
  const asked = useRef(0);
  useExclusiveAudio(audioRef);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  // A list that follows Deezer can be turned away: ask again shortly, then each minute until it answers.
  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    let wait = 3_000;
    const load = async () => {
      const found = await loadPlaylist(playlist);
      if (cancelled) return;
      setSongs(found?.songs ?? []);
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
  }, [playlist]);

  const track = Math.max(0, songs.findIndex((song) => song.id === current));

  // This preview and the next at hand, so they start at once, which Safari insists on.
  useEffect(() => (songs.length > 0 ? warmPreviews([songs[track], songs[(track + 1) % songs.length]]) : undefined), [songs, track]);

  const play = async (index: number) => {
    const audio = audioRef.current;
    if (!audio || songs.length === 0) return;
    const turn = ++asked.current;
    // A song without a preview is passed over.
    for (let tried = 0; tried < songs.length; tried++) {
      const song = songs[(index + tried) % songs.length];
      setCurrent(song.id);
      if (loaded.current !== song.id) {
        const source = readyPreview(song) || (await fetchSongPreview(song));
        if (turn !== asked.current) return;
        if (!source) continue;
        audio.src = source;
        loaded.current = song.id;
      }
      return void audio.play().catch(() => setPlaying(false));
    }
  };
  const skip = (by: number) => void play((track + by + songs.length) % songs.length);
  const toggle = () => (playing ? audioRef.current?.pause() : void play(track));

  return (
    <PlayerContext.Provider value={{ failed, song: songs[track] ?? null, playing, toggle, skip }}>
      {children}
      <audio ref={audioRef} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => skip(1)} />
    </PlayerContext.Provider>
  );
}

export const useNowPlaying = () => useContext(PlayerContext);
