"use client";

import { createContext, useContext } from "react";
import type { CmsEntry, MusicData } from "./cms";
import { albums as defaultAlbums, playlists as defaultPlaylists } from "./data";
import type { Playlist } from "./types";

export interface Album {
  /** Deezer's id. */
  id: number;
  title: string;
  artist: string;
}

export interface MusicLibrary {
  albums: Album[];
  playlists: Playlist[];
}

/** The records and playlists from the CMS, each list falling back to the built-in one while it is empty. */
export function buildMusicLibrary(entries: CmsEntry<MusicData>[]): MusicLibrary {
  const ofKind = (kind: MusicData["kind"]) => entries.filter((entry) => entry.data.kind === kind && entry.data.deezerId > 0);
  const albums = ofKind("album").map((entry) => ({ id: entry.data.deezerId, title: entry.title, artist: entry.data.artist ?? "" }));
  const playlists = ofKind("playlist").map((entry) => ({ id: entry.slug, name: entry.title, deezerPlaylistId: entry.data.deezerId }));
  return {
    albums: albums.length > 0 ? albums : defaultAlbums,
    playlists: playlists.length > 0 ? playlists : defaultPlaylists,
  };
}

const LibraryContext = createContext<MusicLibrary>({ albums: defaultAlbums, playlists: defaultPlaylists });

export const MusicLibraryProvider = LibraryContext.Provider;
export const useMusicLibrary = () => useContext(LibraryContext);
