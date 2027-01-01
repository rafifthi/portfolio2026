---
name: Rafif Fathi
description: The portfolio of a UX designer and product engineer, laid out as a Mac desktop under a blue sky, in black, white and one blue. Realistic objects open into windows, one at a time.
colors:
  sky-top: "#1565c4"
  sky-deep: "#2a76cf"
  sky-horizon: "#86bbec"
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
  strong-blue: "#2563eb"
  note-amber: "#ffb300"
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
  control: "10px"
  sidebar: "16px"
  window: "24px"
  widget: "24px"
  dock: "24px"
  panel: "28px"
spacing:
  widget-gap: "12px"
  dock-gap: "10px"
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
    backgroundColor: "{colors.window}"
    textColor: "{colors.text}"
    height: "44px"
  widget:
    backgroundColor: "rgb(52 92 166 / 0.4)"
    textColor: "{colors.sky-ink}"
    rounded: "{rounded.widget}"
    width: "336px"
  dock:
    backgroundColor: "rgb(52 92 166 / 0.4)"
    rounded: "{rounded.dock}"
    height: "64px"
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
white, sky blue, a grotesque for everything and one large italic serif. Chris Gu's
gucduck.com supplies how the Mac parts are built: corner sizes, glass, the Notes
layout, the settings tiles, Spotlight and Apps.

What each source decides:

| From macOS | From Parinaz | From Andreas | Ours |
| --- | --- | --- | --- |
| Menu bar, title bar, window buttons, Dock, help button | 38px bar, 103px objects four to a row, grainy sky | Black, white and greys, sky blue, Geist, the italic title, black pill buttons | The eight objects, one click to open, day and night, the case studies |

Principles:

1. **Everything is one click away.** One click opens, not two. Nothing is nested
   deeper than a window.
2. **One window at a time.** The desktop stays live behind it, so the Dock and the
   menu bar switch what is open. Only dialogs and the game cover it, on a phone too.
3. **The chrome is quiet, the work is loud.** Colour belongs to the objects, the
   covers and the case images.
4. **Controls that look real are real.** A window button that does nothing is
   shown grey, as macOS shows it. The one joke is the pair of devices in the settings.

It borrows Mac conventions. It does not pretend to be a Mac: no Apple logo, no
fake system dialogs. The Dock and Apps icons are the exception, see App icons below.

## Colors

**Sky.** One vertical gradient with a fine still grain. It stays a deep blue until two
thirds of the way down, then lightens behind the Dock. Everything
written on the sky or on glass is white (`sky-ink`), day and night, so the blue behind
the icon names must keep 4.5:1 against white.

**Day and night.** Night is a near-black sky with a blue horizon, and windows
turn dark with it. The visitor picks with the moon in the menu
bar; the first visit follows the system setting.

**Black does the work, blue is the air.** The one default button in a window is a
black pill (white at night): `accent-fill`, lettered in `accent-on`. `accent` blue is
for links, focus rings and progress. Bright blue (`#00aaff`) is too light for
text on white: use it only as a fill or a dot. Selected rows are a soft grey. Two exceptions carry
meaning: `strong-blue` under white text for the chosen Spotlight row and sent
messages, and `note-amber` under black text for the open note.

**Windows.** White on `ground`, true neutral greys with no tint: `#f8f8f8`,
`#cacaca`, `#9b9b9b`, `#646464`, `#333333`. By day `#646464` is the lightest grey
allowed for text.

**Always dark.** Watchlist and Core Run keep a dark palette in both modes, because
film stills are the content. Everything else, Music included, follows the mode.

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
| Menu bar | 38px high, 13px text | same, without the date; Help goes under 360px |
| Object | 103px picture, 116px cell, 11px label | 64px picture |
| Object grid | 4 columns, one every 12.1vw, a row every 21.5vh | 2 columns, beside the Dock |
| Widgets | 336px column, top right: one wide over two 162px squares, 12px gaps | hidden (below 1024px) |
| Dock | 64px high, 48px icons, 10px gaps | stands at the left edge, 58px wide, icons 30 to 42px by screen height |
| Help button | 44px, bottom right | 44px, bottom right |
| Window | set per window, between the menu bar and the Dock | the same window: 20px from the sides (12px under 350px), two thirds of the screen high at most, floating over the Dock |
| Settings | 336px at the right, over the widgets' place, tiles 12px apart | the same, 10px from the edges at least |
| Spotlight | 680px wide, 14% from the top | full width |
| Apps | 668 by 540px, 52px icons | a window, 3 icons to a row |

