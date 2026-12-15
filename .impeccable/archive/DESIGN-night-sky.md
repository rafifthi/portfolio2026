---
name: Rafif Fathi
description: A product designer's portfolio as a night sky you navigate by pulling a dot off the galaxy's core.
colors:
  ink: "#0b0b0a"
  ink-raised: "#121211"
  ink-sidebar: "#0f0f0e"
  star-cream: "#efe9dc"
  cream-secondary: "rgba(239, 233, 220, 0.68)"
  cream-tertiary: "rgba(239, 233, 220, 0.5)"
  cream-hairline: "rgba(239, 233, 220, 0.1)"
  cream-hairline-strong: "rgba(239, 233, 220, 0.22)"
  cream-wash: "rgba(239, 233, 220, 0.07)"
  cream-field: "rgba(239, 233, 220, 0.06)"
  live-sage: "#a9bba6"
  sage-deep: "#56735f"
  ember: "#d9826f"
typography:
  display:
    fontFamily: "Funnel Display, Geist, sans-serif"
    fontSize: "clamp(2rem, 4.5vw, 3.75rem)"
    fontWeight: 300
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  display-next:
    fontFamily: "Funnel Display, Geist, sans-serif"
    fontSize: "clamp(1.5rem, 3.2vw, 2.5rem)"
    fontWeight: 300
    lineHeight: 1
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Funnel Display, Geist, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Funnel Display, Geist, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  wordmark:
    fontFamily: "Funnel Display, Geist, sans-serif"
    fontSize: "21px"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.01em"
  body-long:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.7
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
  data:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.35
    fontFeature: "\"tnum\""
  data-small:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.35
rounded:
  caption: "3px"
  image: "6px"
  window: "10px"
  app-object: "14px"
  sheet: "18px"
  pill: "9999px"
spacing:
  frame-top: "56px"
  frame-bottom: "48px"
  file-gap: "12px"
  gutter-phone: "16px"
  gutter-desktop: "32px"
  section: "56px"
  section-wide: "80px"
components:
  control-button:
    backgroundColor: "transparent"
    textColor: "{colors.star-cream}"
    rounded: "{rounded.pill}"
    size: "36px"
  control-button-hover:
    backgroundColor: "{colors.cream-wash}"
  window:
    backgroundColor: "{colors.ink-raised}"
    textColor: "{colors.star-cream}"
    rounded: "{rounded.window}"
  window-titlebar:
    textColor: "{colors.cream-secondary}"
    typography: "{typography.label}"
    height: "44px"
    padding: "0 6px 0 16px"
  window-sheet-phone:
    backgroundColor: "{colors.ink-raised}"
    rounded: "{rounded.sheet}"
  file-caption:
    textColor: "{colors.star-cream}"
    typography: "{typography.data}"
    rounded: "{rounded.caption}"
    padding: "2px 6px"
  file-caption-selected:
    backgroundColor: "{colors.star-cream}"
    textColor: "{colors.ink}"
  project-link:
    backgroundColor: "transparent"
    textColor: "{colors.star-cream}"
    rounded: "{rounded.pill}"
    padding: "10px 16px"
  project-link-hover:
    backgroundColor: "{colors.cream-wash}"
  orbit-handle:
    backgroundColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "16px"
  orbit-handle-dragging:
    backgroundColor: "{colors.star-cream}"
    size: "20px"
---

# Design System: Rafif Fathi

## Overview

**Creative North Star: "Night Sky as Working Surface"**

