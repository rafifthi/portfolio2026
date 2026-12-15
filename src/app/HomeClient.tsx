"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { useTheme } from "@/components/ThemeProvider";
import Window from "@/components/desktop/Window";
import Orbit, { orbitFootprint } from "@/components/canvas/Orbit";
import FileObject, { FILE_BOX } from "@/components/canvas/FileObject";
import { FRAME_BOTTOM, FRAME_TOP, StatusFooter, TopFrame } from "@/components/canvas/Frame";
import AboutRafif from "@/components/apps/AboutRafif";
import Contact from "@/components/apps/Contact";
import { Splash } from "@/components/TitleCard";
import { siteConfig } from "@/lib/site";
import CV from "@/components/apps/CV";
import Music from "@/components/apps/Music";
import Netflix from "@/components/apps/Netflix";
import Notes from "@/components/apps/Notes";
import Photos from "@/components/apps/Photos";
import Readme from "@/components/apps/Readme";
import Wife from "@/components/apps/Wife";
import type { AboutData, CmsEntry, NetflixTitleData, NoteData, PortfolioCategory, PortfolioEntryData, WifeData } from "@/lib/cms";
import {
  type CanvasFile,
  isRingId,
  WORK_RINGS_ENABLED,
  isViewId,
  resolveViewId,
  placeFiles,
  placeFilesCompact,
  type ViewId,
  viewFiles,
} from "@/lib/canvas";
import { buildNetflixLists } from "@/lib/netflix-data";
import { withPortfolioFallback } from "@/lib/portfolio-source";
import { fallbackAboutData, fallbackWifeData } from "@/lib/profile-content";

// three.js + WebGL: client-only and split out of the initial bundle.
const GalaxyBackground = dynamic(() => import("@/components/galaxy/GalaxyBackground"), { ssr: false });

const HINT_KEY = "portfolio-orbit-hint-seen";
/** Room the Start race button takes above the footer. */
const RACE_BUTTON_SPACE = 60;

interface OpenWindow {
  id: string;
  appId: string;
  x: number;
  y: number;
  z: number;
  maximized: boolean;
}

interface SheetConfig {
  title: string;
  width: number;
  height: number;
  render: () => React.ReactNode;
}

interface HomeClientProps {
  initialPortfolioEntries: CmsEntry<PortfolioEntryData>[];
  initialNoteEntries: CmsEntry<NoteData>[];
  initialAboutEntry: CmsEntry<AboutData> | null;
  initialWifeEntry: CmsEntry<WifeData> | null;
  initialNetflixEntries: CmsEntry<NetflixTitleData>[];
}

/** Reads a `/api/content` list; failures degrade to `null` (server data stays). */
async function fetchEntries<TEntry>(url: string): Promise<TEntry[] | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    return ((await response.json()) as { entries?: TEntry[] }).entries ?? null;
  } catch {
    return null;
  }
}

function readLocation(): { view: ViewId | null; ring: PortfolioCategory | null } {
  const params = new URLSearchParams(window.location.search);
  const view = resolveViewId(params.get("view"));
  const ring = params.get("ring");
  return {
    view,
    ring: WORK_RINGS_ENABLED && isViewId(view) && view === "work" && isRingId(ring) ? ring : null,
  };
}