## Elevation & Depth

Four levels, each with its own cue:

1. **Sky:** flat, grain only.
2. **Objects:** a contact shadow cast by the render itself.
3. **Glass.** Two kinds.
   - *Sky* (`--glass`), white text: widgets, Dock, menus, settings tiles. See-through
     blue by day and grey at night, `blur(20px) saturate(1.25)`, with a thin bright rim. The same
     fill for all. When a window is open, menus and settings get denser
     (`--glass-menu`), because white text may then sit over a white window.
   - *Light* (`--glass-light`, dark at night), window text: Apps, Spotlight and the password prompt.
   The menu bar has no glass: it is clear. With Reduce Transparency or Increase
   Contrast all of it turns solid. Never inside a window.
4. **Windows:** opaque, a hairline ring and one long shadow.

Shadows are soft and neutral, or tinted by the sky when they fall on it.

## Shapes

Corners grow with the object and nest: 8 to 10px rows, 14px Spotlight rows, 16px sidebars
and menus, 24px windows, widgets and Dock, 28px Apps and Spotlight. Settings tiles are
pills or 22 to 26px. App icons round by 23% of their size. Main buttons are pills. Windows
keep all four corners on a phone.

## Components

**Menu bar** (`MenuBar.tsx`). Today's Mac bar: clear, straight on the sky.

- *Left:* the pixel-burst logo with the name in bold (About, Resume, New email, Copy
  email address), Help (Show me around, How this site works).
- *Right:* search, a moon or sun that switches the light, the sliders that
  open the settings, then Jakarta's date and
  time, "Tue 29 Dec 17.54". Icons dim on hover; no box behind them. Social links are in
  Apps, not here.

White text in both modes. Never Apple's logo.

A click opens a menu, moving along the bar switches menus, arrow keys and Escape
work as on a Mac.

**Settings** (`ControlCenter.tsx`). Tiles after the Mac's Control Center: Bluetooth and
Night, now playing with previous, play and next (the same player as the widget,
`NowPlaying.tsx`), the devices, brightness (40% at the least, so the slider can always
be found) and volume, with the window sound as a round button at its end. Night,
brightness, volume and the window sound are remembered. The widgets step aside while it is open.

*Devices* (`use-bluetooth.ts`) are a joke: Nothing Headphone (1) and Noir Ragnarok go
Connect, Connecting…, Connected, and connect to nothing. The help note says so. Bluetooth
off drops both. Each change posts a notification (`Toasts.tsx`) at the top right: light
glass, 352px, icon, "Bluetooth", the device and one dry line. It leaves after 5 seconds,
waits while pointed at, and can be put away.

**Resume** (`CV.tsx`, `src/lib/resume.ts`). After Parinaz Kassemi's: a sheet of paper on a
grey desk, section names right-aligned at the left, company in black and role in grey,
19px over 12px, one sentence per job. Text comes from the PDF, which opens from the link
under the sheet. On a phone the names sit above their sections.

**Spotlight** (`Spotlight.tsx`). The magnifier, ⌘K or Ctrl K. Finds apps, notes, case
studies (once unlocked), albums, films, tools and the questions Messages answers. The
best match comes first, then four at most of each kind. Arrows move, Return opens.

**Dock** (`Dock.tsx`, `src/lib/apps.ts`). Finder, Mail, Messages, Notes, Photos, Apps,
then Trash behind a divider. An icon rises on hover and shows its name; a dot marks the
open one.

