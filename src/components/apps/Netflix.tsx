"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Icon } from "@/components/Icon";
import { FieldRow, ImagePlaceholder, TermBox } from "@/components/term/Term";
import { playOpen } from "@/lib/sound";
import { NetflixTitle, backdropUrl, netflixMovies, netflixSeries, posterUrl } from "@/lib/netflix-data";

/*
 * The Watchlist: Rafif's films and series as an original app in the site's own
 * system. It reads every colour from the surface's tokens.
 */

const LABEL = "text-[13px] font-medium";

function TitleImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [errored, setErrored] = useState(false);
  if (errored) return <ImagePlaceholder label={alt} className={className} />;
  return (
    <img src={src} alt={alt} className={className} draggable={false} loading="lazy" onError={() => setErrored(true)} />
  );
}

/** A text button in the panel's control style. */
function Control({ icon, children, onClick, label }: { icon: string; children?: React.ReactNode; onClick?: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`flex h-8 items-center gap-1.5 rounded-[7px] bg-white/12 px-3 transition-colors hover:bg-white/20 ${LABEL}`}
    >
      <Icon name={icon} size={14} />
      {children}
    </button>
  );
}

/** The opening feature: the first film, framed, with its line and two controls. */
function Feature({ title, onMore, onPlay }: { title: NetflixTitle; onMore: () => void; onPlay: () => void }) {
  return (
    <section className="px-4 pt-5 sm:px-6">
      <div className="overflow-hidden rounded-[10px]">
        <TitleImage src={backdropUrl(title.backdrop, "w1280")} alt={title.title} className="aspect-[21/9] w-full object-cover" />
      </div>
      <h2 className="mt-4 font-display text-[clamp(1.5rem,3.4vw,2.25rem)] font-semibold leading-[1.1] tracking-[-0.02em]">{title.title}</h2>
      <p className={`mt-1 ${LABEL}`} style={{ color: "var(--text-tertiary)" }}>
        Featured · {title.kind === "movie" ? "Film" : "Series"} · {title.year}
      </p>
      <p className="mt-2 max-w-[38rem] text-[15px] leading-[1.55]" style={{ color: "var(--text-secondary)" }}>
        {title.description}
      </p>
      <div className="mt-4 flex gap-2">
        <Control icon="Play" onClick={onPlay}>
          Play
        </Control>
        <Control icon="Info" onClick={onMore}>
          Details
        </Control>
      </div>
    </section>
  );
}

/** A titled, scrolling row of posters. */
function Shelf({ label, titles, onSelect }: { label: string; titles: NetflixTitle[]; onSelect: (t: NetflixTitle) => void }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => rowRef.current?.scrollBy({ left: dir * rowRef.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div className="px-4 pt-7 sm:px-6">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-[15px] font-semibold">{label}</h2>
        <div className="flex">
          <button type="button" onClick={() => scroll(-1)} aria-label={`Scroll ${label} left`} className="ink-control flex size-7 items-center justify-center">
            <Icon name="ChevronLeft" size={14} />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label={`Scroll ${label} right`} className="ink-control flex size-7 items-center justify-center">
            <Icon name="ChevronRight" size={14} />
          </button>
        </div>
      </div>
        <div ref={rowRef} className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto scroll-smooth px-4 pt-1.5 sm:-mx-6 sm:px-6">
          {titles.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelect(t)}
              className="group w-[104px] flex-shrink-0 text-left outline-none sm:w-[120px]"
              aria-label={`${t.title}, ${t.year}. Open details`}
            >
              <span className="block overflow-hidden rounded-md transition-transform duration-300 ease-out group-hover:-translate-y-1 group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-2">
                <TitleImage src={posterUrl(t.poster)} alt={t.title} className="aspect-[2/3] w-full object-cover" />
              </span>
              <span className="mt-2 block truncate text-[13px] font-medium">{t.title}</span>
            </button>
          ))}
        </div>
    </div>
  );
}