export default function HomeClient({
  initialPortfolioEntries,
  initialNoteEntries,
  initialAboutEntry,
  initialWifeEntry,
  initialNetflixEntries,
}: HomeClientProps) {
  const router = useRouter();
  const { motionPaused, mode } = useTheme();

  const [view, setView] = useState<ViewId | null>(null);
  const [ring, setRing] = useState<PortfolioCategory | null>(null);
  const [windows, setWindows] = useState<OpenWindow[]>([]);
  const [topZ, setTopZ] = useState(40);
  const [selected, setSelected] = useState<string | null>(null);
  const [runOpen, setRunOpen] = useState(false);
  const [galaxyFailed, setGalaxyFailed] = useState(false);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [hintSeen, setHintSeen] = useState(true);
  const [portfolio, setPortfolio] = useState(initialPortfolioEntries);

  const compact = viewport.width > 0 && viewport.width < 640;

  const aboutData = useMemo<AboutData>(
    () => ({ ...fallbackAboutData, ...initialAboutEntry?.data, desktop: { ...fallbackAboutData.desktop, ...initialAboutEntry?.data.desktop } }),
    [initialAboutEntry]
  );
  const wifeData = useMemo<WifeData>(
    () => ({ ...fallbackWifeData, ...initialWifeEntry?.data, desktop: { ...fallbackWifeData.desktop, ...initialWifeEntry?.data.desktop } }),
    [initialWifeEntry]
  );
  const netflixLists = useMemo(() => buildNetflixLists(initialNetflixEntries), [initialNetflixEntries]);

  // ── Client-only state, resolved after hydration ──────────────────────────
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const sync = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    sync();
    window.addEventListener("resize", sync);
    const location = readLocation();
    setView(location.view);
    setRing(location.ring);
    try {
      setHintSeen(localStorage.getItem(HINT_KEY) === "1");
    } catch {}
    const onPop = () => {
      const next = readLocation();
      setView(next.view);
      setRing(next.ring);
      setSelected(null);
    };
    window.addEventListener("popstate", onPop);
    /* eslint-enable react-hooks/set-state-in-effect */
    return () => {
      window.removeEventListener("resize", sync);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  // A CMS save shows up on the next visit without waiting for the server cache.
  useEffect(() => {
    let cancelled = false;
    void fetchEntries<CmsEntry<PortfolioEntryData>>("/api/content?type=portfolio").then((entries) => {
      if (!cancelled && entries?.length) setPortfolio(entries);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // ── Sheets (opened files) ────────────────────────────────────────────────
  const sheetConfig = useCallback(
    (appId: string): SheetConfig | null => {
      if (appId.startsWith("notes:")) {
        const folder = appId.slice("notes:".length);
        return {
          title: `notes/${folder.toLowerCase()}`,
          width: 920,
          height: 600,
          render: () => <Notes isMobile={compact} initialNoteEntries={initialNoteEntries} initialFolder={folder} />,
        };
      }
      switch (appId) {
        case "about":
          return { title: "about.txt", width: 540, height: 560, render: () => <AboutRafif aboutData={aboutData} /> };
        case "cv":
          return { title: "cv.pdf", width: 660, height: 780, render: () => <CV /> };
        case "readme":
          return { title: "readme.txt", width: 540, height: 640, render: () => <Readme /> };
        case "wife":
          return { title: `${(wifeData.name || "wife").toLowerCase()}.jpg`, width: 460, height: 640, render: () => <Wife wifeData={wifeData} /> };
        case "contact":
          return { title: "contact.txt", width: 480, height: 400, render: () => <Contact /> };
        case "music":
          return { title: "Music", width: 840, height: 560, render: () => <Music isMobile={compact} /> };
        case "photos":
          return { title: "Photos", width: 760, height: 540, render: () => <Photos isMobile={compact} /> };
        case "netflix":
          return {
            title: "Watchlist",
            width: 980,
            height: 620,
            render: () => (
              <Netflix
                isMobile={compact}
                netflixMovies={netflixLists.movies}
                netflixSeries={netflixLists.series}
                netflixMyList={netflixLists.myList}
              />
            ),
          };
      }
      return null;
    },
    [aboutData, wifeData, netflixLists, initialNoteEntries, compact]
  );

  const openSheet = useCallback(
    (appId: string) => {
      const config = sheetConfig(appId);
      if (!config) return;
      const z = topZ + 1;
      setTopZ(z);
      setWindows((prev) => {
        const existing = prev.find((w) => w.appId === appId);
        if (existing) return prev.map((w) => (w.id === existing.id ? { ...w, z } : w));
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const w = Math.min(config.width, vw - 32);
        const h = Math.min(config.height, vh - FRAME_TOP - FRAME_BOTTOM - 16);
        const cascade = Math.min(prev.length, 5) * 28;
        return [
          ...prev,
          {
            id: `${appId}-${Date.now()}`,
            appId,
            x: (vw - w) / 2 + cascade,
            y: Math.max(FRAME_TOP + 8, (vh - h) / 2) + cascade,
            z,
            maximized: false,
          },
        ];
      });
    },
    [sheetConfig, topZ]
  );

  const closeSheet = useCallback((id: string) => setWindows((prev) => prev.filter((w) => w.id !== id)), []);

  const focusSheet = useCallback(
    (id: string) => {
      const target = windows.find((w) => w.id === id);
      if (!target || target.z === topZ) return;
      const z = topZ + 1;
      setTopZ(z);
      setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, z } : w)));
    },
    [windows, topZ]
  );

  // ── Navigation ───────────────────────────────────────────────────────────
  const navigate = useCallback(
    (nextView: ViewId | null, nextRing: PortfolioCategory | null = null) => {
      const params = new URLSearchParams();
      if (nextView) params.set("view", nextView);
      if (nextView === "work" && nextRing) params.set("ring", nextRing);
      const query = params.toString();
      window.history.pushState(null, "", query ? `/?${query}` : "/");
      setView(nextView);
      setRing(nextView === "work" ? nextRing : null);
      setSelected(null);
      if (nextView !== view) setWindows([]);
      if (nextView && !hintSeen) {
        setHintSeen(true);
        try {
          localStorage.setItem(HINT_KEY, "1");
        } catch {}
      }
    },
    [view, hintSeen]
  );

  const goHome = useCallback(() => navigate(null), [navigate]);
  const onView = useCallback((next: ViewId | null) => navigate(next, null), [navigate]);
  const onRing = useCallback((next: PortfolioCategory | null) => navigate("work", next), [navigate]);

  const openFile = useCallback(
    (file: CanvasFile) => {
      setSelected(file.id);
      if (file.action.type === "route") router.push(file.action.href);
      else if (file.action.type === "link") {
        // Every link opens in a new tab, email included (a webmail handler opens there).
        window.open(file.action.href, "_blank", "noopener,noreferrer");
      } else openSheet(file.action.appId);
    },
    [router, openSheet]
  );

  // Escape closes the top sheet, then leaves the view.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || runOpen) return;
      if (windows.length > 0) {
        const top = windows.reduce((a, b) => (a.z > b.z ? a : b));
        closeSheet(top.id);
      } else if (view) {
        goHome();
      } else {
        setSelected(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [windows, view, runOpen, closeSheet, goHome]);

  // ── Files on the canvas ──────────────────────────────────────────────────
  const entries = useMemo(() => withPortfolioFallback(portfolio), [portfolio]);
  const files = useMemo(
    () => (view ? viewFiles(view, ring, { portfolio: entries, notes: initialNoteEntries, about: aboutData, wife: wifeData }) : []),
    [view, ring, entries, initialNoteEntries, aboutData, wifeData]
  );
  const placements = useMemo(() => {
    if (viewport.width === 0) return [];
    // Bottom inset keeps files clear of the Start race button above the footer.
    const opts = { topInset: FRAME_TOP + 8, bottomInset: FRAME_BOTTOM + RACE_BUTTON_SPACE, objectSize: FILE_BOX };
    return compact
      ? placeFilesCompact(files, viewport, { ...opts, footprint: orbitFootprint(viewport.width, viewport.height) })
      : placeFiles(files, viewport, { ...opts, orbitRadius: orbitFootprint(viewport.width, viewport.height) });
  }, [files, viewport, compact]);

  const topWindow = windows.length ? windows.reduce((a, b) => (a.z > b.z ? a : b)) : null;
  const hideChrome = runOpen;
  const ready = viewport.width > 0;

  return (
    <MotionConfig reducedMotion={motionPaused ? "always" : "user"}>
      <main
        className={`fixed inset-0 overflow-hidden ${galaxyFailed ? "sky-fallback" : ""}`}
        style={{ background: "var(--bg-base)" }}
        data-galaxy=""
        onPointerDown={(event) => {
          if (!(event.target as Element).closest("button, a, [role=dialog]")) setSelected(null);
        }}
      >
        <h1 className="sr-only">Rafif Fathi — UX designer and product engineer</h1>

        {!galaxyFailed && (
          <GalaxyBackground
            motionPaused={motionPaused}
            mode={mode}
            runOpen={runOpen}
            onExitRun={() => setRunOpen(false)}
            onUnavailable={() => {
              setGalaxyFailed(true);
              setRunOpen(false);
            }}
          />
        )}

        <div aria-hidden={hideChrome || undefined} inert={hideChrome || undefined}>
          <TopFrame onHome={goHome} hidden={hideChrome} />

          {ready && (
            // Stays mounted through a run and only fades, so the sky never cuts.
            <div className="chrome-fade" data-hidden={hideChrome || undefined} inert={(compact && windows.length > 0) || undefined}>
              <div className="pointer-events-none fixed inset-0 z-10">
                <AnimatePresence>
                  {files.map((file, index) => {
                    const p = placements[index];
                    if (!p) return null;
                    return (
                      <FileObject
                        key={file.id}
                        file={file}
                        x={p.x}
                        y={p.y}
                        from={{ x: viewport.width / 2 - p.x, y: viewport.height / 2 - p.y }}
                        index={index}
                        selected={selected === file.id}
                        onSelect={() => setSelected(file.id)}
                        onOpen={() => openFile(file)}
                      />
                    );
                  })}
                </AnimatePresence>
              </div>

              <Orbit
                view={view}
                ring={ring}
                width={viewport.width}
                height={viewport.height}
                onView={onView}
                onRing={onRing}
                showHint={!view && !hintSeen}
                frozen={hideChrome}
              />
            </div>
          )}

          {ready && (
            <button
              type="button"
              onClick={() => setRunOpen(true)}
              inert={(compact && windows.length > 0) || undefined}
              data-hidden={hideChrome || undefined}
              className="race-trigger chrome-fade fixed left-1/2 z-20 flex h-8 -translate-x-1/2 items-center gap-2 pl-3 pr-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.04em]"
              style={{ bottom: FRAME_BOTTOM + 6 }}
              aria-label="Start Core Run, a flight through the stars to the galaxy's core"
            >
              <span aria-hidden className="race-trigger-dot" />
              Start race
            </button>
          )}

          <StatusFooter hidden={hideChrome} />

          {compact && topWindow && (
            <div
              aria-hidden
              className="fixed inset-0"
              style={{ zIndex: topWindow.z - 1, background: "rgba(0,0,0,0.45)" }}
              onClick={() => closeSheet(topWindow.id)}
            />
          )}


          {/* First load only: the name on a title card while the site loads. */}
          <Splash role="UX Designer" name={siteConfig.name} episode="Episode 1: Pilot" />

          <AnimatePresence>
            {windows.map((win) => {
              const config = sheetConfig(win.appId);
              if (!config) return null;
              if (compact && win.id !== topWindow?.id) return null;
              return (
                <Window
                  key={win.id}
                  id={win.id}
                  title={config.title}
                  x={win.x}
                  y={win.y}
                  width={config.width}
                  height={config.height}
                  zIndex={win.z}
                  isMaximized={win.maximized}
                  onFocus={() => focusSheet(win.id)}
                  onClose={() => closeSheet(win.id)}
                  onMaximize={() => setWindows((prev) => prev.map((w) => (w.id === win.id ? { ...w, maximized: !w.maximized } : w)))}
                  isMobile={compact}
                  isTop={topWindow?.id === win.id}
                  insets={{ top: FRAME_TOP, bottom: FRAME_BOTTOM }}
                >
                  {config.render()}
                </Window>
              );
            })}
          </AnimatePresence>
        </div>
      </main>
    </MotionConfig>
  );
}