**App icons** (`AppIcon.tsx`, `public/app-icons`). A light and a dark one for each app,
144px, switched with day and night. They come from macosicons.com, where people upload
icon art. Light: mostly jilou2023's macOS Golden Gate set, Notes by w1xced. Dark: mostly
kingkwahli's iOS 18 Dark set, Finder by mrmaziz, Apps by itsdenji777, Games by appmaker,
TV by shutupshivam, GitHub by cannotcollide. The designs belong to Apple and the other
brands. Things already on the desktop (folder, shelf, resume) use their own picture on a
plain tile.

**Apps** (`Apps.tsx`). Everything that opens, social links and each case study included, in
alphabetical order with a search field. Each case study has
its own icon, with a small padlock while locked: `public/app-icons/case-<id>-light`
and `-dark` (Lumona and Digital Invitation from the earlier site, Sakinah and Meat Plus drawn
for this one as parody logos).
The folder stands only for the Case Studies group.

**Finder** (`Finder.tsx`). Desktop, Case Studies, Applications, Tools and Trash. Medium
icons in a grid, 64px with the name under each; only Trash is a list. One click opens. The case
studies folder on the desktop opens Finder at Case Studies. No invented sizes or dates, Trash aside.

**Trash** (`Trash.tsx`). Jokes: files that never existed, why each was thrown
away, and silly sizes (`TRASH`). Nothing about real work or people. On a phone the reason sits under the name.

**Messages** (`Messages.tsx`, `src/lib/answers.ts`). Answers set questions using only what
the site already says, and is labelled as automatic. Anything else can be sent on as an
email. It never pretends that someone is typing.

**Notes** (`Notes.tsx`). Three columns: folders, the notes in one, the note. Labels,
headings and lists are set from the plain text in the CMS.

**Sidebar windows** (`WindowChrome.tsx`). Notes, Photos, Music and Finder share a frame: a
sidebar 8px inside the window that holds the window buttons and can be hidden, and a
60px toolbar with the title. On a phone the sidebar starts hidden, slides over the
window and closes when a row is picked. Notes then shows the list, and the note on its own page.

**Music** (`Music.tsx`). Albums and playlists from the CMS, which keeps each list's songs; Deezer
supplies the short previews as they are played. The
layout follows Apple Music: a large cover beside the title, Play and Shuffle; ruled song rows, with an artist
column in playlists; a glass player pill over the list. Red (`--music`) marks what is
chosen or pressable, here only. No Home, Radio, lyrics or downloads: nothing that would not work. Starting one player pauses the other (`exclusive-audio.ts`).

**About** (`AboutRafif.tsx`). One narrow column: a round portrait (`avatar-memoji.webp`, drawn
after a photo in the style of a memoji, source `avatar-memoji.svg`, until the CMS has a photo; Mail and Messages show it too, but the app icon stays the macOS profile one), name, role, a rule, then plain paragraphs.

**Mail** (`SayHi.tsx`, `api/message`). An email that is already started: To, From,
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
- Escape and a click on the wallpaper also close it.
- A phone gets the same window, smaller, never a bottom sheet. The desktop stays
  visible and live around it, and the window buttons get larger touch areas.
- The password prompt is a dialog, not a window: no title bar, Cancel and Unlock.
  It is light glass, 340px, all centred like a Mac alert: the icon of what is locked with its
  padlock, one sentence, a pill field, a grey pill and the black one.

The open window is kept in the address as `?view=<id>`, so Back from a case
study returns to where it was opened.

**Widgets** (`DeskWidgets.tsx`). Sized like Mac widgets, all on the same glass, no
headings. The cover and the photos fill their tile to the edge.

- *Weather,* on top: Jakarta now and the next six hours (`api/weather`, refreshed every
  15 minutes). Open-Meteo's licence asks for credit, so the widget links there.
- *Now playing:* the first playlist in Music (cherished music), each song with its own cover, and
  track, play and next on a strip of glass. Plays 30 second previews, one after another. A tap outside the buttons
  opens that playlist in Music. When Deezer refuses, the Music icon stands in and it asks again after 3 seconds, then each minute.
- *Photos:* the CMS gallery, one picture every 6 seconds in a crossfade. It waits while
  pointed at or focused, and holds still under reduced motion. Opens Photos. Without a
  database (local development) the gallery is read from the site in `CMS_SOURCE_URL`.