/** Details: a window of its own over the page, in the same panel style as every window. */
function DetailModal({ title, isMobile, onClose, onPlay }: { title: NetflixTitle; isMobile: boolean; onClose: () => void; onPlay: () => void }) {
  useEffect(() => playOpen(), []);

  // HomeClient closes the topmost window on Escape; take Escape first so only this closes.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, [onClose]);

  if (typeof document === "undefined") return null;

  const panel = (
    <motion.section
      role="dialog"
      aria-modal="true"
      aria-label={title.title}
      data-tone="dark"
      className={`window-glass relative z-10 flex flex-col overflow-hidden ${isMobile ? "absolute inset-x-0 bottom-0 max-h-[92vh]" : "mx-4 max-h-[86vh] w-full max-w-[760px]"}`}
      initial={isMobile ? { y: "100%" } : { opacity: 0 }}
      animate={isMobile ? { y: 0 } : { opacity: 1 }}
      transition={{ type: "tween", duration: isMobile ? 0.28 : 0.12, ease: "easeOut" }}
    >
      {/* The standard title bar: controls left, title centred. */}
      <div className="panel-strip grid h-7 flex-shrink-0 grid-cols-[1fr_minmax(0,max-content)_1fr] items-center">
        <div className="strip-controls flex items-center justify-self-start">
          <button type="button" onClick={onClose} aria-label="Close details" className="strip-btn strip-close ink-control flex h-7 w-8 items-center justify-center">
            <Icon name="X" size={15} />
          </button>
        </div>
        <h2 className="strip-title min-w-0 truncate px-2 text-center">{title.title}</h2>
        <span aria-hidden />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto" style={{ background: "var(--bg-app)", color: "var(--text-primary)" }}>
        <TitleImage src={backdropUrl(title.backdrop, "w780")} alt={title.title} className="aspect-video w-full object-cover" />
        <div className="px-5 pb-6 pt-5 sm:px-7">
          <h3 className="font-display text-[clamp(1.5rem,3vw,2rem)] font-semibold leading-[1.1] tracking-[-0.02em]">{title.title}</h3>
          <div className="mt-4 flex gap-2">
            <Control icon="Play" onClick={onPlay}>
              Play
            </Control>
          </div>
          <p className="mt-4 max-w-[40rem] text-[15px] leading-[1.55]">{title.description}</p>
          <TermBox label="Details" className="mt-6">
            <dl className="text-[13px]">
              <FieldRow label="Year">{title.year}</FieldRow>
              <FieldRow label="Rating">{title.maturity}</FieldRow>
              <FieldRow label="Runtime">{title.duration}</FieldRow>
              <FieldRow label="Genres">{title.genres.join(", ")}</FieldRow>
              {title.creators?.length ? (
                <FieldRow label={title.kind === "movie" ? "Director" : "Creator"}>{title.creators.join(", ")}</FieldRow>
              ) : null}
              <FieldRow label="Cast">{title.cast.join(", ")}</FieldRow>
            </dl>
          </TermBox>
        </div>
      </div>
    </motion.section>
  );

  // Portalled to <body> so it centres on the screen, not inside the app window.
  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      <button type="button" aria-label="Close details" className="absolute inset-0 h-full w-full" style={{ background: "rgb(0 0 0 / 0.6)" }} onClick={onClose} />
      {panel}
    </div>,
    document.body,
  );
}

export default function Netflix({
  isMobile = false,
  netflixMovies: movies = netflixMovies,
  netflixSeries: series = netflixSeries,
  netflixMyList: myList = [],
}: {
  isMobile?: boolean;
  netflixMovies?: NetflixTitle[];
  netflixSeries?: NetflixTitle[];
  netflixMyList?: NetflixTitle[];
}) {
  const [selected, setSelected] = useState<NetflixTitle | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

  const handlePlay = () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast("This is a portfolio, not a streaming service 🍿");
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  };

  return (
    <div className="relative flex h-full min-h-0 flex-col overflow-hidden" style={{ background: "var(--bg-app)", color: "var(--text-primary)" }}>
      <div className="flex-1 overflow-y-auto overflow-x-hidden pb-8">
        {movies[0] && <Feature title={movies[0]} onMore={() => setSelected(movies[0])} onPlay={handlePlay} />}
        <Shelf label="Films" titles={movies} onSelect={setSelected} />
        <Shelf label="Series" titles={series} onSelect={setSelected} />
        {myList.length > 0 && <Shelf label="My list" titles={myList} onSelect={setSelected} />}
      </div>

      {selected && <DetailModal key={selected.id} title={selected} isMobile={isMobile} onClose={() => setSelected(null)} onPlay={handlePlay} />}

      {toast && (
        <div className="pointer-events-none absolute inset-x-0 bottom-6 z-50 flex justify-center" role="status">
          <p className={`whitespace-nowrap rounded-[10px] px-3.5 py-2 ${LABEL}`} style={{ background: "var(--bg-hover)", color: "var(--text-primary)" }}>
            {toast}
          </p>
        </div>
      )}
    </div>
  );
}
