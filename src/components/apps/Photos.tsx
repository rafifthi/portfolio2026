"use client";

import { useEffect, useMemo, useState } from "react";
import { ImagePlaceholder } from "@/components/term/Term";
import { Icon } from "@/components/Icon";
import { SidebarRow, SidebarWindow } from "@/components/desk/WindowChrome";
import { MobileBackHeader } from "@/components/mobile/MobileStack";
import { browserImageUrl, CmsEntry, GalleryImageData } from "@/lib/cms";
import { Photo } from "@/lib/types";

interface GalleryPhoto extends Photo {
  labels: string[];
  defaultFavorite: boolean;
}

const FAVORITES_STORAGE_KEY = "portfolio-photo-favorites";

/** A gallery picture: a pulsing tile until it has loaded, then it fades in. */
function PhotoTile({ item }: { item: GalleryPhoto }) {
  const [state, setState] = useState<"loading" | "ready" | "failed">(item.src ? "loading" : "failed");
  if (state === "failed") return <ImagePlaceholder label="Image unavailable" className="h-full w-full" />;
  return (
    <span className="relative block h-full w-full">
      {state === "loading" && <span aria-hidden className="skeleton-bar skeleton-pulse absolute inset-0" />}
      <img
        src={browserImageUrl(item.src)}
        alt={item.title || "Gallery photo"}
        // A picture already in the cache may have loaded before this could hear about it.
        ref={(image) => {
          if (image?.complete && image.naturalWidth) setState("ready");
        }}
        onLoad={() => setState("ready")}
        onError={() => setState("failed")}
        className={`relative h-full w-full object-cover transition-opacity duration-300 ${state === "ready" ? "opacity-100" : "opacity-0"}`}
        draggable={false}
      />
    </span>
  );
}

function FavoriteButton({ active, onClick, label, compact = false }: { active: boolean; onClick: () => void; label: string; compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      aria-label={label}
      aria-pressed={active}
      className={`${compact ? "p-2" : "p-2.5"} rounded-full shadow-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2`}
      style={{
        background: active ? "var(--bg-app)" : "rgba(15, 18, 24, 0.66)",
        color: active ? "#e64c68" : "rgba(248, 248, 248, 0.88)",
        outlineColor: "var(--accent)",
      }}
    >
      <Icon name="Heart" size={compact ? 15 : 17} className={active ? "fill-current" : ""} />
    </button>
  );
}

function GalleryGrid({
  items,
  isFavorite,
  toggleFavorite,
  selectPhoto,
  compact = false,
  status,
  favorites,
}: {
  items: GalleryPhoto[];
  isFavorite: (photo: GalleryPhoto) => boolean;
  toggleFavorite: (photo: GalleryPhoto) => void;
  selectPhoto: (id: string) => void;
  compact?: boolean;
  status: "loading" | "ready" | "failed";
  favorites: boolean;
}) {
  const grid = `grid ${compact ? "grid-cols-3 gap-1" : "grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4"}`;

  if (status === "loading") {
    return (
      <div role="status" aria-label="Loading photos" className={grid}>
        {[0, 1, 2, 3].map((tile) => <span key={tile} className="skeleton-bar skeleton-pulse aspect-square" style={{ borderRadius: 10 }} />)}
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center" style={{ color: "var(--text-tertiary)" }}>
        <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ background: "var(--bg-card)" }}>
          <Icon name="Images" size={22} />
        </div>
        <div className="mt-3 text-sm font-medium" style={{ color: "var(--text-secondary)" }}>{status === "failed" ? "Photos aren't loading right now" : "No photos here yet"}</div>
        <div className="mt-1 max-w-60 text-xs leading-5">{status === "failed" ? "Try opening Photos again in a moment." : favorites ? "Tap the heart on a photo to keep it in Favorites." : "New ones will show up here."}</div>
      </div>
    );
  }

  return (
    <div className={grid}>
      {items.map((photo) => {
        const favorite = isFavorite(photo);
        return (
          <article key={photo.id} className="group relative aspect-square overflow-hidden rounded-[10px]" style={{ background: "var(--bg-card)" }}>
            <button type="button" onClick={() => selectPhoto(photo.id)} className="h-full w-full focus-visible:outline-2 focus-visible:outline-offset-[-2px]" style={{ outlineColor: "var(--accent)" }} aria-label={`Open ${photo.title || "photo"}`}>
              <PhotoTile item={photo} />
              {(photo.title || photo.labels.length > 0) && (
                <div className={`absolute inset-x-0 bottom-0 bg-black/65 text-left text-white transition-opacity ${compact ? "p-1.5 opacity-0 group-hover:opacity-100" : "p-2.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"}`}>
                  {photo.title && <div className="truncate text-xs font-medium">{photo.title}</div>}
                  {photo.labels.length > 0 && <div className="mt-0.5 truncate text-[10px] text-white/65">{photo.labels.join(" · ")}</div>}
                </div>
              )}
            </button>
            <div className={`absolute right-1.5 top-1.5 transition-opacity ${favorite ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"}`}>
              <FavoriteButton
                active={favorite}
                onClick={() => toggleFavorite(photo)}
                label={favorite ? "Remove from favorites" : "Add to favorites"}
                compact
              />
            </div>
          </article>
        );
      })}
    </div>
  );
}

