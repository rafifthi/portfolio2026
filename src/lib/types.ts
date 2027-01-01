export interface WindowState {
  id: string;
  appId: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  isMinimized: boolean;
  isMaximized: boolean;
}

export interface AppDefinition {
  id: string;
  name: string;
  icon: string;
  color: string;
  component: React.ComponentType<{ windowId: string; onClose: () => void }>;
}

export interface FinderItem {
  id: string;
  name: string;
  kind: string;
  icon: string;
  color: string;
  image?: string;
  target:
    | { type: "app"; appId: string }
    | { type: "link"; href: string };
}

export interface Note {
  id: string;
  folder: string;
  title: string;
  content: string;
  date: string;
}

export interface Photo {
  id: string;
  src: string;
  title: string;
  date: string;
}

export interface MailMessage {
  id: string;
  from: string;
  subject: string;
  preview: string;
  date: string;
  read: boolean;
}

export interface TerminalLine {
  id: string;
  type: "input" | "output" | "error";
  text: string;
}

export interface Album {
  id: string;
  deezerId: number;
  title: string;
  artist: string;
  year: string;
  color: string;
  cover: string;
  songs: Song[];
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  duration: string;
  track: number;
  audioUrl: string;
  /** The album's name, when the source gives it. */
  album?: string;
  /** The track's own album art, when the source gives it (playlist tracks do). */
  cover?: string;
}

/** A song as a list in the CMS keeps it. Its preview is looked up when it plays: Deezer's links last 15 minutes. */
export interface MusicSong {
  deezerId: number;
  title: string;
  artist: string;
  album?: string;
  cover?: string;
  duration: string;
}

export interface Playlist {
  id: string;
  name: string;
  /** Read from Deezer only while the list has no songs of its own. */
  deezerPlaylistId: number;
  songs?: MusicSong[];
}
