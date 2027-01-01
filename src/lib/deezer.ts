import type { MusicSong, Song } from "./types";

async function dz(path: string) {
  return fetch(`/api/deezer?path=${encodeURIComponent(path)}`);
}

const albumCache = new Map<string, {
  artist: string;
  title: string;
  year: string;
  genre: string;
  cover: string;
  songs: Song[];
} | null>();

const playlistCache = new Map<string, {
  title: string;
  cover: string;
  songs: Song[];
} | null>();

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function mapTrack(t: any): Song {
  return {
    id: `dz-${t.id}`,
    title: t.title_short || t.title,
    artist: t.artist?.name || "",
    duration: formatDuration(t.duration),
    track: t.track_position || 0,
    audioUrl: t.preview || "",
    album: t.album?.title || undefined,
    cover: t.album?.cover_big || t.album?.cover_medium || t.album?.cover || undefined,
  };
}

/** What the API says about a song, as far as it is used here. */
export interface DeezerTrack {
  id: number;
  title: string;
  title_short?: string;
  duration: number;
  preview?: string;
  artist?: { name: string };
  /** Everyone on it. Only a single track has them. */
  contributors?: { name: string }[];
  album?: { title: string; cover_big?: string };
}

/** A song from Deezer, as the CMS keeps it. Songs in an album take its name and cover. */
export function toMusicSong(track: DeezerTrack, album?: { title: string; cover: string }): MusicSong {
  return {
    deezerId: track.id,
    title: track.title_short || track.title,
    artist: track.contributors?.map((artist) => artist.name).join(", ") || track.artist?.name || "",
    album: album?.title ?? track.album?.title,
    cover: album?.cover ?? track.album?.cover_big,
    duration: formatDuration(track.duration),
  };
}

/** A song from the CMS, ready to list. */
export function fromMusicSong(song: MusicSong, index: number): Song {
  return { id: `dz-${song.deezerId}`, title: song.title, artist: song.artist, album: song.album, cover: song.cover, duration: song.duration, track: index + 1, audioUrl: "" };
}

/** Whether a preview link still works. Deezer writes the end of its life into it. */
function isFresh(url: string) {
  const end = url.match(/exp=(\d+)/);
  return Boolean(url) && (!end || Number(end[1]) * 1000 > Date.now() + 30_000);
}

const previews = new Map<string, string>();

/** The song's preview if it is at hand, so it can start inside the click itself. */
export function readyPreview(song: Song): string {
  return [song.audioUrl, previews.get(song.id) ?? ""].find(isFresh) ?? "";
}

/** The song's preview, asked for when it isn't at hand. Empty when Deezer has none. */
export async function fetchSongPreview(song: Song): Promise<string> {
  const ready = readyPreview(song);
  if (ready) return ready;
  try {
    const res = await dz(`track/${song.id.replace("dz-", "")}`);
    const data = (await res.json()) as Partial<DeezerTrack>;
    if (!data.preview) return "";
    previews.set(song.id, data.preview);
    return data.preview;
  } catch {
    return "";
  }
}

/** Fetches previews ahead, one at a time: Deezer refuses bursts. Returns how to stop. */
export function warmPreviews(songs: Song[]) {
  let stopped = false;
  void (async () => {
    for (const song of songs) {
      if (stopped) return;
      await fetchSongPreview(song);
    }
  })();
  return () => {
    stopped = true;
  };
}

export async function fetchPlaylistById(playlistId: number): Promise<{
  title: string;
  cover: string;
  songs: Song[];
} | null> {
  const cacheKey = `pl:${playlistId}`;
  const cached = playlistCache.get(cacheKey);
  if (cached) return cached;

  try {
    const res = await dz(`playlist/${playlistId}`);
    if (!res.ok) {
      playlistCache.set(cacheKey, null);
      return null;
    }
    const data = await res.json();
    // Deezer answers 200 for what it cannot find or will not give now.
    if (data.error) return null;
    const pl = {
      title: data.title || "",
      cover: data.picture_xl || data.picture_big || data.picture_medium || "",
      songs: (data.tracks?.data || []).map((t: any, i: number) =>
        mapTrack({ ...t, track_position: t.track_position || i + 1 })
      ),
    };
    playlistCache.set(cacheKey, pl);
    return pl;
  } catch {
    playlistCache.set(cacheKey, null);
    return null;
  }
}

export async function fetchAlbumById(deezerId: number): Promise<{
  artist: string;
  title: string;
  year: string;
  genre: string;
  cover: string;
  songs: Song[];
} | null> {
  const cacheKey = `id:${deezerId}`;
  const cached = albumCache.get(cacheKey);
  if (cached) return cached;

  try {
    const res = await dz(`album/${deezerId}`);
    if (!res.ok) {
      albumCache.set(cacheKey, null);
      return null;
    }
    const data = await res.json();
    // Deezer answers 200 for what it cannot find or will not give now.
    if (data.error) return null;
    const album: { artist: string; title: string; year: string; genre: string; cover: string; songs: Song[] } = {
      artist: data.artist?.name || "",
      title: data.title || "",
      year: data.release_date ? data.release_date.substring(0, 4) : "",
      genre: data.genres?.data?.[0]?.name || "",
      cover: data.cover_xl || data.cover_big || data.cover_medium || "",
      songs: (data.tracks?.data || []).map((t: any, i: number) => mapTrack({ ...t, track_position: t.track_position || i + 1 })),
    };
    albumCache.set(cacheKey, album);
    return album;
  } catch {
    albumCache.set(cacheKey, null);
    return null;
  }
}

