"use client";

import { Icon } from "@/components/Icon";
import { useState } from "react";

const PDF_SRC = "/ATS PM Q3 2026 - Rafif Fathi.pdf";
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 2.5;
const ZOOM_STEP = 0.25;

export default function CV() {
  // Zoom is applied as a CSS transform on the iframe so we control it uniformly
  // across browsers and on mobile (where the native PDF viewer's own zoom
  // controls aren't available). The inner wrapper is sized to the scaled
  // dimensions so the scroll container can pan around a zoomed-in document.
  const [zoom, setZoom] = useState(1);

  const zoomOut = () => setZoom((z) => Math.max(ZOOM_MIN, Math.round((z - ZOOM_STEP) * 100) / 100));
  const zoomIn = () => setZoom((z) => Math.min(ZOOM_MAX, Math.round((z + ZOOM_STEP) * 100) / 100));
  const resetZoom = () => setZoom(1);

  return (
    <div className="h-full flex flex-col" style={{ background: "var(--bg-app)" }}>
      {/* Toolbar */}
      <div className="h-10 flex items-center px-2 gap-1 border-b" style={{ borderColor: "var(--paper-faint)", color: "var(--text-primary)" }}>
        <button className="ink-control flex h-8 w-8 items-center justify-center disabled:opacity-40" title="Print">
          <Icon name="Printer" size={14} />
        </button>
        <a
          href={PDF_SRC}
          download
          className="ink-control flex h-8 w-8 items-center justify-center disabled:opacity-40"
          title="Download"
        >
          <Icon name="Download" size={14} />
        </a>

        <div className="flex-1" />

        {/* Zoom controls */}
        <button
          onClick={zoomOut}
          disabled={zoom <= ZOOM_MIN}
          className="ink-control flex h-8 w-8 items-center justify-center disabled:opacity-40"
          title="Zoom out"
          aria-label="Zoom out"
        >
          <Icon name="ZoomOut" size={14} />
        </button>
        <button
          onClick={resetZoom}
          className="ink-control h-8 min-w-[3.5rem] px-1.5 font-mono text-[11px] font-medium tabular-nums"
          title="Reset zoom"
          aria-label="Reset zoom"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          onClick={zoomIn}
          disabled={zoom >= ZOOM_MAX}
          className="ink-control flex h-8 w-8 items-center justify-center disabled:opacity-40"
          title="Zoom in"
          aria-label="Zoom in"
        >
          <Icon name="ZoomIn" size={14} />
        </button>
      </div>

      {/* CV Document */}
      <div className="flex-1 overflow-auto bg-white flex">
        {/* `m-auto` centers the document when it's smaller than the viewport
            (zoomed out) and collapses to 0 when it's larger (zoomed in), so a
            zoomed-in page still scrolls from its top-left corner. */}
        <div
          className="m-auto shrink-0"
          style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }}
        >
          <iframe
            src={PDF_SRC}
            title="CV - Rafif Fathi Misbah"
            className="border-none"
            style={{
              width: `${100 / zoom}%`,
              height: `${100 / zoom}%`,
              transform: `scale(${zoom})`,
              transformOrigin: "0 0",
            }}
          />
        </div>
      </div>
    </div>
  );
}
