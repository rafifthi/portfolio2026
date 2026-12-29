---
name: Rafif Fathi
description: The portfolio of a UX designer and product engineer (growth, gamification, loyalty, internal tools), drawn as a 90s anime title sequence in two modes, black-and-white Manga and gloomy Retro Anime.
status: built and verified December 2026. History of every change up to the rewrite is in .impeccable/archive/DESIGN-ink-broadcast-history.md; the earlier "Night Sky" system is in .impeccable/archive/DESIGN-night-sky.md.
colors:
  ink: "#000000"
  paper: "#f3f1ec"
  flash: "#ffffff"
  paper-dim: "#bdbab3"
  paper-faint: "#7d7b76"
  caption-sheet: "#fbfaf6"
  caption-ink: "#0b0b0b"
  alien-glow: "#ff2f45"
  anime-sky-top: "#05040b"
  anime-sky-violet: "#1a0d2a"
  anime-horizon: "#7a0d1c"
  anime-horizon-hot: "#e0253a"
  anime-star: "#b9b3d6"
  anime-core: "#e6d4ff"
  anime-air: "#b3152b"
  anime-air-edge: "#ff5a5a"
  anime-ocean: "#0c1a33"
  anime-ocean-deep: "#060c1e"
  anime-window: "#131019"
  anime-crimson: "#e0475a"
  anime-select: "#a3162d"
typography:
  title-card:
    fontFamily: "var(--font-headline): Noto Serif, wdth 62.5 (both modes)"
    fontSize: "clamp(4rem, 12vw, 10rem)"
    fontWeight: 700
    lineHeight: 0.88
    textTransform: "uppercase"
  title-kicker:
    fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "clamp(1rem, 1.8vw, 1.375rem)"
    fontWeight: 700
    textTransform: "uppercase"
  headline:
    fontFamily: "var(--font-headline)"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 0.95
    textTransform: "uppercase"
  wordmark:
    fontFamily: "var(--font-headline)"
    fontSize: "20px"
    fontWeight: 700
    textTransform: "uppercase"
  title-data:
    fontFamily: "Newsreader"
    fontStyle: "italic"
    fontSize: "clamp(1.0625rem, 1.6vw, 1.3125rem)"
  body-long:
    fontFamily: "SF Pro Text, -apple-system, system-ui, Segoe UI, Roboto, sans-serif"
    fontSize: "17px"
    lineHeight: 1.6
  body:
    fontFamily: "SF Pro Text, -apple-system, system-ui, Segoe UI, Roboto, sans-serif"
    fontSize: "15px"
    lineHeight: 1.55
  orbit-word:
    fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.14em"
    textTransform: "uppercase"
  label:
    fontFamily: "var(--font-label): Comic Neue 700 (Manga) / SF Pro 500 (Retro Anime)"
    fontSize: "11px"
    letterSpacing: "0.04em"
    textTransform: "uppercase"
  caption-title:
    fontFamily: "SF Pro Text (Manga window title strip)"
    fontStyle: "italic"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.06em"
    textTransform: "uppercase"
rounded:
  none: "0px"
  dot: "9999px"
  anime-window-top: "9px"
spacing:
  frame-top: "56px"
  frame-bottom: "48px"
  gutter: "8px"
  panel-pad: "20px"
  rule-thick: "6px"
  rule-line: "1.5px"
---

# Design System: Rafif Fathi — "Ink Broadcast"

## Overview

The site is the opening of a late-90s TV anime. The sky is black space with a **starburst core**: a white point with long, thin cross-rays and a ring whose dots are the navigation. The site opens on a **splash title card** (the name, held while the page loads); opening a section sends its files flying out from the core, with no title card.

Two colour modes, switched by the palette icon in the top bar:

- **Manga** (default, `html[data-mode="ink"]`): a printed black-and-white page. Black sky and paper-white line art; middle tones are printed (dot screens, hatching, dither). Windows are white **narration caption boxes** with black lettering. One colour is allowed: the aliens' red glow.
- **Retro Anime** (`html[data-mode="anime"]`): painted 90s cel animation in a dark, gloomy palette. Near-black violet space, a blood-red horizon, violet-white light, hard cel shading, a film finish. Windows are dark Y2K gel sheets with crimson accents.

