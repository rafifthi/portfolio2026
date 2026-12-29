---
name: Rafif Fathi
description: The portfolio of a UX designer and product engineer, laid out as a physical desk seen from above. Everything is an object one click away; cases open as full pages with working prototypes.
status: built December 2026 on branch claude/desk-revamp. The previous "Ink Broadcast" system (Manga and Retro Anime modes over an orbit canvas) is in .impeccable/archive/DESIGN-ink-broadcast.md.
colors:
  day:
    desk-top: "#f2eee6"
    desk-mid: "#e4ded2"
    desk-edge: "#d3cbbb"
    ground (--ink): "#e9e4da"
    surface (--ink-panel): "#fbf9f4"
    lettering (--paper): "#1f1c18"
    lettering-dim: "#4d4840"
    lettering-faint: "#6f695e"
    signal: "#b8400c"
  night:
    desk-top: "#2b2824"
    desk-mid: "#1b1a18"
    desk-edge: "#0f0f10"
    ground (--ink): "#171614"
    surface (--ink-panel): "#211f1c"
    lettering (--paper): "#f1ece3"
    signal: "#ff8f52"
typography:
  headline:
    fontFamily: "var(--font-headline): Newsreader, Georgia, serif"
    use: "surface titles, case titles and section headings, stat numbers"
  text:
    fontFamily: "var(--font-text): system UI sans"
    use: "everything else; labels are 11-13px, semibold, sometimes uppercase with 0.1em tracking"
---

# Desk

## Idea

One desk, lit by daylight or by a lamp at night. The home screen holds
eight objects, a column of widgets and a tray of tools. Nothing is
nested: every object opens with one click and is put away with Escape, the
close chip, or a click on the desk.

The token names `--ink` (the ground) and `--paper` (the lettering) are kept
from the previous system so older component code still reads them; their values
are the desk's.

## Home (`src/components/desk`)

Sizes are fixed pixels at every window size; only the spacing follows the window.

| Element | Size |
| --- | --- |
| Top bar | 38px high, 13px menu text, 11px status text |
| Object | 103px picture in a 116px cell, 11px label (64px on phones) |
| Object grid | 4 columns, one every 12.1vw; a row every 21.5vh (3 columns on phones) |
| Widgets | 300px column, 12px gaps, 14px radius; 34px figures, 9px labels |
| Tools tray | 75px high, 48px tiles, 8px gaps, 16px radius (36px tiles on phones) |
| Companion | 76px (48px on phones) |

- `Desk.tsx`: bar, objects, tray. `DeskWidgets.tsx`: light, Jakarta time,
  level, and a record with previews (hidden below 1024px).
- `DeskObject.tsx`: one object. Tilts toward the pointer. The case studies carry
  a padlock while locked.
- `ObjectArt.tsx`: the object's picture. Seven are path-traced renders in
  `public/objects/*.webp` (412px, transparent): realistic cut-outs in soft
  daylight from the upper left, seen almost straight on. The instant print frames
  a photograph from the CMS. To replace one, keep the canvas size and margins.
- Objects and tools are data in `src/lib/desk.ts`; logos in `src/lib/tool-marks.ts`.

## Surfaces (`Surface.tsx`)

An opened object is a surface, not a window: no title bar, no traffic lights.
It grows out of the object that was clicked while the desk dims and blurs. One
at a time. A bottom sheet with drag-to-close on phones.

Each surface has a material, set with `data-material`, which re-declares the
colour tokens for everything inside it:

| Material | Used for | Look |
| --- | --- | --- |
| `paper` | Case studies, My Shelf, About, CV, Contact, readme | Off-white sheet, small radius |
| `notebook` | Notes | Cream page with a dark spine edge |
| `prints` | Photos, Kanza | White photo-paper border |
| `screen` | Music, Watchlist | Dark device screen, larger radius |

The open surface is kept in the address as `?view=<id>`, so Back from a case
study returns to the shelf.

## My Shelf (`src/components/apps/MyShelf.tsx`)

A 900 by 506px sheet. Albums, films and series are mixed on one row of 110 by 154px
covers. The picked cover lifts 9px and its caption (kind, title, credit) sits
centred below. Under a rule: about it on the left, track previews or cast on the
right. The full music player and watchlist open from there.

Album names live in `src/lib/data.ts`; covers and tracks come from Deezer, with a
plain coloured cover until then.

## Case studies

- Locked (`src/lib/case-access.ts`): one password for all cases, `CASE_PASSWORD`
  in the environment, checked on the server. Until it is given, no case title or
  text is sent to the browser, on the desk, the case pages or `/api/content`. The
  unlock lasts seven days in a signed cookie and ends when the password changes.
- Shelf (`WorkShelf.tsx`): cases grouped by the CMS `category` field. Hover
  lifts and tilts the thumbnail and slides up a caption with role and date; the
  cursor becomes a "View case" badge.
- Transition: the thumbnail and the case hero share a view-transition name
  (`caseTransitionName`), so the picture travels between them
  (`experimental.viewTransition`).
- Page (`src/components/case/CasePage.tsx`): hero, title, facts row, then the
  story with a section list on the left that follows the reader (built from
  level-2 headings) and a rail of the other cases on the right. Ends with the
  next project.
- Blocks beyond text (`src/lib/types.ts`, editable in the admin):
  `stats`, `problem_solution`, `compare` (tabs), and `demo`.
- Demos (`src/components/case/demos`): working mini-prototypes in a device
  frame, registered by key in `index.ts`. They keep their own light palette in
  both modes and always say they are mocks with sample data.

## Progress and the companion

- `src/lib/xp.ts`: XP kept in localStorage. Each award is given once: opening
  an object, opening a case, reading one to the end, using a demo,
  finishing Core Run, a new best time.
- `src/components/rive/CompanionDock.tsx`: the companion in the bottom-right
  corner of every page, drawn by Rive (`public/rive/companion.riv`, artboard
  `Companion`, view model `CompanionVM`: `xp`, `level`, `progress`,
  `celebrate`). Its ring fills with progress through the level; each award
  shows a toast and fires `celebrate`. The level number is HTML.
- Core Run's dial is the `RunGauge` artboard in the same file (view model
  `RunVM`: `speed`, `distance`).
- The Rive runtime's wasm is copied into `public/rive` before dev and build
  (`scripts/copy-rive-wasm.mjs`) so it is served from this site.

## Core Run

The arcade object opens the game full screen in its own dark palette
(`.arcade-screen`), whatever the desk's mode. The three.js engine is mounted
only while the game is open.

## Motion

- Entrances: 300-500ms, `cubic-bezier(0.16, 1, 0.3, 1)`.
- Day/night: the new palette spreads as a circle from the press.
- The pause control and `prefers-reduced-motion` stop tilt, Rive loops
  and view transitions.