function PhotoDetail({
  photo,
  favorite,
  toggleFavorite,
  close,
  mobile = false,
}: {
  photo: GalleryPhoto;
  favorite: boolean;
  toggleFavorite: () => void;
  close: () => void;
  mobile?: boolean;
}) {
  return (
    <>
      {mobile ? (
        <MobileBackHeader label="Photos" onBack={close} />
      ) : (
        <button type="button" onClick={close} aria-label="Close photo" className="absolute right-4 top-3 z-10 rounded-full p-2 transition-colors" style={{ background: "var(--bg-hover)", color: "var(--text-primary)" }}>
          <Icon name="X" size={18} />
        </button>
      )}
      <div className={`flex flex-1 flex-col items-center justify-center ${mobile ? "p-5" : "p-8"}`} style={{ background: "var(--bg-base)" }}>
        <div className={`relative w-full overflow-hidden rounded-[10px] ${mobile ? "max-w-sm aspect-square" : "max-w-lg aspect-square"}`}>
          <PhotoTile key={photo.id} item={photo} />
          <div className="absolute right-3 top-3">
            <FavoriteButton active={favorite} onClick={toggleFavorite} label={favorite ? "Remove from favorites" : "Add to favorites"} />
          </div>
        </div>
        {(photo.title || photo.date || photo.labels.length > 0) && (
          <div className="mt-4 text-center">
            {photo.title && <div className="text-base font-medium" style={{ color: "var(--text-primary)" }}>{photo.title}</div>}
            {photo.date && <div className="mt-0.5 text-xs" style={{ color: "var(--text-tertiary)" }}>{photo.date}</div>}
            {photo.labels.length > 0 && (
              <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                {photo.labels.map((label) => <span key={label} className="rounded-md px-2 py-1 text-[11px]" style={{ background: "var(--bg-card)", color: "var(--text-secondary)" }}>{label}</span>)}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

function LibraryNav({
  activeView,
  labels,
  counts,
  selectView,
}: {
  activeView: string;
  labels: string[];
  /** Left out until the photos are in. */
  counts: Partial<Record<string, number>>;
  selectView: (view: string) => void;
}) {
  const heading = "px-2.5 pb-1 pt-2 text-[11px] font-semibold";
  return (
    <>
      <h3 className={heading} style={{ color: "var(--text-tertiary)" }}>Library</h3>
      <SidebarRow icon="Image" label="All Photos" count={counts.all} active={activeView === "all"} onClick={() => selectView("all")} />
      <SidebarRow icon="Heart" label="Favorites" count={counts.favorites} active={activeView === "favorites"} onClick={() => selectView("favorites")} />
      {labels.length > 0 && <h3 className={`${heading} mt-3`} style={{ color: "var(--text-tertiary)" }}>Albums</h3>}
      {labels.map((label) => (
        <SidebarRow key={label} icon="Folder" label={label} count={counts[`album:${label}`] || 0} active={activeView === `album:${label}`} onClick={() => selectView(`album:${label}`)} />
      ))}
    </>
  );
}

export default function Photos({ isMobile = false }: { isMobile?: boolean }) {
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [allPhotos, setAllPhotos] = useState<GalleryPhoto[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [activeView, setActiveView] = useState("all");
  const [favoriteOverrides, setFavoriteOverrides] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const stored = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (stored) {
        // Browser-local overrides let visitors use Favorites like a wishlist.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setFavoriteOverrides(JSON.parse(stored) as Record<string, boolean>);
      }
    } catch {
      localStorage.removeItem(FAVORITES_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/content?type=gallery", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error("Photos failed to load"))))
      .then((payload: { entries?: CmsEntry<GalleryImageData>[] }) => {
        if (cancelled) return;
        setAllPhotos(
          (payload.entries ?? []).map((entry) => ({
            id: entry.id,
            src: entry.data.src,
            title: entry.data.title?.trim() || "",
            date: entry.data.date || "",
            labels: Array.from(new Set((entry.data.labels || []).filter(Boolean))),
            defaultFavorite: Boolean(entry.data.favorite),
          }))
        );
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("failed");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const isFavorite = (photo: GalleryPhoto) => favoriteOverrides[photo.id] ?? photo.defaultFavorite;
  const toggleFavorite = (photo: GalleryPhoto) => {
    setFavoriteOverrides((current) => {
      const active = current[photo.id] ?? photo.defaultFavorite;
      const next = { ...current, [photo.id]: !active };
      try {
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const labels = useMemo(
    () => Array.from(new Set(allPhotos.flatMap((photo) => photo.labels))).sort((a, b) => a.localeCompare(b)),
    [allPhotos]
  );
  const visiblePhotos = allPhotos.filter((photo) => {
    if (activeView === "favorites") return isFavorite(photo);
    if (activeView.startsWith("album:")) return photo.labels.includes(activeView.slice(6));
    return true;
  });
  const counts = Object.fromEntries([
    ["all", allPhotos.length],
    ["favorites", allPhotos.filter(isFavorite).length],
    ...labels.map((label) => [`album:${label}`, allPhotos.filter((photo) => photo.labels.includes(label)).length]),
  ]);
  const activeTitle = activeView === "favorites" ? "Favorites" : activeView.startsWith("album:") ? activeView.slice(6) : "All Photos";
  const photo = allPhotos.find((item) => item.id === selectedPhoto);
  const selectView = (view: string) => {
    setActiveView(view);
    setSelectedPhoto(null);
  };

  return (
    <SidebarWindow
      label="Photo library"
      title={activeTitle}
      subtitle={status === "loading" ? "Loading…" : status === "failed" ? undefined : `${visiblePhotos.length} ${visiblePhotos.length === 1 ? "photo" : "photos"}`}
      sidebar={<LibraryNav activeView={activeView} labels={labels} counts={status === "ready" ? counts : {}} selectView={selectView} />}
    >
      {photo && selectedPhoto ? (
        <div className="relative flex h-full flex-col">
          <PhotoDetail photo={photo} favorite={isFavorite(photo)} toggleFavorite={() => toggleFavorite(photo)} close={() => setSelectedPhoto(null)} mobile={isMobile} />
        </div>
      ) : (
        <div className="h-full overflow-auto px-5 pb-5 max-sm:px-2 max-sm:pb-2">
          <GalleryGrid items={visiblePhotos} isFavorite={isFavorite} toggleFavorite={toggleFavorite} selectPhoto={setSelectedPhoto} compact={isMobile} status={status} favorites={activeView === "favorites"} />
        </div>
      )}
    </SidebarWindow>
  );
}
