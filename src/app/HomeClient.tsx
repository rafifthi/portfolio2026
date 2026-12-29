"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { useTheme } from "@/components/ThemeProvider";
import Desk from "@/components/desk/Desk";
import Surface from "@/components/desk/Surface";
import Tour from "@/components/desk/Tour";
import WorkShelf from "@/components/desk/WorkShelf";
import CaseLock from "@/components/case/CaseLock";
import AboutRafif from "@/components/apps/AboutRafif";
import SayHi from "@/components/apps/SayHi";
import CV from "@/components/apps/CV";
import Music from "@/components/apps/Music";
import MyShelf from "@/components/apps/MyShelf";
import Netflix from "@/components/apps/Netflix";
import Notes from "@/components/apps/Notes";
import Photos from "@/components/apps/Photos";
import Readme from "@/components/apps/Readme";
import Wife from "@/components/apps/Wife";
import type { AboutData, CmsEntry, NetflixTitleData, NoteData, WifeData } from "@/lib/cms";
import { deskObjects, LEGACY_VIEWS, type DeskObjectData, type ShelfGroup } from "@/lib/desk";
import { buildNetflixLists } from "@/lib/netflix-data";
import { playOpen } from "@/lib/sound";
import { fallbackAboutData, fallbackWifeData } from "@/lib/profile-content";

// three.js + WebGL: client-only, and only fetched when the arcade is opened.
const GalaxyBackground = dynamic(() => import("@/components/galaxy/GalaxyBackground"), { ssr: false });

/** Everything that opens as a surface; also the values `?view=` accepts. */
const SURFACE_IDS = new Set(["work", "about", "cv", "readme", "notes", "shelf", "wife", "contact", "photos", "music", "netflix"]);

/** Keeps the open surface in the address, so Back from a case returns to it. */
function writeView(appId: string | null) {
  const url = new URL(window.location.href);
  if (appId) url.searchParams.set("view", appId);
  else url.searchParams.delete("view");
  window.history.replaceState(window.history.state, "", url);
}

interface OpenSurface {
  appId: string;
  /** Where the clicked object sat, so the surface grows out of it. */
  origin: DOMRect | null;
}

interface SurfaceConfig {
  title: string;
  /** Stays dark by day. */
  dark?: boolean;
  /** A dialog: no title bar, its own buttons. */
  dialog?: boolean;
  width: number;
  height: number;
  render: () => React.ReactNode;
}

interface HomeClientProps {
  /** The cases in their groups, or null while they are locked. */
  caseGroups: ShelfGroup[] | null;
  initialNoteEntries: CmsEntry<NoteData>[];
  initialAboutEntry: CmsEntry<AboutData> | null;
  initialWifeEntry: CmsEntry<WifeData> | null;
  initialNetflixEntries: CmsEntry<NetflixTitleData>[];
}

