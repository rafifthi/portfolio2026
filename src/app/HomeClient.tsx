"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { useTheme } from "@/components/ThemeProvider";
import Desk from "@/components/desk/Desk";
import Spotlight from "@/components/desk/Spotlight";
import Surface from "@/components/desk/Surface";
import Tour from "@/components/desk/Tour";
import CaseLock from "@/components/case/CaseLock";
import AboutRafif from "@/components/apps/AboutRafif";
import SayHi, { startEmail } from "@/components/apps/SayHi";
import Apps from "@/components/apps/Apps";
import Finder from "@/components/apps/Finder";
import Messages from "@/components/apps/Messages";
import Trash from "@/components/apps/Trash";
import CV from "@/components/apps/CV";
import Music from "@/components/apps/Music";
import MyShelf from "@/components/apps/MyShelf";
import Netflix from "@/components/apps/Netflix";
import Notes from "@/components/apps/Notes";
import Photos from "@/components/apps/Photos";
import Readme from "@/components/apps/Readme";
import Wife from "@/components/apps/Wife";
import type { AboutData, CmsEntry, MusicData, NetflixTitleData, NoteData, WifeData } from "@/lib/cms";
import { appList, type AppAction } from "@/lib/apps";
import { deskObjects, LEGACY_VIEWS, type CaseShortcut, type DeskObjectData, type ShelfGroup } from "@/lib/desk";
import { buildMusicLibrary, MusicLibraryProvider } from "@/lib/music-library";
import { buildNetflixLists } from "@/lib/netflix-data";
import { playOpen } from "@/lib/sound";
import { fallbackAboutData, fallbackWifeData } from "@/lib/profile-content";

// three.js + WebGL: client-only, and only fetched when the arcade is opened.
const GalaxyBackground = dynamic(() => import("@/components/galaxy/GalaxyBackground"), { ssr: false });

/** Everything that opens as a surface; also the values `?view=` accepts. */
const SURFACE_IDS = new Set(["work", "about", "cv", "readme", "notes", "shelf", "wife", "contact", "photos", "music", "netflix", "apps", "finder", "messages", "trash"]);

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
  /** What to show inside it: a note, a Finder place, a playlist, a question. */
  item?: string;
  /** Counts openings, so opening a folder again returns Finder to it. */
  turn?: number;
}

interface SurfaceConfig {
  title: string;
  /** Stays dark by day. */
  dark?: boolean;
  /** A dialog: no title bar, its own buttons. */
  dialog?: boolean;
  frame?: "bar" | "sidebar" | "glass";
  width: number;
  height: number;
  render: () => React.ReactNode;
}

interface HomeClientProps {
  /** The cases in their groups, or null while they are locked. */
  caseGroups: ShelfGroup[] | null;
  /** Every case by name and icon, locked or not. */
  cases: CaseShortcut[];
  initialNoteEntries: CmsEntry<NoteData>[];
  initialAboutEntry: CmsEntry<AboutData> | null;
  initialWifeEntry: CmsEntry<WifeData> | null;
  initialNetflixEntries: CmsEntry<NetflixTitleData>[];
  initialMusicEntries: CmsEntry<MusicData>[];
}