Switching modes is a **recolour**: the new palette spreads as a circle from the press (a view transition, 720ms, `recolor-spread`). It's instant when motion is paused, reduced motion is preferred, or the browser lacks view transitions.

**Not borrowed from any show:** names, logos, characters, emblems, crosses, wing shapes, episode lettering, warning stripes or colour schemes. Only the techniques (title-card typography, screentone, cel lighting, film finish) are used.

## Information architecture

The orbit is the only navigation: four sections (`ORBIT_VIEWS` in `lib/canvas.ts`). Each spills its files onto the sky.

| Section | Files | Weight |
|---|---|---|
| **Work** | one folder per case study (from the CMS, or the static fallback) | the core |
| **About** | about.txt, cv.pdf, Career, Education | what matters |
| **Personal** | kanza.jpg, Music, Photos, Watchlist, readme.txt | the extras |
| **Contact** | Email, LinkedIn, contact.txt | |

`?view=notes` (the old section) resolves to Personal (`resolveViewId`). Career and Education open the Notes window on that folder.

## Colors

### Manga
- **Ink** `#000000`: sky and title cards. **Paper** `#f3f1ec`: text, line art, the ring, icons over the sky. **Flash** `#ffffff`: the starburst's centre and the one-frame impact flash only.
- **Paper dim / faint** (`#bdbab3`, `#7d7b76`): quieter text only, never fills.
- **Inside windows** the tokens flip (`.window-glass`): sheet `#fbfaf6`, text `#0b0b0b` / dim `#393836` / faint `#5a5853`, sidebar `#f2f0ea`, hover `#e9e6de`, cards `#f4f2ec`, rules `#cdc9c0`. Lowest measured window text: 6.8:1.
- **Alien glow** `#ff2f45`: the only colour in Manga, so the obstacles stand out against the black sky (see Core Run).
- Signal, sodium and coolant fall back to paper (coolant to paper-dim), so components use them without checking the mode.

### Retro Anime
- **Sky:** `#05040b` into violet `#1a0d2a`, a blood-red band over the limb (`#7a0d1c` to `#e0253a`). Stars `#b9b3d6`. Core and exhaust violet-white `#e6d4ff`.
- **Planet:** dark oceans `#0c1a33` / `#060c1e`, land `#1f2a26`, clouds `#8a8fa6`, under red air `#b3152b` with edge `#ff5a5a` (`PAINT` in `engine.ts`).
- **Fills outside windows** (case pages, inputs): violet steps `#131019` (panel), `#1d1926` (input), `#2b1f2e` (hover), `#1a1622` (card), rules `#352f40`.
- **Windows:** sheet `#131019`, text `#ece6f2` / `#b6aec4` / `#918aa1`, sidebar `#0e0c14`, edge `#3d3448`. Accents lifted for the dark sheet: signal `#ff6072`, sodium `#f5a33a`, coolant `#5fd3dc`. Lowest measured window text: 5.69:1.
- **Crimson** is the action colour: selection `#a3162d` with white (7:1), progress `#e0475a`, nav icons `#ff6b7d`, app tiles, the Start race pill and the close bead.
- Roles on the sky: signal `#f45a5c` (held orbit node, shields, title-card data line), sodium `#f5a33a`, coolant `#5cc2d6` (footer clock).

### Named Rules
**The Two Value Rule (Manga sky and chrome).** Over the sky, a grey is printed (dots, lines, hatching), never a flat fill. Inside caption boxes, quiet greys are allowed for text, rules and hover, as on a printed page.

**The No Glow Rule (Manga).** No blur, bloom, gradient or shadow. Light is drawn: rays, rings, speed lines. One exception: the aliens' red danger glow.

**Retro Anime light.** Gradients only on the sky and title-card ground; glow only on light sources (core, rays, horizon, exhaust, speed lines, titles).

## Typography

Fonts are set through mode-aware variables in `globals.css`:

