"use client";

import { createContext, useContext } from "react";
import type { CmsEntry, MusicData } from "./cms";
import { albums as defaultAlbums, playlists as defaultPlaylists } from "./data";
import { fetchAlbumById, fetchPlaylistById, fromMusicSong } from "./deezer";
import type { MusicSong, Playlist, Song } from "./types";

export interface Album {
  /** Deezer's id. */
  id: number;
  title: string;
  artist: string;
  genre?: string;
  year?: string;
  cover?: string;
  /** Read from Deezer only while the album has no songs of its own. */
  songs?: MusicSong[];
}

export interface MusicLibrary {
  albums: Album[];
  playlists: Playlist[];
}

/** The records and playlists from the CMS, each list falling back to the built-in one while it is empty. */
export function buildMusicLibrary(entries: CmsEntry<MusicData>[]): MusicLibrary {
  const ofKind = (kind: MusicData["kind"]) => entries.filter((entry) => entry.data.kind === kind && (entry.data.deezerId > 0 || entry.data.songs));
  const albums = ofKind("album").map(({ title, data }) => ({ id: data.deezerId, title, artist: data.artist ?? "", genre: data.genre, year: data.year, cover: data.cover, songs: data.songs }));
  const playlists = ofKind("playlist").map(({ slug, title, data }) => ({ id: slug, name: title, deezerPlaylistId: data.deezerId, songs: data.songs }));
  return {
    albums: albums.length > 0 ? albums : defaultAlbums,
    playlists: playlists.length > 0 ? playlists : defaultPlaylists,
  };
}

/** An album's cover and songs: its own, or Deezer's. Null when Deezer doesn't answer. */
export async function loadAlbum(album: Album): Promise<{ artist: string; genre: string; year: string; cover: string; songs: Song[] } | null> {
  if (!album.songs) return fetchAlbumById(album.id);
  return {
    artist: album.artist,
    genre: album.genre ?? "",
    year: album.year ?? "",
    cover: album.cover ?? "",
    songs: album.songs.map(fromMusicSong),
  };
}

/** A playlist's cover and songs: its own, or Deezer's. Null when Deezer doesn't answer. */
export async function loadPlaylist(playlist: Playlist): Promise<{ cover: string; songs: Song[] } | null> {
  if (!playlist.songs) return fetchPlaylistById(playlist.deezerPlaylistId);
  return { cover: playlist.songs[0]?.cover ?? "", songs: playlist.songs.map(fromMusicSong) };
}

const LibraryContext = createContext<MusicLibrary>({ albums: defaultAlbums, playlists: defaultPlaylists });

export const MusicLibraryProvider = LibraryContext.Provider;
export const useMusicLibrary = () => useContext(LibraryContext);