**Guided tour** (`Tour.tsx`). The question mark at the bottom right. Seven tips point
at the objects, the case studies, the shelf, the game, the light switch,
search and the Dock, one at a time, with the rest dimmed. It never starts by itself. Arrow
keys move, Escape ends it, and focus returns to the button. Tips find their target
by its `data-tour` name.

**My Shelf** (`MyShelf.tsx`). 900 by 560px. Two tabs, because the covers differ in shape and
the facts in kind: *Music*, 154px square covers, and *Films and series*, 103 by 154px posters with
films and series taking turns. Both rows are as tall, so nothing moves between them, and each
remembers its pick. On a switch the tab highlight slides, and the covers come in from that side,
reshaping from the other tab's size, one just after the other; the text follows. The picked cover lifts and its caption sits centred below. Under a rule: an
album's facts and previews, or a title's story and details.

**Case studies.**

- *Locked* (`src/lib/case-access.ts`): one password for all, `CASE_PASSWORD` in the
  environment, checked on the server. Until it is given, only each case's
  name, icon and address reach the browser, for its icon in Apps. Opening one from Apps or
  Spotlight asks for the password in the same dialog as the folder, over the desktop, then goes on
  to that case. Only a direct link to a case shows the prompt on its own page.
- *Folder* (`Finder.tsx`): opens Finder at Case Studies, each case as its own icon.
- *List* (`src/lib/cases.ts`): titles, order and addresses, in code. The CMS has no case studies.
- *Side nav* (`SectionNav.tsx`): on every case. From 1200px, a rail fixed in the left margin with one 3px bar
  per section, as long as the section is, filling as it's read. The 11px names fade in only while the rail is hovered or
  focused; the page gives up 14rem so they never land on a picture. Below that, a
  pill at the foot with back and next.
- *Page* (`src/components/case/sakinah`, `lumona`, `meatty`, `invitation`; shared layout in `story.tsx`, `ScreenPicker`,
  `SectionNav`): a full page each, not a window, after Andreas's case studies, picked by id in
  `work/[slug]/page.tsx`. The next case's picture travels into its hero (`caseTransitionName`). White ground, text in
  one 42rem column, pictures at full width. Product screens are exact exports of their Figma frames (`Screen.tsx`, `public/images/cases`), never redrawn by hand, with client names replaced. They stand on the
  desktop's sky, in 28px corners; infographics sit on `--bg-card`. Section names live in the side nav, never above a heading.
  A section title lines up with the text under it, or is centred (`alone`) when a full-width picture comes first. Decisions show what was chosen, what was turned down
  and what it cost. Say only what is known: no invented research or results. The article stays a server component so its text never
  ships before the password.

**Core Run** (`src/components/galaxy`). Full screen in its own dark palette. The
engine loads only when the game is opened. Its dial is the `RunGauge` artboard in
`public/rive/companion.riv`.

**Motion.** 300 to 450ms, `cubic-bezier(0.16, 1, 0.3, 1)`. The window growing from
its object is the one big move. Changing day to night is a 260ms fade of the colour tokens on the
live page: nothing travels, and nothing is redrawn from a snapshot. A new colour that
differs at night goes in both token blocks and is registered with `@property`. `prefers-reduced-motion` stops tilt, loops and travel.

## Do's and Don'ts

- **Do** use a window for anything opened from the desktop, and a page for a case
  study.
- **Do** keep one default (black) button per window.
- **Do** write what a control does: "Unlock", "Show me around".
- **Do** check text on glass against the sky and against a white window.
- **Don't** add points, levels, badges or streaks.
- **Don't** put glass inside a window, or a card inside a card.
- **Don't** add a control that does nothing. The two devices are the only joke.
- **Don't** use a bottom sheet.
- **Don't** set headings in capitals, or put a small label above a heading.
- **Don't** use a second accent colour.
- **Don't** use the italic serif for body text, buttons or more than one title. Status red and green are for status.
- **Don't** use Apple's logo or San Francisco files.
- **Don't** open two windows at once or start the tour unasked.
