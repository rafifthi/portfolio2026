---
name: Rafif Fathi
description: The portfolio of a UX designer and product engineer, laid out as a Mac desktop under a blue sky, in black, white and one blue. Realistic objects open into windows, one at a time.
colors:
  sky-top: "#1565c4"
  sky-deep: "#2a76cf"
  sky-horizon: "#d9edfd"
  sky-ink: "#ffffff"
  ground: "#f8f8f8"
  window: "#ffffff"
  sidebar: "#f8f8f8"
  text: "#000000"
  text-secondary: "#333333"
  text-tertiary: "#646464"
  border: "#e4e4e4"
  accent: "#0069b7"
  accent-fill: "#000000"
  accent-on: "#ffffff"
  bright-blue: "#00aaff"
  selection: "#77ccff"
  close-red: "#ff5555"
  zoom-green: "#22cc44"
  night-sky-top: "#06090f"
  night-sky-deep: "#0b2032"
  night-sky-horizon: "#1c567f"
  night-ground: "#0f0f0f"
  night-window: "#171717"
  night-sidebar: "#1f1f1f"
  night-text: "#f5f5f5"
  night-text-secondary: "#cacaca"
  night-text-tertiary: "#9b9b9b"
  night-border: "#333333"
  night-accent: "#55c4ff"
  night-accent-fill: "#ffffff"
  night-accent-on: "#000000"
typography:
  display:
    fontFamily: "'EB Garamond', Georgia, serif"
    fontSize: "clamp(2.75rem, 6vw, 4.5rem)"
    fontWeight: 400
    fontStyle: italic
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  title:
    fontFamily: "'EB Garamond', Georgia, serif"
    fontSize: "2.25rem"
    fontWeight: 400
    fontStyle: italic
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  heading:
    fontFamily: "Geist, -apple-system, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 500
  body:
    fontFamily: "Geist, -apple-system, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
  control:
    fontFamily: "Geist, -apple-system, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
  label:
    fontFamily: "Geist, -apple-system, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 500
rounded:
  control: "7px"
  window: "12px"
  widget: "22px"
  dock: "22px"
spacing:
  widget-gap: "12px"
  dock-gap: "8px"
  window-inset: "26px"
components:
  menu-bar:
    backgroundColor: "transparent"
    textColor: "{colors.sky-ink}"
    height: "38px"
  window:
    backgroundColor: "{colors.window}"
    textColor: "{colors.text}"
    rounded: "{rounded.window}"
  title-bar:
    backgroundColor: "{colors.sidebar}"
    textColor: "{colors.text}"
    height: "44px"
  widget:
    backgroundColor: "rgb(43 49 61 / 0.46)"
    textColor: "{colors.sky-ink}"
    rounded: "{rounded.widget}"
    width: "336px"
  dock:
    backgroundColor: "rgb(43 49 61 / 0.46)"
    rounded: "{rounded.dock}"
    height: "75px"
  button-default:
    backgroundColor: "{colors.accent-fill}"
    textColor: "{colors.accent-on}"
    rounded: "999px"
  button-plain:
    backgroundColor: "rgb(0 0 0 / 0.08)"
    textColor: "{colors.text}"
    rounded: "{rounded.control}"
---

# Design System: Rafif Fathi

## Overview

**A Mac desktop under a blue sky.** macOS supplies the grammar: a menu bar, icons
on a wallpaper, windows with a title bar, widgets, a Dock. Parinaz Kassemi's
portfolio supplies the proportions and the mood: few things, all in one view,
realistic objects in place of app icons, a grainy gradient behind them. Andreas
Kruszakin's portfolio (andreas.vision) supplies the colour and the type: black on
white, sky blue, a grotesque for everything and one large italic serif.

What each source decides:

| From macOS | From Parinaz | From Andreas | Ours |
| --- | --- | --- | --- |
| Menu bar, title bar, window buttons, Dock, help button | 38px bar, 103px objects four to a row, 75px Dock, grainy sky | Black, white and greys, sky blue, Geist, the italic title, black pill buttons | The eight objects, one click to open, day and night, the case studies |

Principles:

1. **Everything is one click away.** One click opens, not two. Nothing is nested
   deeper than a window.
2. **One window at a time.** The desktop dims and blurs behind it.
3. **The chrome is quiet, the work is loud.** Colour belongs to the objects, the
   covers and the case images.
4. **Controls that look real are real.** A window button that does nothing is
   shown grey, as macOS shows it.

It borrows Mac conventions. It does not pretend to be a Mac: no Apple logo, no
fake system dialogs, no copied Apple icons.

## Colors

**Sky.** One vertical gradient with a fine still grain. It stays a deep blue until two
thirds of the way down, then opens to a pale horizon behind the Dock. Everything
written on the sky or on glass is white (`sky-ink`), day and night, so the blue behind
the icon names must keep 4.5:1 against white.