| Role | Variable | Manga | Retro Anime |
|---|---|---|---|
| Headlines (title cards, wordmark, window and case headings) | `--font-headline` (`.font-display`) | Noto Serif bold at `wdth` 62.5 (about 82% width), natural spacing | the same serif (chosen December 2026 over Helvetica), with the violet-white glow on title cards |
| Labels (clock, coordinates, file names, data, kickers in windows) | `--font-label` (`.font-mono`) | Comic Neue 700, like hand lettering | SF Pro 500 |
| Reading text | `--font-text` | SF Pro | SF Pro |
| Title-card data line | `--font-newsreader` | Newsreader italic | Newsreader italic |
| Title-card kicker, orbit words | `--font-title` | Helvetica Neue | Helvetica Neue |

Fonts load through `next/font/google` in `layout.tsx`: Comic Neue (400, 700, italic), Noto Serif (with the `wdth` axis) and Newsreader. Helvetica and SF Pro are system faces.

### Hierarchy
- **Title card:** clamp(4rem, 12vw, 10rem), 700, caps, leading 0.88, left aligned, balanced wrap. Manga: flat paper, no shadow. Retro Anime: violet-white and crimson glow (`.title-print`). As the case-page header: clamp(3rem, 8vw, 6.5rem).
- **Headline:** 1.75rem caps (about.txt name, Kanza). Display: clamp(2rem, 4vw, 2.75rem) for level-1 case headings.
- **Body long:** 17px / 1.6, 34rem column (case pages). **Body:** 15px / 1.55 (windows).
- **Labels:** 11px caps, +0.04em.
- **Orbit words:** Helvetica 600, 12px (11px on phones), caps, +0.14em, with a 4px ink knockout stroke.

### Named Rules
**The Left Rule.** Title cards are left aligned and never centred.

**The One Line Rule.** Title-card copy is real copy only: the splash carries exactly the user's three lines; case headers show no subtitle. The data line is facts, not a subtitle.

## Layout

- **Top bar** (`.top-frame`, transparent over the sky): socials at left, the wordmark centred, three bare icon controls at right (colour mode, pause, full screen). The controls have no box; they dim slightly on hover, get a 1.5px focus ring, and show state in the icon and `aria-pressed`.
- **Status footer:** plain white label caps, no boxes or knockouts, with a tight dark text shadow (a 1px edge plus a 3px blur) so they read over the planet's clouds: coordinates and Jakarta clock at left, "UX Designer" at right. The case-page footer also says "UX Designer".
- **Planet floor:** a planet limb along the bottom, at most 17% of the height. Manga prints it as a 45° dot screen (3px cells) with a blaze of light along the limb (18px). It sinks away when Core Run starts. The Manga sky holds only stars, the core and the planet.
- **Files on phones:** a loose scatter in the space around the orbit (`placeFilesCompact`), never a row or column, never touching; the same spots every visit. Rows only when the screen is too small.
- **Windows:** draggable by the title bar, maximisable, closable; bottom sheets on phones.
- **Files:** one click or tap opens a file. Files can also be dragged; a press that becomes a drag (past the drag threshold) never opens.
- **Case pages:** title-card header (`TitleStack` as the `h1` with a Newsreader data line), a 6px rule, the framed banner, a facts column (label caps over 15px values) beside a 34rem story column. The footer matches the home footer.

## Shapes

Square everywhere in Manga; only dots are round. Retro Anime windows have 9px top corners, and its icons and pills are rounded. Strokes: 1.5px for lines, rings, icons and Manga borders; 6px for rules.

## Motion

Limited animation: frames are held and change in steps.