The whole site is one live WebGL sky with a glowing core at dead centre. The core is the navigation: a single dot sits on it and never leaves it for long. Four words drift on curved paths around it (Work, About, Notes, Contact). Hovering a word draws a line to it from the sun. Holding a word, or dragging the dot onto one and holding, fills a ring around its node clockwise over 900ms; when the ring closes the section opens on its own, without letting go, and the dot springs back to the sun. A quick click on a word, or dropping the dot on it, also opens it. The open section keeps a full ring around its node, and that part of the sky spills out as files that fly out from the core. Work can add a second, outer arc (All, Product, Design, Build) to filter projects; it is switched off for now (`WORK_RINGS_ENABLED` in src/lib/canvas.ts), Nothing sits over the sky except a thin top frame (socials, name, three controls) a status footer (Jakarta coordinates and live WIB clock, role, "Open to work"), and one hairline "Start race" pill low on the sky, just above the footer, that launches Core Run straight away. Core Run is flown in the very same scene: a small low-poly spaceship (cream hull, dark canopy, twin exhaust flames, all drawn in code) arrives from behind the camera, dodges asteroids and drifting ships across a corridor as wide as the screen, and on exit flies on toward the core while the menu fades back over 600ms. Nothing is swapped between idle and game, so the handover is one continuous shot.

The palette is ink and star-cream, dark only: the site is a night sky, so there is no light theme. Type is Funnel Display for the name and case titles, Geist for reading, Geist Mono for anything that is data. Structure comes from 1px hairlines and empty space; there are no cards, no glass, and the only elevated surfaces are windows. Opening a file raises a solid window on desktop or a modal bottom sheet on phones; a case study leaves the sky for an editorial page with a sticky facts column.

Motion is exponential ease-out at 150 / 300 / 600ms plus one spring for the dot returning to the sun, and the "Pause motion" control collapses every authored transition and animation site-wide. The build ships no raster assets of its own: every image on screen is a CMS- or owner-supplied photo or cover, and the sky, the core, the file objects and the icons are all drawn in code.

**Key Characteristics:**
- One live sky, one core, one draggable dot: the orbit is the only navigation on the home canvas.
- Ink with star-cream type; sage appears only as the live "Open to work" signal.
- Hairline rules (1px) and spacing instead of containers; windows are the only shadowed surface.
- Files are line-drawn objects (folder, sheet, pdf, photo, app) with Geist Mono captions.
- Every drag has a click or keyboard equivalent; pause-motion is honoured everywhere.

## Colors

A near-monochrome night: warm black ink, warm white star-cream, and a single quiet sage that means "live".

### Primary
- **Star Cream** (star-cream): All primary text, icons, strokes of the orbit dots and file glyphs, the selected-file caption fill, and the colour of the sky's core. It is the "ink" of the night sky.

### Secondary
- **Live Sage** (live-sage): Only the status dot beside "Open to work", in the home footer (with the slow breathing pulse) and the case-page footer (static). It never decorates.

### Tertiary
- **Ember** (ember): Error text only, currently the "Incorrect passcode" message.

### Neutral
- **Ink** (ink): Page and sky background (`--bg-base`), and the orbit handle's fill while it rests on the bright core.
- **Raised Ink** (ink-raised): Windows, phone sheets and in-window reading surfaces (`--bg-app`, `--bg-window`); also the empty-photo placeholder in the photo glyph.
- **Secondary / tertiary text** (cream-secondary, cream-tertiary; ink-secondary, ink-tertiary by day): Secondary for body copy in sheets and case pages, socials, footer text and idle orbit labels; tertiary for fact labels, captions and the orbit hint.
- **Hairlines** (cream-hairline / ink-hairline for rules and window edges; the -strong variants for the orbit circle, pill borders, link underlines and scrollbar thumbs).
- **Wash** (cream-wash / ink-wash): The only hover state for round controls, orbit hit targets and the selected-file well.
- **Sidebars** (ink-sidebar): Panel backgrounds inside the Music, Photos and Notes apps.

The sky renderer (`galaxy/engine.ts`) holds its own palette keyed to the same world: night sky `#0b0b0a` and a core disc `#f1ead8` with a `#fff1cf` glow. There is no road: the sky is open all the way to the core. Star tints add faint cream, sand, sage, clay and slate points. These live in the engine only and are not UI tokens.

### Named Rules
**The Live Sage Rule.** Sage marks the live "Open to work" state and nothing else on new surfaces. It is not a link, selection or brand colour.

