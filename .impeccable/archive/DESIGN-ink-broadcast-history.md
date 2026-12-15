---
name: Rafif Fathi
description: A product designer's portfolio drawn as a 90s anime title sequence. Black ink space, a starburst core, and sections that open like episode cards.
status: built: Ink Broadcast (8 steps) plus the Manga and Retro Anime revision (5 steps), all verified December 2026; the shipped "Night Sky" system is archived at .impeccable/archive/DESIGN-night-sky.md
colors:
  ink: "#000000"
  ink-panel: "#0a0a0a"
  paper: "#f3f1ec"
  flash: "#ffffff"
  paper-dim: "#bdbab3"
  paper-faint: "#7d7b76"
  anime-sky-top: "#0e1240"
  anime-sky-violet: "#3a2a78"
  anime-horizon: "#d8343f"
  anime-horizon-hot: "#ff6a4a"
  anime-ground: "#e9dcd6"
  anime-cel-paper: "#f4ecdc"
  anime-cel-shadow: "#a7a2b4"
  anime-line: "#17142c"
  anime-star: "#cdeff5"
  anime-air: "#4f9dff"
  anime-air-edge: "#d6ecff"
  anime-ocean: "#2a5fc4"
  anime-ocean-deep: "#163a8a"
  anime-signal: "#f45a5c"
  anime-sodium: "#f5a33a"
  anime-coolant: "#5cc2d6"
typography:
  title-card:
    fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "clamp(4rem, 12vw, 10rem)"
    fontWeight: 700
    lineHeight: 0.88
    letterSpacing: "-0.035em"
    textTransform: "uppercase"
  title-card-small:
    fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "clamp(1rem, 1.8vw, 1.375rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.01em"
    textTransform: "uppercase"
  display:
    fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "clamp(2.5rem, 6vw, 5rem)"
    fontWeight: 700
    lineHeight: 0.9
    textTransform: "uppercase"
  headline:
    fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1
    textTransform: "uppercase"
  wordmark:
    fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.01em"
    textTransform: "uppercase"
  subtitle:
    fontFamily: "SF Pro Text, -apple-system, system-ui, Segoe UI, Roboto, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.45
  body-long:
    fontFamily: "SF Pro Text, -apple-system, system-ui, Segoe UI, Roboto, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "SF Pro Text, -apple-system, system-ui, Segoe UI, Roboto, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
  orbit-word:
    fontFamily: "Helvetica Neue, Helvetica, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.14em"
    textTransform: "uppercase"
  data:
    fontFamily: "Comic Neue (Manga) / SF Pro (Retro Anime)"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.04em"
    textTransform: "uppercase"
    fontFeature: "\"tnum\""
rounded:
  none: "0px"
  dot: "9999px"
spacing:
  frame-top: "56px"
  frame-bottom: "48px"
  gutter: "8px"
  panel-pad: "20px"
  rule-thick: "6px"
  rule-panel: "3px"
  rule-line: "1.5px"
components:
  panel:
    backgroundColor: "{colors.ink-panel}"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    border: "3px solid {colors.paper}"
  panel-titlebar:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.data}"
    height: "28px"
  control-button:
    backgroundColor: "transparent"
    textColor: "{colors.paper}"
    rounded: "{rounded.none}"
    size: "32px"
  control-button-hover:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  file-caption:
    textColor: "{colors.paper}"
    typography: "{typography.data}"
  file-caption-selected:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  orbit-ring:
    stroke: "{colors.paper}"
    strokeWidth: "1.5px"
  orbit-node:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.dot}"
    size: "7px"
  title-card:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.title-card}"
---

# Design System: Rafif Fathi — "Ink Broadcast"

> **Status: built.** All eight steps are done and verified (step 8, December 2026), and the Manga and Retro Anime revision below is built and verified (its step 5): ink and Cel modes, desktop and phone, contrast, flash timing and Pause motion. The old system is archived at `.impeccable/archive/DESIGN-night-sky.md`; the sidecar is `.impeccable/design.json`. The migration plan is kept at the end of this file as a record.

## Revision: Manga and Retro Anime (December 2026, built)

Two changes to the built system, so the site reads as manga and 90s TV anime in general, not as one show.

**1. The title changes.** The squeezed, stacked condensed serif (Noto Serif Display at `scaleX(0.72)`, one word per line, ragged sizes) is the element that most reads as Evangelion. It goes, everywhere the title face is used: title cards, the wordmark, case headers, panel and case headings, orbit words.
- **Done (December 2026):** the title face is **Helvetica Neue**, chosen in an A/B against the condensed serif (`.impeccable/review/title-ab2/board.png`). Dela Gothic One, Potta One, Reggae One and Zen Dots were the earlier shortlist (`.impeccable/review/title-ab/board.png`).
- Composition: bold, natural width (no squeeze), words wrap naturally (balanced), leading 0.88, tracking -0.035em. In Manga mode the title takes a hard offset print (`.title-print`). Retro Anime adds an optical glow in step 4.
- Kept: left alignment, the mono kicker and data lines, the One Line Rule.
- **Body text (December 2026):** SF Pro replaces Newsreader after the body-font A/B (`.impeccable/review/font-ab/`). With Helvetica titles the site is sans, with Geist Mono for data.
- **Title data line (December 2026):** the line under every title (section index and file count, case number and discipline, Core Run time and best) is Newsreader italic, sentence case, 17–21px (`clamp(1.0625rem, 1.6vw, 1.3125rem)`), tabular figures, in signal (sodium in Retro Anime). Newsreader is loaded only for this line (`--font-newsreader` in `layout.tsx`). Elsewhere, data stays Geist Mono.