- **Splash** (`Splash` in `TitleCard.tsx`): on first load only, a broadcast-style title card with three lines, exactly as the user wrote them: "Portfolio" in the headline face (clamp(2rem, 5.5vw, 4.5rem)), "RAFIF FATHI" huge under it (`.title-print`), then "UX Designer" in bold Helvetica (clamp(1.25rem, 2.6vw, 2.125rem)). Rendered from the first paint, it holds until the page and fonts are ready (at least 1.2s, at most 3.5s), then cuts to the site. Once per visit (client-side returns home skip it); any click or key skips it. A still frame, so it shows even under Pause motion. Decorative (`aria-hidden`).
- **Section change:** no title card. The previous files clear (0.22s ease-in) and the new section's files fly out from the core on a smooth ease-out (0.55s, 35ms stagger). Held frames read as stutter at this speed, so they are not used here. Windows fade and scale up from 0.97 (0.22s ease-out) and close on a cut.
- **Mode recolour:** see Overview.
- **Flash frame:** one inverted frame (`lib/flash.ts`, 50ms difference blend) on a Core Run hit and a completed hold ring. At least 400ms apart (WCAG 2.3.1).
- **Drift:** the orbit turns once every 180s.
- **Pause motion** holds everything: no title cards, flashes, drift, film grain or render loop. Core Run keeps its own motion because it is started deliberately.

## Components

### Title Card
`components/TitleCard.tsx`: full-screen ink with the stack at left, 8vw in: an optional Helvetica kicker, the title, an optional Newsreader data line, and an optional subtitle. The full-screen card is only used for the first-load splash. `TitleStack` is the same stack without the ground (case headers, the Core Run result card). Retro Anime's ground is a gradient through `#12081e` and `#3a0c1e`.

### Orbit and Core
- Starburst (`drawStarburst` in `engine.ts`): a white point, four long hairline rays at uneven angles, a seeded crown of sixteen short spikes. Hard edges in Manga; a halo in Retro Anime.
- Ring (`canvas/Orbit.tsx`): a 1.5px circle with four 7px nodes (10px when armed), a hold ring that fills clockwise, and a draggable handle on the core.

### Windows
- **Title bar (every window and popup, both modes):** controls at the left (close, then expand), the title centred over the whole bar, and an empty right column as wide as the controls so the centring is true. Used by windows, the Watchlist details panel and the passcode prompt.
- **Manga caption box** (`.window-glass`): white sheet, 1.5px black border, no shadow or outline. The title strip (`.panel-strip`) is the caption's lettering: SF italic 600, 12px caps, 0.06em, ruled off with one 1.5px line. Buttons inside are black outlines inverting to black on hover. The details panel, passcode prompt and toasts use the same box.
- **Retro Anime dark gel:** sheet `#131019`, 1px edge, 9px top corners, a deep shadow with a faint crimson edge glow. Pinstriped title bar (`#2a2433` / `#1e1a26`) with the title centred in SF 13px, two beads at left (close crimson, expand violet `#5b3aa8`), glyphs on hover or focus. Not the three-colour traffic-light set.
- **Inside windows** (`components/term/Term.tsx`): `TermBox` (an outlined region, label set into the top rule), `FieldRow` (label and value joined by a dotted leader), `MenuIndex` (`[01]` numbers), `ImagePlaceholder` (screentone in Manga, dark violet-grey in Retro Anime).
- **Pictures** (`.dither` with `DitherFilters`): Manga prints an ordered 4×4 Bayer dither in 1px cells across four tones (`#000000`, `#4b4a47`, `#a4a29d`, `#f3f1ec`), so pictures look printed but stay readable. Retro Anime keeps colour.
- **Icons:** square-ended strokes in Manga; round in Retro Anime, with crimson nav icons (`[data-nav]`) and crimson app tiles (`.app-tile`).

