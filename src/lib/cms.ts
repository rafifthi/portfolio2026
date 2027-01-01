import type { MusicSong } from "./types";

export type CmsEntryType = "gallery" | "notes" | "about" | "wife" | "netflix" | "music";
export type CmsStatus = "draft" | "published";

export interface CmsEntry<TData = unknown> {
  id: string;
  type: CmsEntryType;
  slug: string;
  title: string;
  status: CmsStatus;
  sortOrder: number;
  data: TData;
  createdAt: string;
  updatedAt: string;
}

export interface CmsImageCrop {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CmsImageMetadata {
  publicId: string;
  originalUrl: string;
  version?: number;
  width: number;
  height: number;
  format?: string;
  bytes?: number;
  resourceType?: string;
  originalFilename?: string;
  crop?: CmsImageCrop;
}

export interface GalleryImageData {
  src: string;
  title?: string;
  date?: string;
  favorite?: boolean;
  labels?: string[];
  media?: CmsImageMetadata;
}

export interface NoteData {
  folder: string;
  title: string;
  content: string;
  date: string;
}

export interface DesktopIconData {
  label: string;
  image: string;
  x: number;
  y: number;
  width: number;
  icon?: string;
  color?: string;
  media?: CmsImageMetadata;
  /** Per-viewport home-icon position (percent). `x`/`y` above drive desktop
   *  (and tablet, scaled); `mobile` overrides the auto-scatter on phones. */
  mobile?: { x: number; y: number };
}

export interface AboutData {
  title: string;
  subtitle: string;
  body: string;
  tags: string[];
  photo: string;
  photoMedia?: CmsImageMetadata;
  finderIcon: string;
  finderIconMedia?: CmsImageMetadata;
  desktop: DesktopIconData;
}

export interface WifeData {
  name: string;
  description: string;
  photo: string;
  photoMedia?: CmsImageMetadata;
  finderIcon: string;
  finderIconMedia?: CmsImageMetadata;
  desktop: DesktopIconData;
}

export interface NetflixTitleData {
  kind: "movie" | "series";
  myList: boolean;
  year: number;
  maturity: string;
  duration: string;
  match: number;
  genres: string[];
  cast: string[];
  creators?: string[];
  description: string;
  poster: string;
  backdrop: string;
}

/** A record or a playlist. The entry's title is what the site calls it. */
export interface MusicData {
  kind: "album" | "playlist";
  /** Where an album came from, 0 for a playlist made here. */
  deezerId: number;
  artist?: string;
  genre?: string;
  year?: string;
  cover?: string;
  /** In the order they show. Without them the list follows Deezer. */
  songs?: MusicSong[];
}

export interface CmsEntryInput<TData = unknown> {
  type: CmsEntryType;
  slug: string;
  title: string;
  status: CmsStatus;
  sortOrder: number;
  data: TData;
}

export const CMS_TYPES: CmsEntryType[] = ["gallery", "notes", "about", "wife", "netflix", "music"];

/** Entry types that may only exist once — edited through their own module. */
export const SINGLETON_CMS_TYPES: CmsEntryType[] = ["about", "wife"];

export function isSingletonCmsType(type: CmsEntryType) {
  return SINGLETON_CMS_TYPES.includes(type);
}

export function isCmsEntryType(value: string | null): value is CmsEntryType {
  return CMS_TYPES.includes(value as CmsEntryType);
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function normalizeCmsEntryInput(
  body: Partial<CmsEntryInput>
): CmsEntryInput | null {
  const type = body.type;
  if (!type || !isCmsEntryType(type)) return null;
  const title = String(body.title ?? "").trim();
  if (!title) return null;

  return {
    type,
    title,
    slug: String(body.slug || slugify(title)).trim(),
    status: body.status === "published" ? "published" : "draft",
    sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
    data: body.data ?? {},
  };
}

export function browserImageUrl(value: string) {
  if (!value.includes("/image/upload/") || value.includes("/f_auto,q_auto/")) {
    return value;
  }

  return value.replace("/image/upload/", "/image/upload/f_auto,q_auto/");
}