export default function HomeClient({
  caseGroups,
  initialNoteEntries,
  initialAboutEntry,
  initialWifeEntry,
  initialNetflixEntries,
}: HomeClientProps) {
  const { motionPaused } = useTheme();

  const [open, setOpen] = useState<OpenSurface | null>(null);
  const [runOpen, setRunOpen] = useState(false);
  const [arcadeNote, setArcadeNote] = useState<string | null>(null);
  const [tourOpen, setTourOpen] = useState(false);
  const [compact, setCompact] = useState(false);

  const aboutData = useMemo<AboutData>(
    () => ({ ...fallbackAboutData, ...initialAboutEntry?.data, desktop: { ...fallbackAboutData.desktop, ...initialAboutEntry?.data.desktop } }),
    [initialAboutEntry]
  );
  const wifeData = useMemo<WifeData>(
    () => ({ ...fallbackWifeData, ...initialWifeEntry?.data, desktop: { ...fallbackWifeData.desktop, ...initialWifeEntry?.data.desktop } }),
    [initialWifeEntry]
  );
  const netflixLists = useMemo(() => buildNetflixLists(initialNetflixEntries), [initialNetflixEntries]);
  const objects = useMemo(() => deskObjects({ about: aboutData, wife: wifeData }), [aboutData, wifeData]);

  // ── Client-only state, resolved after hydration ──────────────────────────
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const query = window.matchMedia("(max-width: 639px)");
    const sync = () => setCompact(query.matches);
    sync();
    query.addEventListener("change", sync);
    // /?view=work reopens what was open: coming back from a case lands on the
    // shelf, and links from the earlier layout still resolve.
    const view = new URLSearchParams(window.location.search).get("view") ?? "";
    const appId = LEGACY_VIEWS[view] ?? (SURFACE_IDS.has(view) ? view : null);
    if (appId) setOpen({ appId, origin: null });
    /* eslint-enable react-hooks/set-state-in-effect */
    return () => query.removeEventListener("change", sync);
  }, []);

  // ── Surfaces (opened objects) ────────────────────────────────────────────
  const openSurface = useCallback((appId: string, origin?: DOMRect) => {
    playOpen();
    setOpen({ appId, origin: origin ?? null });
    writeView(appId);
  }, []);
  const closeSurface = useCallback(() => {
    setOpen(null);
    writeView(null);
  }, []);

  const surfaceConfig = useCallback(
    (appId: string): SurfaceConfig | null => {
      switch (appId) {
        case "work":
          return caseGroups
            ? { title: "Case studies", width: 900, height: caseGroups.every((group) => group.cases.length <= 1) ? 352 : 560, render: () => <WorkShelf groups={caseGroups} /> }
            : { title: "Locked case studies", dialog: true, width: 360, height: 352, render: () => <CaseLock onCancel={closeSurface} /> };
        case "about":
          return { title: `About ${aboutData.title}`, width: 460, height: 740, render: () => <AboutRafif aboutData={aboutData} onOpenApp={openSurface} /> };
        case "cv":
          return { title: "Resume", width: 700, height: 820, render: () => <CV /> };
        case "readme":
          return { title: "How this site works", width: 560, height: 640, render: () => <Readme /> };
        case "notes":
          return { title: "Notebook", width: 940, height: 620, render: () => <Notes isMobile={compact} initialNoteEntries={initialNoteEntries} /> };
        case "shelf":
          return {
            title: "My Shelf",
            width: 900,
            height: 520,
            render: () => <MyShelf movies={netflixLists.movies} series={netflixLists.series} onOpenApp={openSurface} />,
          };
        case "wife":
          return { title: wifeData.name || "Wife", width: 460, height: 660, render: () => <Wife wifeData={wifeData} /> };
        case "contact":
          return { title: "New Message", width: 540, height: 460, render: () => <SayHi photo={aboutData.photo} onClose={closeSurface} /> };
        case "photos":
          return { title: "Photos", width: 780, height: 560, render: () => <Photos isMobile={compact} /> };
        case "music":
          return { title: "Music", dark: true, width: 860, height: 580, render: () => <Music isMobile={compact} /> };
        case "netflix":
          return {
            title: "Watchlist",
            dark: true,
            width: 1000,
            height: 640,
            render: () => (
              <Netflix isMobile={compact} netflixMovies={netflixLists.movies} netflixSeries={netflixLists.series} netflixMyList={netflixLists.myList} />
            ),
          };
      }
      return null;
    },
    [caseGroups, aboutData, wifeData, netflixLists, initialNoteEntries, compact, openSurface, closeSurface]
  );

  const openObject = useCallback(
    (object: DeskObjectData, origin: DOMRect) => {
      if (object.action.type === "arcade") {
        setArcadeNote(null);
        setRunOpen(true);
      } else openSurface(object.action.appId, origin);
    },
    [openSurface]
  );

  // Escape puts the open surface away. (Core Run handles its own Escape.)
  useEffect(() => {
    if (!open || runOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      closeSurface();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, runOpen, closeSurface]);

  const config = open ? surfaceConfig(open.appId) : null;
  const covered = Boolean(config) || runOpen;

  return (
    <MotionConfig reducedMotion={motionPaused ? "always" : "user"}>
      <div inert={covered || tourOpen || undefined} aria-hidden={covered || tourOpen || undefined}>
        <Desk about={aboutData} objects={objects} casesLocked={!caseGroups} onOpen={openObject} onOpenSurface={openSurface} onStartTour={() => setTourOpen(true)} />
      </div>

      {!covered && <Tour open={tourOpen} casesLocked={!caseGroups} onOpenChange={setTourOpen} />}

      {arcadeNote && (
        <p
          role="status"
          className="fixed bottom-24 left-1/2 z-30 -translate-x-1/2 rounded-full px-4 py-2 text-[13px] font-medium"
          style={{ background: "var(--paper)", color: "var(--ink-panel)" }}
        >
          {arcadeNote}
        </p>
      )}

      <AnimatePresence>
        {open && config && (
          <Surface
            key={open.appId === "work" && !caseGroups ? "work-locked" : open.appId}
            title={config.title}
            dark={config.dark}
            dialog={config.dialog}
            width={config.width}
            height={config.height}
            origin={open.origin}
            onClose={closeSurface}
            isMobile={compact}
          >
            {config.render()}
          </Surface>
        )}
      </AnimatePresence>

      {runOpen && (
        <div className="arcade-screen fixed inset-0 z-[60]">
          <GalaxyBackground
            motionPaused={false}
            runOpen
            onExitRun={() => setRunOpen(false)}
            onUnavailable={() => {
              setRunOpen(false);
              setArcadeNote("Core Run needs WebGL, which this browser has switched off.");
            }}
          />
        </div>
      )}
    </MotionConfig>
  );
}