**2. The mode switch becomes Manga versus Retro Anime.** Cel mode (the same ink frames recoloured) is replaced by a mode with its own rendering, taken from painted 90s cel anime:
- **Sky:** an airbrushed gradient, deep blue at the top through violet into a hot red horizon band, then a pale warm ground. Stars in white and pale cyan.
- **No dither in Retro Anime (December 2026):** the mode is painted, not printed. A slight ordered dither on the sky and planet was tried and removed; pictures stay in colour (`.dither` is only a light colour grade here); the dithered desktop icons are Manga only.
- **Planet:** an Earth seen from orbit (December 2026, after the user's orbit reference): a rounder globe (radius 1.3x the long side), blue oceans in two flat depths, green continents with one shadow step, white cloud swirls with a pale blue shadow step, a blue atmosphere glowing over the limb with a bright edge line, and the globe dimming gently toward the bottom edge (no hard night shape or dark footer strip; the footer reads on its own ink knockouts). Sky over it is dark space warming to violet, with blue air just above the limb; the earlier red horizon and sky cumulus are gone. Colours: ocean `#2a5fc4`/`#163a8a`, land `#3f7a62`/`#2c5a4e`, cloud `#f1f6ff`/`#a9bde6`, air `#4f9dff`, air edge `#d6ecff`, night `#0a1238` (`PAINT` in `engine.ts`).
- **Light:** glow is allowed here, on light sources only: the core and its rays, the horizon band, exhaust, speed lines and the title. Done as an optical halo, not a UI shadow.
- **Panels:** CRT terminals lit in cyan-blue phosphor on a deep navy screen (December 2026; they replaced the pale cel-paper panels with a red strip). See Panels / Windows.
- **Figures:** the ship and rocks cel-shaded in flat colour, one hard shadow step, a soft rim light.
- **Grain:** a fixed film grain over everything, no flicker.

Not taken from the references: any show's names, logos, characters or emblems; octagon or hexagon shields; crosses; the purple-and-green mech palette.

Rules by mode: the Two Value Rule and the No Glow Rule hold in Manga mode only. Retro Anime allows airbrushed gradients on the sky and title-card ground, and glow on light sources. Both modes keep square corners, no blur on UI, no soft drop shadows (a hard cel shadow is fine), Pause motion, and the flash limits.

### Revision build plan
1. **Title face. (Done.)** Helvetica Neue as `--font-title` in `globals.css` (Noto Serif Display removed from `layout.tsx`); `TitleCard.tsx` reworked (no squeeze or forced stack, `.title-print` offset, subtitle under the title); wordmark, case header, countdown and orbit words updated; tokens updated here.
2. **Mode tokens. (Done.)** Rename Cel to Retro Anime (`data-mode="anime"`, the toggle's label, the saved value; a saved `cel` maps to `anime`); new tokens: sky top, violet, horizon red, ground, cel paper, cel shadow grey, line ink, signal red, sodium amber. Built in `globals.css` (`html[data-mode="anime"]`, the `anime-*` tokens), `ThemeProvider.tsx`, `Frame.tsx` (toggle label "Retro anime colours"), the pre-paint script in `layout.tsx`, and `PALETTES.anime` in `engine.ts`. Role tokens still map onto the sky colour for panels until step 4.
3. **Painted sky. (Done.)** In `galaxy/engine.ts`, all switched by one `painted` flag that `setMode()` sets, so Manga mode is untouched:
   - `SKY_FRAG`: a full-screen quad drawn first (render order -10). An airbrushed gradient measured from the planet's edge (hot orange at the horizon, red, violet, then sky top), with fbm cumulus banked along the horizon, lit warm from below and violet on top, kept clear of the core. Clouds drift only while motion is on; with Pause motion they freeze and the loop stops.
   - `LIMB_FRAG`, painted branch: a glowing horizon band over the edge (horizon red to hot orange, fading into the sky), the ground as pale cel paper with one hard cel-shadow step, a hot rim where the light grazes it, then a hard terminator into dusk. The footer strip stays dusk, so the footer reads.
   - `drawStarburstGlow()`: a halo plus the four long rays drawn with a canvas blur, added under the hard starburst in the core colour. Glow is on the core and its rays only.
   - Stars take a new `star` palette role: paper in Manga, pale cyan (`#cdeff5`) in Retro Anime.
   - The sky and the horizon share the planet geometry (`PLANET_COMMON`), so both sink away together when a run starts.
4. **Retro UI and Core Run. (Done.)**
   - **Panels** (superseded December 2026 by the CRT terminals under Panels / Windows; `.cel-surface` keeps this treatment) (`globals.css`, `html[data-mode="anime"] .window-glass` and `.cel-surface`): the colour tokens are scoped to the panel and inverted, so everything inside turns dark on light without knowing the mode. Cel paper ground, line-ink text and 3px border, no outer knockout, one hard 8px cel-shadow offset (`#a7a2b4`, no blur), and a signal-red title strip with cel paper text (5.4:1). Darkened accents inside: signal `#b8222c`, sodium `#874806`, coolant `#10606a`, paper-dim `#463f5e`, paper-faint `#5a5474`; every text token passes 4.5:1 on every panel fill. Screentone prints as one flat cel shadow.
   - **Title cards** (`.title-card-ground`, the section card and the Core Run result card): Earth from orbit, matching the planet (December 2026): deep space falling through navy to blue air (`--anime-air`), a bright limb line (`--anime-air-edge`), then ocean (`--anime-ocean`, `--anime-ocean-deep`) along the bottom edge. The data line takes sodium (6.3:1 measured); name 13.2:1, title 11.7:1. `.title-print` becomes a pale blue glow (air edge inner, air outer) over a short line-ink offset. The earlier red sunset is retired.
   - **File glyphs**: flat cel colour; the screened back panels print as one violet shadow (`#8f86b8`). Pictures keep their colour in Retro Anime and print greyscale in Manga.
   - **Core Run** (`engine.ts`): ships and rocks are painted, not printed: a flat colour between dusk and cel paper, plus a hard warm rim light on the silhouette. Outlines are line ink. The player's exhaust gets additive glow sprites in the core colour. Speed lines are warm light (`#ffd9a8`) with a soft halo. The same `painted` flag switches all of it, so Manga is untouched.
   - **Film grain**: a fixed SVG-noise layer on `body::after`, 7% overlay, never animated, Retro Anime only.
5. **Verify. (Done, December 2026.)**
   - Contrast, measured on live elements in Retro Anime: every visible text element in the about, contact, readme, CV, Kanza and Music panels, the home frame and the Lumona case page passes 4.5:1 (lowest 5.41, signal red on cel paper). Title cards: cel paper on the dusk gradient at the title's height is 10:1 or more, sodium data 5.7:1 or more. Left as they were then: the Watchlist kept its own dark styling (since rebuilt; see Panels / Windows); Photos captions are white on a 65% black scrim, on hover only.
   - Glow and paint cost, GPU timer, phone viewport (656 x 1421 px at DPR 1.75), on the Mac's GPU: Manga 0.58 ms a frame, Retro Anime 1.16 ms (median; p90 2.6). The cloud noise now runs only inside the cloud bank, clear of the core. Phone GPUs are several times slower; this should still sit well inside a 16.7 ms frame, but it has not been measured on a real phone.
   - Pause motion in Retro Anime: no title card, no flash, no running CSS animation, clouds frozen, grain static, render loop stopped. Reduced motion takes the same path when no preference is saved.
   - Detector: clean on `/`, `/work/lumona` and `/work/invitation`, and on the changed source files. The URL scans load fresh, so they see Manga; Retro Anime's styles were covered by the source scan of `globals.css`.
   - Sidecar `.impeccable/design.json` refreshed.

## Overview

**Creative North Star: "Ink Broadcast"**

The site becomes the opening of a late-90s TV anime, printed in black ink. Space is a solid black fill, as in a manga panel. The core is no longer a soft glowing disc: it is a **starburst**, a white point with long, thin cross-rays and a clean ring with small satellite dots around it, drawn as an ink illustrator would draw a sun seen from orbit. That ring *is* the navigation orbit: the four words sit on it, and the dot on the core is the one you drag.

Opening a section is an **episode cut**. A full-screen black title card flashes up with the section name in huge bold grotesque capitals, printed with a hard offset, and one small line of text under it. Then it hard-cuts to the files. Windows are **manga panels**: square, black, framed by a thick white border, with a white title strip. Long pages are cut into horizontal panels separated by thick white rules.

Everything on screen is **two values**: ink and paper. Greys never appear as flat fills. Where a middle tone is needed it is printed: halftone dots, screentone or hatching, as it would be on a page. A second colour mode, Retro Anime, paints the frames as 90s TV cel animation (see Revision).

**Key Characteristics:**
- **Two values only.** Black ink and white paper; middle tones are dot screens or hatching, never a flat grey.
- **Bold grotesque title cards, left aligned.** Extreme size contrast between the title and the small text line under it.
- **Hard cuts, held frames.** Motion is limited animation: holds, snaps and steps, not long eases. One flash frame is allowed for an impact.
- **Thick rules and square corners.** Panels have 3px white borders and 6px rules between them. Nothing is rounded except dots.
- **Label face for data, caps and small.** Clock, coordinates, file names and window titles are 11px caps in `--font-label` (comic lettering in Manga, SF in Retro Anime).
- **No glow, no gradient, no blur in Manga.** Light is drawn as rays, rings and screentone. Retro Anime allows an airbrushed sky and glow on light sources and titles only.

### Reading the references

| What the references do | What it becomes here |
|---|---|
| Sun seen from orbit: a white point, four long thin rays, a circle with small dots on it | The core: a starburst sprite in the WebGL sky. The circle is the orbit ring, and its dots are the four section nodes |
| Atmosphere drawn as a band of screentone; the planet as cross-hatched ink strokes | A screentoned planet limb along the bottom of the sky, where the road used to be. It gives the sky a floor without blocking the centre |
| Title card: black ground, huge bold grotesque capitals with an offset print, left aligned | The section title card, the case-page title, and the Core Run result card |
| One small line of text with the title | One subtitle line per title card, in SF Pro, under the title |
| Panels on the right separated by thick white bars | Panels (windows) with 3px white borders; case pages cut by 6px white rules |
| Dry-brush ink, motion swirls, concentric ripples | Speed lines in Core Run. (A concentric ripple when a file opens was considered and not built.) |

What is **not** taken from the references: their names, logos, characters, episode numbering, the exact title-card typeface, hexagon emblems or black-and-yellow warning stripes. The site translates the *style* of 90s anime print and broadcast; it does not reproduce any one show's identity.

## Colors

The palette is two values plus a printed middle. The Retro Anime tokens belong to that mode only.

### Primary
- **Ink** (ink, `#000000`): The sky, the title cards and every panel fill. Pure black, as in a solid manga fill.
- **Paper** (paper, `#f3f1ec`): All text, rules, borders, the orbit ring, nodes and icons. Slightly warm, like newsprint, so large areas of it don't buzz against pure black.

### Secondary
- **Flash** (flash, `#ffffff`): Only for the starburst's centre and for a one-frame impact flash. Never for text.

### Tertiary (printed tones, not fills)
- **Paper Dim** (paper-dim) and **Paper Faint** (paper-faint) exist for one purpose: secondary text that must read as quieter (subtitle lines, footer, hints). They are never used as background fills.
- Middle tones in surfaces are **screentone**: CSS `radial-gradient` dot patterns or an SVG pattern at 10%, 30% and 60% dot coverage, in paper on ink. In the WebGL sky, only the planet limb has middle tones, and its own shader prints them as a dot screen. There is no full-screen halftone pass: the stars and starburst are already two values, and a pass would only soften their hairlines.

### Retro Anime mode
Toggled by the palette button in the top frame ("Retro anime colours", pressed when on), saved in `localStorage` as `portfolio-mode` = `anime`, and set on `<html data-mode="anime">` by an inline `<head>` script before first paint. A saved `cel` (the earlier name) reads as `anime` and is rewritten on the next save. Manga (`ink`) is the default.

The painted world (named tokens, used from step 3 on):
- **Sky Top** (`#0e1240`), **Sky Violet** (`#3a2a78`), **Horizon** (`#d8343f`) and **Horizon Hot** (`#ff6a4a`): the airbrushed sky, top to horizon.
- **Ground** (`#e9dcd6`): the pale ground under the horizon.
- **Cel Paper** (`#f4ecdc`), **Cel Shadow** (`#a7a2b4`) and **Line** (`#17142c`): panels from step 4: paper fill, one flat shadow step, ink line.
- **Star** (`#cdeff5`): the pale cyan of the stars.

Role tokens (what components read):
- `--ink` is Sky Top; `--paper` is Cel Paper; panel, input, hover and card fills are blue steps from `#121650` to `#1f235e`.
- **Signal** (`#f45a5c`): the selected or held orbit node and its ring, the shield pips, the title card's data line. 5.5:1 on the sky.
- **Sodium** (`#f5a33a`): the starburst core and the ship's exhaust. 8.6:1.
- **Coolant** (`#5cc2d6`): the footer's coordinates and clock. 8.6:1.
- Every text token passes 4.5:1 on the sky and on panel fills (lowest: paper-faint on input, 4.85). On the hover fill, signal and paper-faint drop to about 4.4, so neither is used for small text there.

In ink mode signal, sodium and coolant fall back to paper (paper-dim for coolant), so components use them without checking the mode. The engine has the same roles (`bg`, `paper`, `core` in `PALETTES`, `galaxy/engine.ts`); `setMode()` rewrites every tracked colour in place, so switching needs no rebuild. Photos print greyscale in both modes.

### Named Rules
**The Two Value Rule (Manga).** If a surface needs a grey, print it: dots, lines or hatching. A flat grey fill is a bug. In Retro Anime, middle values are one flat cel-shadow colour instead.

**The No Glow Rule (Manga).** No blur, no bloom, no gradients, no shadows. Light is drawn: rays, rings, speed lines. Retro Anime allows the painted sky gradient, glow on the core, rays, horizon, exhaust, speed lines and titles, and one hard (unblurred) cel shadow under panels.

## Typography

**Display Font:** Helvetica Neue (700, 600), at natural width with tight tracking, for title cards, the wordmark, headings and the orbit words. It can't be served as a web font, so it is the installed copy on Apple devices and Arial elsewhere (close at bold weights). It replaced the squeezed condensed serif (Noto Serif Display), which read as one specific show.
**Text Font:** SF Pro Text (400, with italic), the system sans: SF Pro on Apple devices, Segoe UI or Roboto elsewhere. For reading, subtitles and window text. It replaced Newsreader after the body-font A/B.
**Data Font (December 2026):** Comic Neue in Manga (bold, like hand-lettered captions), SF Pro in Retro Anime (500); uppercase and tracked, for anything that is data. Set through `--font-label` (Geist Mono retired).

**Character:** The title cards shout and the text murmurs. Huge bold grotesque capitals, printed with a hard offset, against a single small line of text give the broadcast feel. Everything is sans: Helvetica for titles, SF Pro for reading, Geist Mono for data.

### Hierarchy
- **Title Card** (700, clamp(4rem, 12vw, 10rem) on a card, clamp(3rem, 8vw, 6.5rem) as the case header; leading 0.88, -0.035em, caps): natural width, balanced wrapping, left aligned, printed with `.title-print` (an ink offset then a 1.5px paper edge, like a misregistered second plate).
- **Title Card Small** (700, clamp(1rem, 1.8vw, 1.375rem), 1, -0.01em, caps): The one line above a card's title (the name), and the next-case link (at clamp(1.5rem, 3.6vw, 2.75rem)).
- **Display** (700, clamp(2rem, 4vw, 2.75rem), 0.9, caps): Level-1 headings inside a case.
- **Headline** (600–700, 1.75rem, 0.95–1, caps): Level-2 headings and panel titles (the name in about.txt, the name in the Wife panel). Level-3 case headings are mono data.
- **Wordmark** (700, 20px, caps, -0.01em): The name in the top frame.
- **Subtitle** (SF Pro 400, 17px, 1.45, max 24rem): The single line on a title card, under the title (Helvetica runs too wide to set it beside).
- **Body Long** (SF Pro 400, 17px / 1.6, column max 36rem): Case paragraphs and lists.
- **Body** (SF Pro 400, 15px / 1.55): Text inside panels.
- **Orbit Word** (Helvetica Neue 600, 12px, caps, +0.14em): The four words on the ring.
- **Data** (`--font-label`: Comic Neue 700 in Manga, SF Pro 500 in Retro Anime; 11px, caps, +0.04em): File names, window titles, clock, coordinates, the Core Run HUD.

### Named Rules
**The Left Rule.** Title cards are left aligned, wrap at natural width with leading under 0.9, and are never centred or squeezed.

**The One Line Rule.** A title card carries at most one subtitle line, and only real copy: About uses the CMS subtitle, Contact uses contact.txt's opening line (`CONTACT_LINE`). Work, Notes and the case pages have no such line, so they show none, never invented filler. Mono data (section index, file count, case number, discipline) is facts, not a subtitle.

## Layout

- **Frame:** The top frame (socials, wordmark, controls) and the status footer stay, restyled. The wordmark is uppercase bold Helvetica; socials and footer are 11px mono caps in paper-dim.
- **Sky floor:** A screentoned planet limb curves across the bottom of the sky, at most 17% of the height at its highest point (right of centre), lower to the left. It is drawn in screen space in `galaxy/engine.ts` (`LIMB_FRAG`):
  - a 45° dot screen, 4 css px per cell, with dot area equal to the tone;
  - an atmosphere band of thinning dots above the edge;
  - one solid hairline at the edge, with a lit rim just inside it;
  - seeded cloud bands, stretched along the limb and squashed toward the edge;
  - a body that darkens toward the bottom, kept in shadow behind the status footer.

  The planet hides the stars behind it. It sinks out of view as Core Run starts and rises back during the exit. With Pause motion on, it snaps back instead. Files don't reach it on desktop or phones; the Start tag sits on it with its own ink fill.
- **Panels:** Desktop windows become panels: square, 3px paper border, ink fill, 20px padding. Two open panels sit with an 8px gutter, like adjacent frames on a page. Phone sheets keep the bottom-sheet behaviour with a 3px top rule and square corners.
- **Case pages:** A title-card header (the printed title as the `h1`, then a Newsreader italic data line with the case number and discipline), a full-width 6px paper rule, then the banner in a 3px paper frame, printed in greyscale. The facts column beside the story is mono-caps labels over 15px SF Pro values. The story uses 17px SF Pro body text in a 34rem column (about 66 characters a line). Divider blocks become 6px paper rules, and quotes are SF Pro italic with a 3px paper bar. Images are framed and greyscale, with mono captions. The next-case link is a bold caps title above a 6px rule. The back link and footer match the home frame; the footer reads the name and "UX Designer".

## Elevation & Depth

The interface is flat. Depth exists only in the sky: the starburst, the ring, the star tunnel and the planet limb. Panels do not cast shadows. Separation comes from the 3px border and a 6px ink gap around a panel over the sky, a "knockout".

### Named Rules
**The Knockout Rule (Manga).** A panel over the sky gets a 6px ink outline outside its paper border, so stars never touch the frame. In Retro Anime the panel is pale, so it needs no knockout; it takes the hard cel shadow instead.

## Shapes

Square everything. Radii are zero except for dots (nodes, the handle, the cursor ball, star points). Strokes come in three weights: 1.5px line (orbit ring, hover line, icons), 3px panel border, 6px rule. File icons are solid silhouettes: paper fill, ink details, and screentone for any middle value (the folder front, a page's text lines).

## Motion

Motion is **limited animation**: an anime principle where frames are held and then change in steps.

- **Easing:** `steps(4)` to `steps(8)` for entrances (files arriving, panels opening), so they snap in a few held frames instead of sliding. Fades are replaced by cuts.
- **Episode cut:** Opening a section shows the title card for 700ms: a 1-frame cut in, a hold, then a hard cut to the files. A click or key press skips it. It plays at most once per section per visit.
- **Flash frame:** One inverted frame (paper and ink swapped) on impact: a Core Run collision and the moment a hold ring completes. At most one per action, never more than three per second (WCAG 2.3.1), and never over the full screen in paper white for more than one frame.
- **Speed lines:** In Core Run, concentrated lines radiate from the core in place of the warp streaks, denser with speed.
- **Ripple:** Opening a file sends 2 to 3 thin concentric rings out from its icon.
- **Drift:** The orbit still turns once every 180s.
- **Pause motion:** Holds everything on its last frame. No title-card animation (it is skipped), no flashes, no speed lines, no drift.

## Components

### Title Card (signature)
`components/TitleCard.tsx`. Full-screen ink with the stack at left, vertically centred, 8vw from the edge:
- the name in one small line;
- the section title, huge and printed with an offset;
- one Newsreader italic data line: *Section 03 / 04 · 5 files*;
- the subtitle, when there is one, in SF Pro 17px, under the title.

How it plays:
- It cuts in when a section is opened from the orbit, holds for 700ms (`TITLE_CARD_MS`), and cuts out. There is no fade.
- Any click or key skips it. The key is captured, so Escape skips the card without also leaving the section.
- It plays once per section per visit. It is skipped entirely under Pause motion or reduced motion, and on a direct link or back/forward.
- It is decorative (`aria-hidden`): the section is already named by the orbit and the URL.
- It never holds interactive content.

`TitleStack` is the same stack without the full-screen ground; the case-page header uses it as its `h1`. The Core Run result screen uses it too, with the kicker "Core Run".

### Orbit and Core (signature)
- The core is a **starburst** painted once into a canvas texture in `galaxy/engine.ts` (`drawStarburst`): a white point, four long hairline rays at uneven angles (−28°, 151°, −104°, 79°; not a neat plus) reaching past the orbit, and a seeded crown of sixteen short spikes. Hard edges, no glow; it is the same drawing on every visit. It grows with the core in Core Run.
- Stars are hard-edged paper specks with no colour tints.
- The ring is the orbit: a 1.5px paper circle drawn in `canvas/Orbit.tsx`. The four nodes are 7px paper dots sitting on it (10px when armed), with a 1.5px ink edge so the ring breaks around them.
- The words sit outside the ring in the title face, 600, 12px (11px on phones), caps, +0.14em. A 4px ink stroke behind each word knocks it out of any ray drifting through.
- The hover line is a 1.5px paper line. The hold ring is a 1.5px arc that fills clockwise; the selected section keeps it full. (The flash frame on completion comes with step 6.)
- The handle stays a dot on the starburst's centre: ink with a 1.5px paper outline; dragged out over the sky it fills with paper.
- The orbit hint is 11px mono caps.

### Panels / Windows
**Chrome and app details per mode (December 2026):**
- **Top bar** (`.top-frame`): transparent over the sky in both modes, light text. Its three controls (colour mode, pause, full screen) are bare icons in the text colour, with no box, border or bead; a little dimmer on hover, a 1.5px focus ring for the keyboard. State shows in the icon itself (pause becomes play) and in `aria-pressed`. (A pinstriped menu bar, and then Start-race-style beads, were tried and dropped.)
- **Start race** (`.race-trigger`): Manga unchanged. Retro Anime: a gel-blue pill with a glossy top half, white sentence-case label.
- **Image placeholder** (`ImagePlaceholder`, `.img-placeholder`): Manga prints a screentone field with a mono knockout label; Retro Anime shows a soft grey-blue card. Used by Photos and the Watchlist.
- **Music covers:** cover tiles (`.cover-tile`) sit on the image placeholder, so a missing or loading cover shows the mode's placeholder, not a flat album colour; square in Manga, 6px corners with a soft shadow in Retro Anime. Loading bars (`.skeleton-bar`) are screentone in Manga, a soft grey gradient in Retro Anime; both pulse in two steps. The now-playing tile shows the song's own album art (from the track's album), falling back to the album or playlist cover. The progress fill and slider knobs follow the mode: paper in Manga, gel blue (`--progress`) in Retro Anime.
- **Icons inside windows:** Manga strokes are square-ended (printed); Retro Anime strokes are round, navigation icons are gel blue (`[data-nav]`, white in the selected row), and app tiles are gel squares (`.app-tile`).
- **Watchlist** (`apps/Netflix.tsx`, file name kept): rebuilt as an original app in the site's system; the earlier version imitated a streaming service's look (its wordmark, red, rank numerals, match scores and badges), all removed. A featured film (framed backdrop, mono kicker, display-caps title, description, Play and Details controls), then labelled shelves (Films, Series, My list) of framed posters numbered `[01]` with scroll controls set into the box rule. Details open as a window in the panel style with a `File` box of dotted fields (year, rating, runtime, genres, director or creator, cast). Pictures dither in Manga and stay in colour in Retro Anime. The play message is the original copy. Measured: window text passes in both modes (lowest 4.68:1 in Manga, 5.76:1 in Retro Anime).

**Terminal pieces inside windows** (`components/term/Term.tsx`):
- `TermBox`: an outlined region (1px faint phosphor) with its label set into the top rule, 10px mono caps. Labels are functional section names or the content's own headings (About: "Focus"; Contact: "Channels"; Readme: its existing headings).
- `FieldRow`: label and value joined by a dotted leader (Contact).
- `MenuIndex`: keyboard-menu numbers `[01]` on lists (About tags, Readme lists, Notes, Music tracks). Selected rows invert: phosphor fill, screen-coloured text (Notes, Photos and Music sidebars).
- `.dither` with `DitherFilters` (softened December 2026 for readability): an ordered 4x4 Bayer dither in 1px cells (was 2px), spread across four printed tones (ink `#000000`, `#4b4a47`, `#a4a29d`, paper `#f3f1ec`) instead of pure black and white, so pictures keep a printed-comic halftone texture while faces, edges and poster titles stay legible. Used on the About photo, Kanza, the Photos grid, Music covers and the Watchlist. Retro Anime keeps colour.
- Music's red accents use signal; its pink logo tile is a phosphor tile. The CV toolbar uses square ink controls; the PDF page itself stays white, as the printed document. The desktop's cv.pdf opens the PDF in a new browser tab (a link file), not in a window.
- Measured with About, Readme, Photos and Music open: lowest text contrast 5.96:1 in Retro Anime; in Manga, the Photos placeholder was raised from 4.47:1 to text-secondary.

**CRT terminals (December 2026).** Square, a 3px double phosphor rule (`border: 3px double`), screen fill (`.window-glass`), and the 6px ink outline as the knockout over the sky. Title strip (`.panel-strip`): a 28px status line on the screen fill, ruled off below with the same double rule, a small solid block cursor, then the file name in phosphor mono caps (0.08em tracking), and square close/expand buttons that invert on hover; it is also the drag handle. Scanlines (`::after`: a 1px dark line every 3px) lie over the whole screen, images included. Power-on (`::before`): a phosphor line opens to full height and fades over 280ms in seven held steps, once per window; Pause motion collapses it to nothing. Opening otherwise plays in four held frames; closing is a cut. Reading text stays SF Pro; only the frame is terminal.
- **Manga:** paper-white phosphor on ink. Scanlines only, no glow or vignette (the No Glow Rule).
- **About and Personal (December 2026):** the orbit's sections split by weight. **About** holds what matters: about.txt, cv.pdf, and the Career and Education folders (they open the Notes window on that folder). **Personal** replaces Notes and holds the extras: kanza.jpg, Music, Photos, Watchlist and readme.txt. `?view=notes` still resolves to Personal (`resolveViewId`).
- **Notes, trimmed (December 2026):** the Goals, Quotes and Random notes are gone; Notes holds Career and Education only. The folder pane, the All Notes scope and the tablet overlay are removed: Notes is one list grouped under folder headings (label face, caps, with a count) plus a reader. Each row shows an index, title and date; the reader opens with a "Folder · date" label line. Opening a folder file on the canvas lands on that folder's first note. Mobile is two steps (list → note) instead of three. The canvas Notes view now shows two folders.
- **Manga folders are clean line art (December 2026):** an ink back panel with a 1.5px paper outline and tab, a solid paper front with one ink lip line; no dither or screentone (the old dithered back and coarse tone front are gone). A project image, when there is one, still sits in the front with the picture dither.
- **Mode recolour (December 2026):** switching Manga and Retro Anime is a view transition: the new palette spreads as a circle from the press over the old page (720ms, ease-in-out, `recolor-spread`). Instant when the browser lacks view transitions, motion is paused, or reduced motion is preferred.
- **Manga headlines are a condensed serif (December 2026),** after a broadcast title card the user shared: every `.font-display` heading (title cards, the RAFIF FATHI logo, window and case headings) is Noto Serif bold at its narrowest width (`wdth` 62.5, about 82% of normal), uppercase, natural spacing, flat paper-white with no shadow or offset plate (`.title-print` has no `text-shadow` in Manga). The small line above a title card stays Helvetica bold; the data line under it stays Newsreader italic. Set through `--font-headline`; Retro Anime keeps Helvetica and its glow. Only the type style is borrowed: no show names, logos or episode lettering.
- **Manga windows are narration caption boxes (December 2026),** after a manga page the user shared, replacing the CRT terminal treatment in Manga: a white sheet (`#fbfaf6`) with a 1.5px black border, black text, no shadow, no scanlines and no power-on line, set straight on the starry black sky. Tokens flip inside the box (`--ink` paper-white, `--paper` black, dim `#393836`, faint `#5a5853`, sidebar `#f2f0ea`, hover `#e9e6de`, borders `#cdc9c0`). The title strip is the caption's lettering: italic, semibold, 12px, uppercase, 0.06em tracking, ruled off with one 1.5px line; no block cursor. Buttons inside follow the same box (black outline on white, inverting to black on hover). Start race is a caption box too: white, black border, black italic caps; inverts on hover. The details panel, passcode prompt and toasts use the same window style. Pictures keep their 1-bit dither, now on white. Lowest measured window text: 6.8:1. Retro Anime keeps its dark gel windows (italics reset there).
- **Retro Anime windows go dark (December 2026),** to sit in the gloomy sky; this supersedes the light sheet described in the next entry, which keeps its layout (pinstriped title bar, centred title, two gel beads at the left, 9px top corners). Sheet `#131019`, text `#ece6f2` / `#b6aec4` / `#918aa1`, sidebar `#0e0c14`, inputs `#1d1926`, hover `#2b1f2e`, cards `#1a1622`, borders `#352f40`, edge `#3d3448`. Title bar pinstripes `#2a2433`/`#1e1a26` with a faint top highlight. Beads: close crimson, expand violet (`#5b3aa8`/`#c4a8ff`). Selection, progress, app tiles, selected captions and sidebar icons are crimson (`--select-bg #a3162d` with white, 7:1; progress `#e0475a`; icons `#ff6b7d`). Accents lifted for the dark sheet: signal `#ff6072`, sodium `#f5a33a`, coolant `#5fd3dc`. A deep black shadow with a faint crimson edge glow. Placeholders and loading bars are dark violet-grey. Measured: lowest window text 5.69:1 (Readme, Music, Watchlist open).
- **Retro Anime: Y2K gel windows (December 2026)**, replacing the cyan phosphor CRT. A light sheet (`#fbfcfd`, text `#1b1e2a`, dim `#454b5c`, faint `#5d6476`, sidebar `#e9edf3`, hover `#dbe6f7`, borders `#c9cfd9`), a 1px grey edge, 9px top corners, a soft drop shadow, and no CRT effects (no scanlines, power-on line or glow). The title bar is pinstriped (1px stripes, `#f6f8fb`/`#e2e6ed`), with the title centred in SF Pro 13px and two gel beads at the left: close (red) and expand (blue), each showing its glyph on hover or focus. Not the three-colour traffic-light set. Selected rows are gel blue (`--select-bg #2f62c0`, white text, 5.5:1). Accents darken for the light sheet (signal `#b8222c`, sodium `#874806`, coolant `#10606a`). Lowest measured text contrast with Readme and Music open: 5.03:1.
- **Not borrowed:** no show's terminal layout (no three-panel hexagon array, no approve/deny stamps, no system names).

### File Object
**Manga: dithered 1-bit illustrations (December 2026)**, chosen over space objects so the desktop reads as files on the same machine as the terminal windows, and drawn in the manner of a dithered illustration: each object is modelled as a tone map lit from the upper left and printed through a 4x4 Bayer threshold at one css px per dot, so all shading is ink and paper dots (`shade()`, `paintMasks()`, `Dithered` in `canvas/FileObject.tsx`). Each icon is painted once in the browser into two alpha masks (shape, lit dots) and coloured by CSS, so it follows the mode. Page: light-to-dark sheet, a curled corner with a crease and its shadow, ruled lines and its type (TXT, PDF) in a 3x5 pixel alphabet. Record: dark vinyl with fine grooves, two sheen wedges, a lit rim, a pale label, a hole. Camera: shaded body with a darker grip band, a raised prism and button, a flash window, a lens like a lit glass ball (metal ring, dark glass, hot glint). Envelope: shaded paper, a darker flap with a crisp edge and a shadow under it. Clapperboard: striped clapper on a hinge over a shaded, ruled slate. Folder: a shaded back holding the project image in a paper frame.

**Retro Anime: an original Y2K glossy icon set (December 2026)** (`canvas/GlossIcons.tsx`), after an early-2000s desktop reference; it replaced a short-lived set of space objects. Soft gradients, a white gloss cap, a fine dark edge, and a soft drop shadow (`.icon-anime`). Folders: a translucent gel-blue folder holding the project's picture on a card. Text files and the CV: a sheet with a turned corner, grey lines and a gel type badge (blue TXT, red PDF). Music: a disc catching a rainbow. Photos: a silver camera with a glossy blue lens. Mail: a glossy envelope with a gel stamp. Watchlist: a glossy black clapperboard. Photo files: a tilted white-bordered print with a gloss streak. Captions become white sentence-case labels on a soft dark pill, gel blue when selected. Both sets are rendered and CSS shows the one for the mode (`.icon-ink`, `.icon-anime`), so there's no flash on first paint. Not borrowed: no apple logo, no system icons (no smiling computer, no finder face, no media-player Q), no brand marks. Photo prints sit square (no tilt) with a hard 1-bit drop shadow. Pictures on the desktop are 1-bit ordered dithers (`.dither`). All original drawings, not any system's icon set. The caption is 11px mono caps, paper on an ink knockout block instead of a glow halo. Hover: the icon tilts -5° in two held frames (`steps(2)`). Selected: the caption inverts to ink on paper. Files fly out from the core in eight held frames.

### Buttons and Controls
Square, inverting to an ink mark on paper on hover or when pressed (`.ink-control`); inside a paper title strip the inversion runs the other way. The Start pill is a square tag: ▶ and the existing "Start race" label in mono caps, ink fill, 1.5px paper border, inverting on hover.

### Status Footer
Two items in mono caps, each on its own small ink knockout block so it reads over the planet: the coordinates and Jakarta clock at the left (coolant), and "UX Designer" at the right in paper. "Open to work", its blinking dot and the centre role line were removed (December 2026).

### Ball Cursor
Unchanged: the difference-blend ball already reads as pure ink and paper.

### Core Run
The scene has no lights. Every craft and rock uses one print shader (`TOON_FRAG` in `galaxy/engine.ts`): a fixed light direction against face normals, one hard step, and each side printed as paper, ink, screentone dots or hatching. Line art is a back-face shell pushed out along the normals, drawn in **paper**: on a black sky an ink outline would vanish.
- **Planet (Manga):** Earth printed in screentone: oceans a light screen, continents a heavier one, cloud swirls near-solid paper, darkening toward the night side; the same globe and noise as Retro Anime.
- **Manga sky, kept clean (December 2026):** a crescent moon, a ringed planet and sparkle stars were tried and removed at the user's request; the sky holds only the stars, the core and the planet. The planet keeps the finer screen (3 px cells, was 4) and the wider blaze of light along the limb (18 px), with no extra surface texture.
- **Ship:** an original winged fighter, the player's craft only. A long hexagonal hull with a flat diamond nose and a lit visor slit; a shoulder block carrying two long rails that reach past the nose; two pairs of blade wings hinged at the shoulders, each wing three stacked angular plates (blades, not feathers), the upper pair lifted and the lower pair level. Manga: paper hull with 32% dots on the shadow side, wings with 50% dots, shoulder and rails in mid screentone, ink pods, paper line art, solid paper exhaust and visor (no glow). Retro Anime: the same parts as flat cel colour between dusk and cel paper, a thin warm rim line on the silhouette, line-ink outlines, sodium visor and exhaust with glow.
- **Retro Anime goes dark and gloomy (December 2026),** after the user's reference board of late-90s anime frames (blood-red horizons, violet-white light in black space, dim moons). Palette, in the engine (`PALETTES.anime`, `PAINT`) and the `--anime-*` tokens: sky near-black `#05040b` into a bruised violet `#1a0d2a`, a blood-red band of air over the limb (`#7a0d1c` to `#e0253a`); the core and exhaust light violet-white `#e6d4ff`; stars dimmed to `#b9b3d6`; the Earth dark (oceans `#0c1a33`/`#060c1e`, land `#1f2a26`, clouds `#8a8fa6`) under red air (`#b3152b`, edge `#ff5a5a`); cel shadow `#1a1230`; the back-light rim crimson `#e0253a`; rocks cold mauve stone (`#b9a7b5` over `#120c1e`). The film cast is dark crimson (`rgb(120 18 52 / 0.28)`, soft-light) instead of warm. The top-bar beads and Start race turn crimson gel (`#e0475a` to `#6e0c1c`); window chrome inside keeps its gel blue. Title cards follow: glow violet-white and crimson, ground through `#12081e` and `#3a0c1e`. Nothing is copied from any show: no crosses, emblems or characters, only the mood.
- **Retro Anime cel lighting (December 2026), after 90s cel animation:** three hard values per surface, never a gradient: a cool violet shadow cel, the base colour, and a paler, warmer highlight cel on faces lit square on (light > 0.78). A hard white glint (kira) where the light reflects straight at the camera. A bold back-light rim (85%, crimson since the gloomy palette) on edges turned from the camera, since the core lights everything from behind. Rocks have their own stone pair (lit `#f2c99a`, shadow `#231a3d`) so they read as warm stone with a deep violet underside. Manga is unchanged.
- **Retro Anime film finish (December 2026)** (`.film-layer` in `GalaxyBackground`): the sky is finished as if the cels were shot on film. A warm cast (`rgb(255 168 92 / 0.3)`, soft-light), slightly lifted blacks (`rgb(46 26 64 / 0.16)`, screen) and a fine grain (fractal noise, 22%, overlay) that jumps 12 times a second, frozen with the rest of the motion when paused. Only behind the UI; windows and text stay clean.
- **Aliens (the moving obstacles, December 2026; replaced the plain fighter "drifters"):** an original red alien. A domed mantle with three bumps along its crown, two big white eyes with ink pupils, and six jointed tentacles (five tapering segments each) that ripple behind it, each joint bending a little more and a beat later than the one before. They face the player, tentacles streaming back toward the core. Manga: the body in screentone with paper line art, like every printed object. Retro Anime: a red cel pair (lit `#e8414a`, shadow `#6e1430`) with the warm rim line and line-ink outlines. Hit box is narrower than the old fighter's (0.75 vs 1.0 × scale wide). The run's copy says "Steer clear of the aliens."
- **Wing poses:** held, not animated smoothly. Cruise (0.45), spread on boost (1), folded on brake and on a crash (0); the pose moves a quarter step every twelfth of a second (`poseWings()`, `WING_POSES`). The hitbox is unchanged (`SHIP_HALF_W`, `SHIP_HALF_L`).
- **Not borrowed:** no show's mech, its colour scheme (white, blue, yellow and red), feathered wings, emblems or names.
- **Asteroids:** ink, with paper hatching on the lit side and a thinner line.
- **Drifting ships:** replaced by the aliens (above).
- **Speed lines:** radial wedges from the core, redrawn on twos (12 fps), denser with speed. They replace the warp streaks. Kept minimal (December 2026): about one bin in twelve at full boost, starting past half the screen's short side, at most 2px wide, at 60% strength, so they read as a hint of speed, not a burst.
- **Hit:** one flash frame (`lib/flash.ts`: a full-screen white layer in difference blend for 50ms, so paper and ink swap) plus the shake. Hits are at least 1.4s apart. The same flash marks a completed hold ring in the orbit. Both skip when motion is paused or reduced.
- **Finish:** the core's rays flood the screen, then the result card cuts in after 1.4s (0.7s on a crash).
- **Result card:** `TitleStack` with the kicker "Core Run", the title "Arrived" or "Run over", a Newsreader italic data line (time or distance left, best time) and the game's own message line. Two buttons: solid paper "Run again", outlined "Back to desktop".
- **HUD:** mono caps on ink knockouts so speed lines never cross type; square shield pips (solid, then an empty frame once spent); a 1.5px progress rule; countdown numbers in the title face, each a hard cut; messages cut in and out on an ink block.

## Do's and Don'ts

### Do:
- **Do** print middle tones with dots or lines.
- **Do** set title cards left, with huge size contrast against one small text line.
- **Do** use hard cuts and held frames, and keep every animation stoppable by Pause motion.
- **Do** keep text paper on ink at full strength; reserve paper-dim for secondary lines only.
- **Do** keep flashes rare, small and under three per second.

### Don't:
- **Don't** use flat greys, gradients, blur, glow or drop shadows in Manga mode (Retro Anime allows sky gradients and glow on light sources only).
- **Don't** round corners (except dots).
- **Don't** set reading text in the title face, or titles in the text face.
- **Don't** borrow a specific show's names, logos, emblems, characters, warning stripes or its exact title-card typeface.
- **Don't** invent title-card copy. Every subtitle line comes from real content or is approved.
- **Don't** let a title card block someone who wants to skip it.

## Migration Plan

Each phase ships on its own and leaves the site working.

1. **Tokens and type. (Done.)** `globals.css`: ink and paper palette, solid lines, no shadows, every Tailwind radius at 0, `.font-display` condensed. `layout.tsx`: Noto Serif Display (width axis), Newsreader and Geist Mono; Funnel Display and Geist sans removed. Control pills squared; only dots, spinners and slider tracks stay round. Interim: hover, input and card fills are still flat near-black steps until step 2 gives them inversion or screentone.
2. **Chrome. (Done.)** `canvas/Frame.tsx` (condensed caps wordmark, mono caps socials and footer, square inverting controls, blinking status dot), `desktop/Window.tsx` (panels, paper title strip, stepped open), `canvas/FileObject.tsx` (paper silhouettes, screentone, greyscale pictures, ink caption blocks, stepped hover and arrival), Start tag in `HomeClient.tsx`. Not yet: the text inside panels (About, Contact, apps) keeps its step-1 type until the case and panel typography pass in step 5.
3. **Orbit and core. (Done.)** `canvas/Orbit.tsx`: the ring, nodes on it, serif words with an ink knockout, paper hover line and handle outline. `galaxy/engine.ts`: the disc and glow shader are gone, replaced by the starburst texture; star tints removed, the sky is pure black.
4. **Sky floor. (Done.)** The screentoned planet limb, drawn in its own shader, with its drop for Core Run, and ink knockouts behind the footer lines. The full-screen halftone pass was dropped (see Colors).
5. **Title card. (Done.)** `components/TitleCard.tsx` (card and `TitleStack`), section-open timing in `HomeClient.tsx`, the case-page header and body type in `case/CasePage.tsx` and `case/CaseContent.tsx`, and panel text in `apps/AboutRafif.tsx`, `apps/Contact.tsx` and `apps/Wife.tsx`.
6. **Core Run. (Done.)** `galaxy/engine.ts`: lights removed, print and outline shaders for the fleet, speed lines in place of the streaks, a flash on hit. `lib/flash.ts` and `.ink-flash` for the impact frame, also used when a hold ring completes in `canvas/Orbit.tsx`. `galaxy/CoreRunHud.tsx`: ink HUD and the result card. The hull colour is paper (`#f3f1ec`) in `HomeClient.tsx`.
7. **Cel mode. (Done.)** `html[data-mode="cel"]` tokens in `globals.css`; mode state in `ThemeProvider.tsx`; the palette control in `canvas/Frame.tsx`; the pre-paint script in `app/layout.tsx`; `setMode()` and `PALETTES` in `galaxy/engine.ts` (the old `setAccent` is gone); signal on the orbit node, shields and title-card data line, coolant on the footer.
8. **Verify. (Done.)** Findings and fixes:
   - `impeccable detect`: no findings in source; 58 advisories (colours and sizes off the ramp) are in the older apps (Music, Photos, Notes, Netflix) and CMS data, not the new system. On the live pages it flagged the case-page line length (fixed: the story column is 34rem, longest line 79 characters) and Geist Mono as an overused face (kept: it is the data face on purpose, and only dominates the About view because file captions count as text).
   - Contrast, both modes: every text token passes 4.5:1 on ink and on panels (lowest: paper-faint on panel, 4.68 ink / 4.81 Cel; error red ≥5.46). `--border-subtle` (~1.7:1) is only used for dividers; the case-page passcode field and its Cancel button, whose edges mark them, now use paper-faint (≥4.7:1, WCAG 1.4.11).
   - Flashes (WCAG 2.3.1): `flashFrame()` now refuses a flash within 400ms of the last, so it can't exceed 2.5 a second whoever calls it. The Core Run speed lines were re-rolled every frame (8.4% of the screen changing at 12 Hz); each line now lives ~0.75s on its own staggered clock and drifts outward, so 0.25–0.5% changes per frame.
   - Pause motion: the engine stops its frame loop, the orbit stops, the status dot stops, title cards and flashes are skipped, framer-motion goes to reduced motion; Core Run keeps its own animations because you start it deliberately.
   - Desktop (1440×900) and phone (375×812), in both modes: home, sections, a panel as a phone sheet, a case page and Core Run.
   - `.impeccable/design.json` regenerated for this system (it still held the Night Sky sidecar).