**The Night Only Rule.** There is one theme: the night sky. No light mode, no toggle; `color-scheme: dark` keeps native controls in step. Components still read the role variables, never the raw hex.

## Typography

**Display Font:** Funnel Display (300, 400, 500 loaded; falls back to Geist)
**Body Font:** Geist (with system-ui)
**Label/Mono Font:** Geist Mono

**Character:** A soft, slightly wide grotesk at light weight for names and titles against a neutral, highly legible Geist for reading; Geist Mono carries every piece of data so numbers and file names read as instruments, not prose. Body text uses tabular numerals throughout.

### Hierarchy
- **Display** (300, clamp(2rem, 4.5vw, 3.75rem), 1.02, -0.03em, max 18ch, balanced): Case-study title only.
- **Display Next** (300, clamp(1.5rem, 3.2vw, 2.5rem), 1, -0.02em): The next-case link at the foot of a case page.
- **Headline** (400, 1.5rem, 1.15, -0.015em): Level-1 headings inside a case; window reading titles (about.txt) use Title.
- **Title** (400, 1.25rem, 1.25, -0.01em): Level-2 case headings and the contact.txt lead line; the photo-file name is 1.125rem. Pull quotes use Title at 1.4 line height.
- **Wordmark** (400, 21px, -0.01em): The name in the top frame and case header; it always returns home.
- **Body Long** (400, 15px, 1.7, column max 38rem): Case-study paragraphs and lists. Level-3 case headings are Geist 500 at 15px.
- **Body** (400, 14px, 1.65, column max 34rem): Reading inside windows (about.txt, photo captions) and case fact values. Window subtitles and tag lists are 13px.
- **Label** (400, 13px): Socials, back link, Start race, contact rows. The footer is 12px (11px phone), the orbit hint and case fact labels 12px. Orbit words are Geist 500 uppercase at 9px (8px phone), tracked 0.2em, set on SVG arcs with no halo stroke; they drift one full turn every 180s, holding still on hover, focus, drag and motion pause.
- **Data** (Geist Mono 400, 12px, 1.35): File captions are 500 at 11px / 1.2, title only (no year, discipline or handle line); 12px for the clock, coordinates and window titles; 13px for contact handles.

### Named Rules
**The Mono Means Data Rule.** Geist Mono is for clocks, coordinates, file names, years and handles. Prose, labels and headings never use it.

**The Light Display Rule.** Funnel Display runs light: 300 for the two large display sizes (case title, next-case link), 400 for every smaller heading and the wordmark, where 300 would thin out. No bold display.

## Layout

The home canvas is a full-bleed fixed viewport with nothing scrolling. The orbit is centred on the core: radius `clamp(112px, 15% of the shorter viewport side, 148px)` on desktop and 82px under 640px; the Work ring arc sits 62px (50px phone) outside it, spread 25° (30° phone) per label. A 56px top frame (three-column grid: socials, name, controls) and a 48px status footer bound the canvas, and file windows are clamped clear of both with 16px side margins and 8px clearance.

Files occupy a 108 x 120px box. On desktop they scatter deterministically (hashed per file id) on an ellipse between the orbit's footprint and the frame, starting just left of top so nothing lands under the name, and nudging outward to avoid overlap. On phones the orbit owns the middle band, so files sit in centred rows below it first, then above it, with a 12px gap.

Case pages scroll. Content sits in an 80rem column with 16px (phone) / 32px gutters; the title block, a 16:9 banner, then a `17rem | 1fr` grid with an 80px gap from 1024px up (the facts column becomes a two-column hairline list above the story on smaller screens and is sticky beside it on large ones). Section rhythm is 56px, widening to 80px at lg.

Breakpoints in use: 640px (compact orbit, phone placement, socials move into contact.txt, fullscreen control hides), 768px (coordinates appear in the footer), 1024px (case facts column). Coarse pointers get 44 x 56px minimum orbit hit targets.

## Elevation & Depth