### Apps
- **Notes:** one list grouped under folder headings (label caps with a count), each row an index, title and date; a reader with a "Folder · date" label line. Phones: list → note. Holds Career and Education.
- **Music:** cover tiles sit on the image placeholder; loading bars are screentone (Manga) or a soft gradient (Retro Anime). Now playing shows the song's own album art. Progress follows `--progress`.
- **Watchlist** (`apps/Netflix.tsx`): an original app: a featured film, labelled shelves of numbered posters, a details window with a `File` box. Nothing taken from a streaming service's look.
- **Readme:** how the site works (the orbit, windows, Start race, the top-bar controls, what's in each section).
- **CV:** cv.pdf opens the PDF in a new tab.

### File Objects (`canvas/FileObject.tsx`)
- **Manga:** dithered 1-bit illustrations, each a tone map lit from the upper left, printed through a Bayer threshold (`Dithered`): page with curled corner and type, record, camera, envelope, clapperboard, framed print. **Folders are clean line art**: an ink back with a 1.5px paper outline and tab, a solid paper front with one ink lip line; a project image sits in the front, dithered.
- **Retro Anime:** an original Y2K glossy set (`canvas/GlossIcons.tsx`): gel folders holding the project picture, sheets with type badges, a rainbow disc, a silver camera, a glossy envelope and clapperboard, a white-bordered print. No system or brand icons.
- Both sets are rendered and CSS shows one (`.icon-ink`, `.icon-anime`), so there's no flash on first paint. Captions: label caps on an ink knockout (Manga), white sentence-case on a dark pill (Retro Anime); selected inverts (Manga) or turns crimson (Retro Anime). Hover tilts -5° in two held frames.

### Buttons
- `.ink-control`: square, inverting on hover.
- **Start race** (`.race-trigger`): Manga, a white caption box with black italic caps, inverting on hover. Retro Anime, a crimson gel pill (`#e0475a` to `#6e0c1c`).

### Core Run (`galaxy/engine.ts`)
No scene lights. One print shader (`TOON_FRAG`): Manga prints each side as paper, ink, screentone or hatching, with paper line art (a back-face shell). Retro Anime uses three hard cel values (violet shadow, base, warm highlight), a white glint and a crimson back-light rim.
- **Ship:** an original winged fighter: hexagonal hull, diamond nose, visor slit, two rails, two pairs of blade wings in held poses (cruise, spread on boost, folded on brake).
- **Rocks:** ink with paper hatching (Manga); mauve stone (Retro Anime).
- **Aliens** (the moving obstacles): an original red alien, with a domed mantle, three crown bumps, two big eyes and six jointed tentacles that ripple. Manga: screentone with paper line art plus a **red danger glow**, a crisp `#ff2f45` line just past the paper line and a soft red halo (`GLOW_FRAG`, `glowShell`), the one colour in the Manga sky. Retro Anime: a red cel pair (`#e8414a` / `#6e1430`), no glow.
- **Shots:** a pair of solid bolts from the rails in the exhaust's colour. An alien takes three: each hit swells it for a twelfth of a second and tears off two tentacles, the third bursts it into a flat drawn star held in three sizes. Rocks stop shots. No flash frame.
- **Touch controls** (`TouchControls.tsx`): a see-through stick (bottom left) and fire button (bottom right), handheld-emulator style. Round in both modes, because they stand for physical parts: a 1.5px `--paper` ring over 35% ink, no blur or shadow; the fire button takes `--signal` and fills while held.
- **Speed lines:** thin radial wedges, redrawn on twos, sparse even at full boost.
- **Hit:** one flash frame plus shake; hits at least 1.4s apart. **Finish:** the core floods the screen, then the result card (`TitleStack`, kicker "Core Run", "Arrived" or "Run over"), with "Run again" and "Back to desktop".
- **HUD:** label caps on ink knockouts, square shield pips, a 1.5px progress rule.

### Retro Anime film finish
`.film-layer` in `GalaxyBackground`, behind the UI only: a dark crimson cast (`rgb(120 18 52 / .28)`, soft-light), lifted blacks (`rgb(28 14 40 / .14)`, screen), and grain (fractal noise, 22%, overlay) that jumps in `steps(6)`; a static 7% grain also sits on `body::after`. Frozen when paused.

## Do's and Don'ts

### Do
- Print middle tones over the Manga sky with dots or lines.
- Keep title cards left aligned, with huge size contrast against one small line.
- Use hard cuts, and held frames only where motion is slow enough to read them (hover tilt, film grain); make every animation stoppable by Pause motion.
- Keep flashes rare, small and at least 400ms apart.
- Measure text contrast in both modes after any colour change (4.5:1 minimum).

### Don't
- Use glow, gradients, blur or shadows in Manga, apart from the alien glow.
- Round corners in Manga.
- Borrow any show's or brand's names, logos, emblems, characters or exact typefaces.
- Invent copy. Title-card subtitles and window text come from real content or are approved.
- Let a title card block someone who wants to skip it.