export default function HomeClient({
  caseGroups,
  cases,
  initialNoteEntries,
  initialAboutEntry,
  initialWifeEntry,
  initialNetflixEntries,
  initialMusicEntries,
}: HomeClientProps) {
  const { motionPaused } = useTheme();
  const router = useRouter();

  const [open, setOpen] = useState<OpenSurface | null>(null);
  const [runOpen, setRunOpen] = useState(false);
  const [arcadeNote, setArcadeNote] = useState<string | null>(null);
  const [tourOpen, setTourOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [compact, setCompact] = useState(false);

  const aboutData = useMemo<AboutData>(
    () => ({ ...fallbackAboutData, ...initialAboutEntry?.data, photo: initialAboutEntry?.data.photo || fallbackAboutData.photo, desktop: { ...fallbackAboutData.desktop, ...initialAboutEntry?.data.desktop } }),
    [initialAboutEntry]
  );
  const wifeData = useMemo<WifeData>(
    () => ({ ...fallbackWifeData, ...initialWifeEntry?.data, desktop: { ...fallbackWifeData.desktop, ...initialWifeEntry?.data.desktop } }),
    [initialWifeEntry]
  );
  const netflixLists = useMemo(() => buildNetflixLists(initialNetflixEntries), [initialNetflixEntries]);
  const musicLibrary = useMemo(() => buildMusicLibrary(initialMusicEntries), [initialMusicEntries]);
  const objects = useMemo(() => deskObjects({ about: aboutData, wife: wifeData }), [aboutData, wifeData]);

  const apps = useMemo(() => appList({ wife: wifeData, cases, casesLocked: !caseGroups }), [wifeData, cases, caseGroups]);
  const titles = useMemo(() => [...netflixLists.movies, ...netflixLists.series], [netflixLists]);

  // ── Client-only state, resolved after hydration ──────────────────────────
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const query = window.matchMedia("(max-width: 639px)");
    const sync = () => setCompact(query.matches);
    sync();
    query.addEventListener("change", sync);
    // /?view=work reopens what was open: coming back from a case lands on the
    // case studies in Finder, and links from the earlier layout still resolve.
    const view = new URLSearchParams(window.location.search).get("view") ?? "";
    const appId = LEGACY_VIEWS[view] ?? (SURFACE_IDS.has(view) ? view : null);
    if (appId) setOpen({ appId, origin: null });
    /* eslint-enable react-hooks/set-state-in-effect */
    return () => query.removeEventListener("change", sync);
  }, []);

  // ── Surfaces (opened objects) ────────────────────────────────────────────
  const openSurface = useCallback((appId: string, origin?: DOMRect, item?: string) => {
    playOpen();
    setOpen((current) => ({ appId, origin: origin ?? null, item, turn: (current?.turn ?? 0) + 1 }));
    writeView(appId);
  }, []);
  const closeSurface = useCallback(() => {
    setOpen(null);
    writeView(null);
  }, []);

  /** Opens anything the Dock, Apps, Finder or Spotlight lists. */
  const launch = useCallback(
    (action: AppAction, origin?: DOMRect) => {
      if (action.type === "link") window.open(action.href, "_blank", "noopener,noreferrer");
      else if (action.type === "page") {
        // A locked case asks for the password here, like the folder does.
        if (caseGroups) router.push(action.href);
        else openSurface("work", origin, action.href);
      }
      else if (action.type === "arcade") {
        setArcadeNote(null);
        setRunOpen(true);
      } else openSurface(action.appId, origin);
    },
    [openSurface, router, caseGroups]
  );
  const openItem = useCallback((appId: string, item: string) => openSurface(appId, undefined, item), [openSurface]);
  const writeEmail = useCallback(
    (text: string) => {
      startEmail(text);
      openSurface("contact");
    },
    [openSurface]
  );

  const surfaceConfig = useCallback(
    ({ appId, item, turn }: OpenSurface): SurfaceConfig | null => {
      const finder = (place?: string): SurfaceConfig => ({ title: "Finder", frame: "sidebar", width: 888, height: 555, render: () => <Finder key={turn} objects={objects} apps={apps.filter((app) => app.action.type !== "page")} caseGroups={caseGroups} cases={cases} initialPlace={place} onLaunch={launch} /> });
      switch (appId) {
        case "work":
          return caseGroups
            ? finder("work")
            : { title: "Locked case studies", dialog: true, frame: "glass", width: 340, height: 336, render: () => <CaseLock target={cases.find((entry) => entry.href === item)} onCancel={closeSurface} /> };
        case "about":
          return { title: `About ${aboutData.title}`, width: 460, height: 740, render: () => <AboutRafif aboutData={aboutData} onOpenApp={openSurface} /> };
        case "cv":
          return { title: "Resume", width: 700, height: 830, render: () => <CV /> };
        case "readme":
          return { title: "How this site works", width: 560, height: 640, render: () => <Readme /> };
        case "notes":
          return { title: "Notes", frame: "sidebar", width: 1008, height: 630, render: () => <Notes key={item} initialTitle={item} isMobile={compact} initialNoteEntries={initialNoteEntries} /> };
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
          return { title: "New Email", width: 540, height: 460, render: () => <SayHi photo={aboutData.photo} onClose={closeSurface} /> };
        case "photos":
          return { title: "Photos", frame: "sidebar", width: 900, height: 600, render: () => <Photos isMobile={compact} /> };
        case "messages":
          return { title: "Messages", width: 620, height: 620, render: () => <Messages key={item} about={aboutData} noteEntries={initialNoteEntries} initialQuestion={item} onOpen={openSurface} onWrite={writeEmail} /> };
        case "finder":
          return finder(item);
        case "trash":
          return { title: "Trash", width: 720, height: 420, render: () => <Trash /> };
        case "apps":
          return { title: "Apps", frame: "glass", width: 668, height: 540, render: () => <Apps apps={apps} isMobile={compact} onLaunch={launch} onClose={closeSurface} /> };
        case "music":
          return { title: "Music", frame: "sidebar", width: 900, height: 600, render: () => <Music isMobile={compact} openList={item} turn={turn} /> };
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
    [caseGroups, cases, aboutData, wifeData, netflixLists, initialNoteEntries, compact, objects, apps, launch, writeEmail, openSurface, closeSurface]
  );

  const openObject = useCallback((object: DeskObjectData, origin: DOMRect) => launch(object.action, origin), [launch]);

  // Escape puts the open surface away. (Core Run handles its own Escape.)
  useEffect(() => {
    if (!open || runOpen || searchOpen || tourOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      closeSurface();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, runOpen, searchOpen, tourOpen, closeSurface]);

  const config = open ? surfaceConfig(open) : null;
  // The case studies folder is a place in Finder, so it is the same window.
  const windowId = open?.appId === "work" ? (caseGroups ? "finder" : "work-locked") : open?.appId ?? null;
  // A window leaves the desktop live; a dialog and the game cover it.
  const covered = Boolean(config?.dialog) || runOpen;

  // ⌘K or Ctrl K opens search and puts it away.
  const searchable = !runOpen && !tourOpen && !config?.dialog;
  useEffect(() => {
    if (!searchable) return;
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      setSearchOpen((current) => !current);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchable]);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const startTour = useCallback(() => {
    closeSurface();
    setTourOpen(true);
  }, [closeSurface]);

  return (
    <MusicLibraryProvider value={musicLibrary}>
    <MotionConfig reducedMotion={motionPaused ? "always" : "user"}>
      <div inert={covered || tourOpen || searchOpen || undefined} aria-hidden={covered || tourOpen || searchOpen || undefined}>
        <Desk about={aboutData} objects={objects} casesLocked={!caseGroups} onOpen={openObject} onOpenSurface={openSurface} onStartTour={startTour} apps={apps} openId={windowId} onLaunch={launch} onSearch={() => setSearchOpen(true)} onDismiss={closeSurface} />
      </div>

      {!config && !runOpen && <Tour open={tourOpen} casesLocked={!caseGroups} onOpenChange={setTourOpen} />}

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
            key={windowId}
            title={config.title}
            dark={config.dark}
            dialog={config.dialog}
            frame={config.frame}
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

      {searchOpen && (
        <Spotlight apps={apps} about={aboutData} noteEntries={initialNoteEntries} caseGroups={caseGroups} cases={cases} titles={titles} onLaunch={launch} onOpenItem={openItem} onClose={closeSearch} />
      )}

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
    </MusicLibraryProvider>
  );
}