Depth comes from the sky itself (the WebGL scene, its glowing core and the depth of the star tunnel) and from tonal steps between ink and raised ink. The interface is flat. The single elevation in the system is the window: an opened file is a solid raised sheet with a hairline edge and a real two-layer shadow, so it reads as an object lifted off the sky. A plain 45% black scrim sits behind the top window on phones and behind the passcode dialog.

Legibility halos are not elevation. File captions over stars carry a soft text halo in the background colour, and the orbit handle wears a 1px ring plus a 5px translucent background-colour moat so it separates from the bright core.

### Shadow Vocabulary
- **Window** (`box-shadow: 0 24px 60px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.4)`): Desktop windows, phone sheets and the passcode dialog. Nothing else.
- **Caption halo** (`text-shadow: 0 0 2px, 0 0 4px, 0 0 8px` in `--bg-base`): File-name and detail captions on the canvas.

### Named Rules
**The Only Windows Rise Rule.** Elevation shadows belong to windows. Captions, controls, orbit and case pages stay flat; background-colour halos for legibility over the sky are the one exception and are never offset.

## Shapes

Line-drawn and quiet. Strokes are 1px for the hover and drag line, rules and window edges, and 1.25px for node rings. Node dots and file glyphs are solid fills with no outline (see File Object).

Radii are few and role-bound: round (pill) for controls, the project link and the orbit handle; 10px for desktop windows; 18px top corners for phone sheets; 6px for case banners and images; 3px for the selected-caption chip. Orbit labels follow the circle on SVG text paths, above the arc at the top and below it at the bottom.

## Components

### Buttons
Round, borderless and quiet; they disappear until hovered.
- **Shape:** Fully round 36px controls (32px inside window title bars) with 16px icons (14px for expand/restore).
- **Default:** Transparent background, star-cream icon.
- **Hover / Focus:** A soft wash (cream-wash) fades in over 150ms; focus is the global 1px solid outline in the primary text colour at 3px offset.
- **Pressed toggles:** "Pause motion" carries `aria-pressed` and swaps its icon (Pause / Play).
- **Primary (dialogs):** Inverted fill (primary text colour as background, inverse text), used once for "Unlock".

### Project Link
- **Style:** A full-width pill with a 1px strong hairline border, 10 x 16px padding, a 15px leading icon (Pen Tool for Figma, External Link otherwise), the static label "Project Link" at 14px / 500, and an arrow-up-right. Hover is the same wash as controls. The passcode-gated version is visually identical and opens a dialog.

### Windows / Containers
- **Corner Style:** 10px desktop; 18px top corners on the phone sheet, which is bottom-anchored at up to 90% of the visual viewport with a 36 x 4px grab handle.
- **Background:** Raised ink, solid.
- **Shadow Strategy:** The window shadow (see Elevation).
- **Border:** 1px hairline; title bar separated by a 1px hairline bottom rule.
- **Title bar:** 44px, the file name in Geist Mono 13px secondary, expand and close at the right. Desktop windows drag by the title bar and open with fade + scale from 0.96 over 300ms. Phone sheets slide up over 360ms, are `aria-modal`, take focus on the close button, return it on close, close on a 120px or fast downward drag, and make the canvas behind them inert.
- **Internal content:** Reading sheets (about.txt, contact.txt, photo files) use 28-40px padding, a centred 34rem column, and hairline-ruled lists instead of cards.

### Inputs / Fields
- **Style:** 1px hairline border, translucent field fill (cream-field), 6px radius, 12 x 8px padding, 14px text.
- **Focus:** The global 1px primary-colour outline.
- **Error:** One line of ember text below the field, announced with `role="alert"`.

### Navigation
- **Orbit (home):** The sole navigation. A 1px strong-hairline circle with five view nodes (2.5px dots; 3.5px when active; 5px with an 11px ring when armed during a drag), labels in secondary text that light to primary when active or armed. Each label has a transparent hit button for click, arrow-key roving focus and an accessible name; Enter on the handle moves focus to the labels. The handle is a 16px disc (ink on the core, filled cream once it sits on a node, 20px while dragging); the tether line follows it at 35% opacity at rest, 70% while dragging, and springs back (stiffness 420, damping 32). Drag is free inside the orbit and rubber-bands to a soft limit 48px beyond the ring; release within 40px of a node commits. A first-visit hint reads "Drag the dot onto a word, or pick one."
- **Top frame:** Socials as 13px secondary text links (hidden under 640px), the wordmark centred, pause motion and fullscreen at the right. The frame fades out while a case page is open over the canvas.
- **Case header:** "Work" back link with arrow and wordmark; 56px tall, same three-column grid.