**Day and night.** Night is a near-black sky with a blue horizon, and windows
turn dark with it. The visitor picks with the moon in the menu
bar; the first visit follows the system setting.

**Black does the work, blue is the air.** The one default button in a window is a
black pill (white at night): `accent-fill`, lettered in `accent-on`. `accent` blue is
for links, focus rings and progress. Bright blue (`#00aaff`) is too light for
text on white: use it only as a fill or a dot. Selected rows are a soft grey.

**Windows.** White on `ground`, true neutral greys with no tint: `#f8f8f8`,
`#cacaca`, `#9b9b9b`, `#646464`, `#333333`. By day `#646464` is the lightest grey
allowed for text.

**Always dark.** Music, Watchlist and Core Run keep a dark palette in both modes,
because covers and film stills are the content.

In code the tokens keep older names: `--ink` is `ground`, `--ink-panel` is
`window`, `--paper` is `text`, `--signal` is `accent`.

## Typography

Two voices. **Geist** says everything: menus, buttons, body, headings. **EB Garamond
Italic** says one thing per window or page, large: its title (`.display-serif`).
Andreas uses TRJN DaVinci there, a commercial face; EB Garamond is the free stand-in,
and buying the original means changing only `--font-title-serif`.

- **Display:** a case study's name, 44 to 72px italic.
- **Title:** the name or greeting inside a window, 32 to 40px italic. Never below 32px.
- **Heading:** Geist medium. Geist reads heavy, so Tailwind's `semibold` is set to 500
  and `bold` to 600 site-wide.
- **Body:** 15px in reading windows and case studies, at most 70 characters wide.
- **Control:** the menu bar, title bar and buttons.
- **Label:** icon names and captions, sentence case. No capitals.

Newsreader, the serif, stays in two places with their own look: Core Run's titles
and the wedding invitation demo.

## Layout

Sizes are fixed pixels; only the gaps follow the window.

| Element | Desktop | Phone |
| --- | --- | --- |
| Menu bar | 38px high, 13px text | same; socials move into the name menu |
| Object | 103px picture, 116px cell, 11px label | 64px picture |
| Object grid | 4 columns, one every 12.1vw, a row every 21.5vh | 3 columns |
| Widgets | 336px column, top right: one wide over two 162px squares, 12px gaps | hidden (below 1024px) |
| Dock | 75px high, 48px tiles, 8px gaps | 36px tiles |
| Help button | 44px, bottom right | 44px, above the Dock |
| Window | set per window, 24px clear of the edges at least | bottom sheet, 92% high |

## Elevation & Depth

Four levels, each with its own cue:

1. **Sky:** flat, grain only.
2. **Objects:** a contact shadow cast by the render itself.
3. **Glass** (widgets, menus, Dock, help button), after iOS 27. One smoky neutral fill
   for all of them over `blur(28px)`, with white text in both modes. A dark hairline
   outside sets it apart, and a bright rim, strongest at the top left, gives it an
   edge. Menus are denser. The Dock and help button sit on the pale horizon, so their
   fill is tinted (`--glass-low`) to look the same as the widgets do on the blue. The menu bar has no glass: it is clear.
   With Reduce Transparency or Increase Contrast it turns solid. Only for things that
   sit directly on the sky. Never inside a window.
4. **Windows:** opaque, a hairline ring and one long shadow. Behind them the
   desktop is dimmed and blurred by 8px.

Shadows are soft and neutral, or tinted by the sky when they fall on it.

## Shapes

Corners grow with the object: pill-shaped main buttons, 7px small controls, 12px windows, 13px
menus, 22px widgets and Dock. Round is for window buttons, swatches, play and help. On a
phone, sheets round their top corners by 18px.

## Components

**Menu bar** (`MenuBar.tsx`). Today's Mac bar: clear, straight on the sky.

- *Left:* the pixel-burst logo with the name in bold (About, Resume, New message, Copy
  email address), Help (Show me around, How this site works), then Customization
  (Sound effects, Custom cursor).
- *Right:* social icons, a moon or sun that switches the light, then Jakarta's date and
  time, "Tue 29 Dec 17.54". Icons dim on hover; no box behind them.

White text in both modes. Never Apple's logo.

A click opens a menu, moving along the bar switches menus, arrow keys and Escape
work as on a Mac.

**About** (`AboutRafif.tsx`). One narrow column: a round portrait (initials until
the CMS has a photo), name, role, a rule, then plain paragraphs.

**Say hi** (`SayHi.tsx`, `api/message`). An email that is already started: To, From,
the message, Cancel and Send Email. It sends through Resend when `RESEND_API_KEY`
is set; otherwise it opens the visitor's own mail app with the text filled in. A
draft survives closing the window.

**Sound** (`src/lib/sound.ts`). One soft two-note pop when a window opens. Nothing
else makes a sound, and it can be turned off.

