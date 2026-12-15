---
version: 1
slug: "src-app-homeclient-tsx"
primary_target: "src/app/HomeClient.tsx"
related_targets: ["src/app/work/[slug]/page.tsx"]
---

# Home canvas + case pages

Scope: public site (`/` canvas with views, `/work/[slug]` case pages). Mode: Experience. Build path: code-led (no image generation on this machine).

Audience: hiring managers, founders and peers looking at Rafif's product work. Job: grasp who he is in one viewport, find a case study fast, read it properly.

Constraints: CMS content and admin stay; galaxy WebGL scene stays as the canvas (user: "Keep the galaxy"); drag must have a click/keyboard equivalent; pause-motion honoured everywhere. Work rings = Product · Design · Build. Footer status = "Open to work". Archive keeps Core Run, Music, Photos, Netflix; Terminal goes.

## Direction contract

THESIS: The core of the galaxy is the navigation. One ink dot sits on the glowing core; you pull it onto Work, About, Notes, Contact or Archive and that part of the sky spills out as files. Refuses the category default of a nav bar over a hero and a card grid of projects.

OWN-WORLD: Night sky as working surface. Ink #0b0b0a / paper #ebe7dd (inverted light mode), star-cream #efe9dc for text and the core, one sage #a9bba6 for live status only. Funnel Display for the name and case titles, Geist for reading, Geist Mono only for data (clock, coordinates, file names, years). Hairline 1px rules, no cards, no glass, no shadows except windows. Files are drawn objects (folder, sheet, photo, pdf, app) with mono captions.

STORY: Visitor sees name, the core and four orbiting words; understands it is a designer's sky; drags or clicks Work, filters by Product/Design/Build, opens a folder, reads a case page with a sticky facts column, moves to the next case.

FIRST VIEWPORT: Full-bleed galaxy. Name centred top in Funnel Display; quiet text links left (LinkedIn, GitHub, Email; on phones they live in contact.txt instead), sound-free controls right (theme, pause motion, fullscreen). Core dead centre with the orbit (radius 112–148px desktop, scaled to the viewport so it clears the core glow; 82px phone) and its five labels set on curved paths. Footer: Jakarta coordinates + live WIB clock left, "Product designer / PM" centre, sage dot "Open to work" right. Primary action: the orbit.

FORM: Orbital hold-and-drag navigation over a live WebGL sky, files per view, light windows, editorial case pages. seed: none (pinned) — user: "revamp the design system, interaction, information architecture so it translated like this, https://www.pradyumna-design.com/" and "Keep the galaxy". Signature interaction: pulling the dot off the core with a spring tether; release over a node snaps and the view's files fly out from the core along their orbit. Motion grammar: exponential ease-out, 150/300/600ms, all collapsed when motion is paused.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