### File Object (signature)
A solid glyph in a 62px well, never outlined: folders are a #4a4945 back panel with a tab and the project image as the front (#6b6a65 without one); text and PDF files are a #6b6a65 page with a #8a8984 folded corner, three soft lines and a TXT / PDF label; app files stand alone with no tile, as solid #6b6a65 marks with #8a8984 details: an envelope (Email), a bold "in" (LinkedIn), a record (Music), a camera (Photos) and a clapperboard (Watchlist); photos are a cream print. On hover the glyph tilts -5° and grows 4% (200ms ease-out) over a Geist Mono caption (11px medium, max two lines), title only, haloed over the sky. Files fly out from the core along their orbit (600ms ease-out, 40ms stagger, from 0.2 scale) and fly back on exit (250ms). A mouse click selects (wash in the well, caption inverts to a cream chip), double-click opens; keyboard and touch open at once. Files can be dragged freely without momentum.

### Status Footer (signature)
Mono coordinates (6.21°S 106.85°E, from 768px) and a live Jakarta clock in WIB at the left, "Product designer & PM" centred (from 640px), and the sage dot with a single slow 2.4s breathing pulse beside "Open to work" at the right.

### Ball Cursor
On mouse and trackpad the system pointer is replaced by an 8px star-cream ball (`BallCursor.tsx`) with a difference blend, so it reads as cream on the night sky and a dark hole on the glowing core. It tracks the pointer with no lag, swells to 1.8x over anything clickable, tightens to 0.7x while pressed (1.2x on a control), and hides over text fields so the caret shows. Touch screens and /admin keep the native pointer.

### Case Page
Display title, 16:9 banner, a sticky hairline facts list (Discipline, CMS meta rows, "Case n of N") with the project link under it, the story column at 15px / 1.7, and a full-width next-case link in Display Next that slides 8px right on hover. Case blocks: hairline-ruled tables, a 1px primary-colour left rule for callouts, pull quotes in Funnel Display, code on the field fill at 6px radius, hairline dividers.

## Do's and Don'ts

### Do:
- **Do** keep the orbit as the only home navigation, and give every drag a click and keyboard path (label buttons, arrow-key roving focus, Enter to reach the labels).
- **Do** draw structure with 1px hairlines (cream-hairline / ink-hairline) and space; lists of facts, contacts and tags are ruled rows.
- **Do** use Geist Mono for data only: clock, coordinates, file names, years, handles.
- **Do** set every heading in Funnel Display 300 with negative tracking (-0.015em to -0.035em).
- **Do** read role variables (`--bg-base`, `--text-primary`, `--border-subtle`) so tokens stay the single source; never hard-code ink in a component.
- **Do** use the motion tokens: `cubic-bezier(0.16, 1, 0.3, 1)` at 150 / 300 / 600ms, and make sure new animation collapses under `[data-motion-paused]`.
- **Do** keep captions legible over the sky with a background-colour halo or stroke, not a chip or panel.

### Don't:
- **Don't** put a nav bar over a hero or lay projects out as a card grid; projects are folders on the sky.
- **Don't** add cards, glass or backdrop blur; windows are solid raised sheets.
- **Don't** give anything but windows an elevation shadow, and never an offset shadow.
- **Don't** use sage for links, selection or decoration; it means "Open to work".
- **Don't** add bold display weights, uppercase eyebrows or kickers above titles; facts like "Case n of N" belong in the facts list.
- **Don't** ship new raster decoration; the sky, core, glyphs and icons are drawn in code, and images are only CMS- or owner-supplied photos and covers.