**Cursor** (`BallCursor.tsx`). Two shapes: a black arrow edged in white, and a white
pointing hand edged in black over anything clickable. It shrinks a little while
pressed. No name tag, no colours. Text fields and touch screens keep the native
pointer.

**Objects** (`DeskObject.tsx`, `ObjectArt.tsx`). Path-traced renders in
`public/objects/*.webp` (412px, transparent): cut-outs in soft light from the upper
left, seen almost straight on. To replace one, keep the canvas size and margins.
On hover the picture tilts toward the pointer and lifts; nothing is drawn behind it.
Keyboard focus reverses the name. The case studies folder is
`folder.svg`, drawn for this site in the style of a Mac folder; it is not Apple's file. A padlock marks the locked case
studies.

**Window** (`Surface.tsx`). It grows out of the object that was clicked and
shrinks back into it.

- Title bar: 44px, title centred, buttons at the left, 12px dots 20px apart.
- Red closes. Green fills the screen and back. The middle one is grey: there is
  nothing to minimise to. Symbols appear when the pointer is over the buttons.
- The title bar drags the window; its double click is the same as green.
- Escape and a click on the desktop also close it.
- On a phone it is a sheet: a grabber, the title, a round close button, drag down
  to put away.
- The password prompt is a dialog, not a window: no title bar, Cancel and Unlock.

The open window is kept in the address as `?view=<id>`, so Back from a case
study returns to where it was opened.

**Widgets** (`DeskWidgets.tsx`). Sized like Mac widgets, all on the same glass, no
headings. The cover and the photos fill their tile to the edge.

- *Weather,* on top: Jakarta now and the next six hours (`api/weather`, refreshed every
  15 minutes). Open-Meteo's licence asks for credit, so the widget links there.
- *Now playing:* the cover of the first record on the shelf, with track, play and next
  on a strip of glass. Plays 30 second previews. The cover opens My Shelf. When Deezer
  refuses, the shelf's picture stands in and it asks again after 3 seconds, then each minute.
- *Photos:* the CMS gallery, one picture every 6 seconds in a crossfade. It waits while
  pointed at or focused, and holds still under reduced motion. Opens Photos. Without a
  database (local development) the gallery is read from the site in `CMS_SOURCE_URL`.

**Dock** (`Desk.tsx`, tools in `src/lib/desk.ts`). The tools used, not a launcher.
No caption above it.
A tile rises a little on hover and shows its name above.

**Guided tour** (`Tour.tsx`). The question mark at the bottom right. Six tips point
at the objects, the case studies, the shelf, the game, the light switch and
the Dock, one at a time, with the rest dimmed. It never starts by itself. Arrow
keys move, Escape ends it, and focus returns to the button. Tips find their target
by its `data-tour` name.

**My Shelf** (`MyShelf.tsx`). 900 by 506px. Albums, films and series mixed on one
row of 110 by 154px covers. The picked cover lifts and its caption sits centred
below. Under a rule: about it on the left, previews or cast on the right.

**Case studies.**

- *Locked* (`src/lib/case-access.ts`): one password for all, `CASE_PASSWORD` in the
  environment, checked on the server. Until it is given, no case title or text
  reaches the browser.
- *Shelf* (`WorkShelf.tsx`): grouped by the CMS `category`. Hover lifts the
  thumbnail and slides up role and date.
- *Page* (`CasePage.tsx`): a full page, not a window, for reading. The thumbnail
  travels into the hero (`caseTransitionName`). A section list on the left
  follows the reader; the other cases are on the right.
- *Demos* (`src/components/case/demos`): working mini-prototypes in a device frame.
  They keep their own light palette and always say they are mocks.

**Core Run** (`src/components/galaxy`). Full screen in its own dark palette. The
engine loads only when the game is opened. Its dial is the `RunGauge` artboard in
`public/rive/companion.riv`.

**Motion.** 300 to 450ms, `cubic-bezier(0.16, 1, 0.3, 1)`. The window growing from
its object is the one big move. Changing day to night is a 260ms crossfade: nothing
travels. `prefers-reduced-motion` stops tilt, loops and travel.

## Do's and Don'ts

- **Do** use a window for anything opened from the desktop, and a page for a case
  study.
- **Do** keep one default (black) button per window.
- **Do** write what a control does: "Unlock", "Show me around".
- **Do** check text on glass against the darkest and the lightest part of the sky.
- **Don't** add points, levels, badges or streaks.
- **Don't** put glass inside a window, or a card inside a card.
- **Don't** set headings in capitals, or put a small label above a heading.
- **Don't** use a second accent colour.
- **Don't** use the italic serif for body text, buttons or more than one title. Status red and green are for status.
- **Don't** use Apple's logo, app icons or San Francisco files.
- **Don't** open two windows at once or start the tour unasked.
