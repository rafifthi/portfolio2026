import Image from "next/image";
import { type ReactNode, ViewTransition } from "react";
import { ArrowRight, ArrowUpRight, CalendarDays, Copy, DoorOpen, Gift, Heart, Images, MailQuestion, MessageSquareHeart, UserRoundPlus, UsersRound, type LucideIcon } from "lucide-react";
import { caseTransitionName } from "@/lib/portfolio-slug";
import CaseHeader from "../CaseHeader";
import CaseNext, { type CaseLink } from "../CaseNext";
import Screen, { type Frame } from "../Screen";
import SectionNav from "../SectionNav";
import { Decision, faint, Panel, Part, quiet, Section, Sky, Text } from "../story";
import { Bright, place } from "./Glow";
import Prototype, { type Note, type PopupId } from "./Prototype";

/*
 * The wedding invitation's own case page. A server component, like every
 * article: see story.tsx. Family names, photos, addresses and bank details
 * stay on the invitation: they were replaced before the screens were exported.
 */
export const INVITATION_TITLE = "Digital Invitation";
export const INVITATION_LEAD = "Riuh Merekah is the invitation to my own wedding: a painted garden you explore by tapping. I designed it and built it myself, and it's still online.";

/** The case in the CMS, and its stand-in when there is no database. */
export function isInvitation(id: string) {
  return id === "invitation-case" || id === "seed-portfolio-invitation-case";
}

const LIVE = "https://riuhmerekah.vercel.app";
const ILLUSTRATOR = "https://instagram.com/lidwinazita";

const SECTIONS = [
  { id: "overview", name: "Overview" },
  { id: "drawing", name: "From pencil to paint" },
  { id: "garden", name: "The garden" },
  { id: "decision", name: "Decision" },
  { id: "guests", name: "Guests and replies" },
  { id: "after", name: "After the day" },
  { id: "reflection", name: "Reflection" },
];

function Ext({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="underline decoration-(--border-hover) underline-offset-4 hover:decoration-current">{children}<span className="sr-only"> (new tab)</span></a>;
}

/** A screen without its browser bars: only the painting. */
function Painting({ frame, label }: { frame: Frame; label: string }) {
  return <div className="aspect-[393/671] overflow-hidden rounded-[20px]"><div style={{ marginTop: "-24.94%" }}><Screen frame={frame} label={label} radius={0} flat /></div></div>;
}

const JOBS: { who: string; wants: string; parts: [LucideIcon, string][] }[] = [
  { who: "Our guests", wants: "Something worth opening", parts: [[Heart, "Who's getting married"], [CalendarDays, "When and where"], [Images, "Photos"], [Gift, "How to send a gift"]] },
  { who: "The two of us", wants: "A straight answer", parts: [[MailQuestion, "Are they coming?"], [UsersRound, "How many of them?"], [MessageSquareHeart, "What did they write?"]] },
];

const DRAWINGS: { sketch: Frame; paint: Frame; name: string; sketchLabel: string; paintLabel: string; text: string }[] = [
  { sketch: "invitation/sketch-door", paint: "invitation/door", name: "The door", sketchLabel: "Pencil sketch of a closed, square door standing alone in a field", paintLabel: "The painted door: arched, half open, with light behind it and a fox looking up", text: "On paper it was shut. In the painting it stands half open with light coming through, so you already know what to do." },
  { sketch: "invitation/sketch-garden", paint: "invitation/garden", name: "The garden", sketchLabel: "Pencil sketch of a field with a couple, a hut, a house on a hill, a rabbit and a fox, and a list of sections above it", paintLabel: "The painted garden: the couple, a bridge, a castle on the hill, three rabbits and a fox", text: "The list at the top of the page is every section we needed. Each one got a place in the field. The hut by the fence became a bridge." },
];

const STEPS: Record<"name" | "splash" | "door" | "garden", Note> = {
  name: { title: "Start here", text: "The first screen asks who you are. Tap Masuk, which means enter." },
  splash: { title: "Loading", text: "Just long enough to see our flower turn once." },
  door: { title: "Your name is on the door", text: "It glows until you tap it." },
  garden: { title: "Tap anything that glows", text: "Or pick something from the list. The yellow button explains how it works." },
};

const OBJECTS: [PopupId, string][] = [["couple", "The couple"], ["event", "The castle"], ["rsvp", "The sun"], ["wishes", "The bridge"], ["gallery", "The fox"], ["gift", "The rabbits"]];

const NOTES: Record<PopupId, Note> = {
  couple: { title: "Mempelai, the couple", text: "Two polaroids. Tap one to see whose it is. The real ones are photos from when we were small." },
  event: { title: "Acara, the event", text: "Time, place and photos in three coloured tabs, with a countdown to the day." },
  rsvp: { title: "RSVP", text: "Your name, yes or no, how many people, and a few words for us." },
  wishes: { title: "Ucapan, the wishes", text: "What guests wrote, on paper cards that sit a little crooked." },
  gallery: { title: "Galeri, the photos", text: "Four scrapbook pages you turn with the arrows. I blurred our photos here." },
  gift: { title: "Hadiah, the gifts", text: "Bank transfer, e-wallet or registry. The first line says that prayers are enough. The numbers and the code aren't real here." },
  help: { title: "The guide", text: "Three short cards: tap what blinks, a popup opens, the cross closes it." },
};

const HINTS: { title: string; text: string; picture: ReactNode }[] = [
  { title: "A name", text: "Each thing carries a handwritten label, bent around its shape.", picture: <Screen frame="invitation/obj-couple" width={124} radius={0} flat /> },
  { title: "A blink", text: "Everything you can tap lights up and fades, every three seconds or so.", picture: <span className="relative block w-[190px]"><Screen frame="invitation/obj-gallery" radius={0} flat /><span className="absolute" style={place([0, 0, 1, 1], [1, 1])}><Bright layer="gallery" peak={0.7} /></span></span> },
  { title: "A guide", text: "Three short cards behind the yellow button, for anyone still stuck.", picture: <Screen frame="invitation/guide" label="A help card that says to tap the blinking things, with an arrow to the couple" width={196} radius={10} flat /> },
];

/** The admin page's three charts, and the question each one answers. */
const CHARTS: { title: string; text: string; image: string; alt: string }[] = [
  { title: "Will everyone fit?", text: "The ceremony had room for 120 people and each reception for 650. Go over, and the top of the bar turns red.", image: "admin-capacity", alt: "A bar for each event; the first reception is slightly over its limit" },
  { title: "Who has replied?", text: "Coming, not coming, or no answer yet. It counts people, not replies, because one reply can bring a family.", image: "admin-replies", alt: "A half circle: most guests are coming, a few aren't, and the rest haven't answered" },
  { title: "Where do we know them from?", text: "Family, work, university, school, our parents' guests and the neighbours.", image: "admin-relations", alt: "A pie chart of guests by how we know them" },
];

const LINK: [LucideIcon, string, string][] = [
  [UserRoundPlus, "We add a guest", "A name, how many people, and which events they're invited to."],
  [Copy, "We copy their message", "Muslim, general or English, with their own link already inside."],
  [DoorOpen, "They open the door", "The link knows who they are, so their name is waiting on it."],
  [MessageSquareHeart, "They reply", "The list updates, and their wish goes on a card by the bridge."],
];

const USUAL = ["Cover", "Couple", "Date", "Map", "Photos", "Reply", "Wishes", "Gifts"];

/** Measured on the live site, as sent to a phone, on 1 January 2027. */
const WEIGHT: [string, number][] = [["Moving pictures", 14.9], ["The song", 5.7], ["The garden painting", 4.2], ["The door painting", 3.8]];

export default function InvitationCase({ id, next }: { id: string; next: CaseLink | null; link?: string }) {
  return (
    <div className="min-h-dvh" style={{ background: "var(--bg-window)", color: "var(--text-primary)" }}>
      <CaseHeader title={INVITATION_TITLE} ground="var(--bg-window)" />
      <main className="mx-auto max-w-[72rem] min-[1200px]:max-w-[min(72rem,calc(100vw-14rem))] px-4 pb-24 sm:px-8">
        <div className="mx-auto max-w-[48rem] pt-14 sm:pt-24">
          <p className="text-[15px]" style={quiet}>Riuh Merekah</p>
          <h1 className="display-serif mt-4 text-[clamp(2.75rem,6vw,4.25rem)]" style={{ textWrap: "balance" }}>We invited people into a garden</h1>
          <p className="mt-6 max-w-[40rem] text-[19px] leading-[1.5]" style={quiet}>{INVITATION_LEAD}</p>
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
            {[["Role", "Designer and developer"], ["Illustration", <Ext key="i" href={ILLUSTRATOR}>@lidwinazita</Ext>], ["Platform", "Mobile web"], ["Status", "Live"]].map(([label, value]) => (
              <div key={label as string}><dt className="text-[13px]" style={faint}>{label}</dt><dd className="mt-1 text-[15px]">{value}</dd></div>
            ))}
          </dl>
          <div className="mt-9">
            <a href={LIVE} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-[15px] font-medium transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--signal)" style={{ background: "var(--accent-fill)", color: "var(--accent-on)" }}>
              Open the invitation<ArrowUpRight aria-hidden size={17} /><span className="sr-only">(new tab)</span>
            </a>
          </div>
        </div>

        <ViewTransition name={caseTransitionName(id)} share="case-morph">
          <Sky className="h-[440px] sm:mt-14 sm:h-[600px]">
            <div className="absolute left-1/2 top-10 flex -translate-x-1/2 items-start gap-5 [zoom:0.72] sm:top-14 sm:gap-8 sm:[zoom:1]">
              <div className="mt-16"><Screen frame="invitation/name" label="The first screen asks for your name" width={300} eager /></div>
              <Screen frame="invitation/door" label="A half-open door in a field, with the guest's name above it" width={300} eager />
              <div className="mt-16"><Screen frame="invitation/garden" label="The garden, with six things to tap" width={300} eager /></div>
            </div>
          </Sky>
        </ViewTransition>

        <Section id="overview" title="How might we send an invitation people want to open, and still know who's coming?">
          <Part title="Context">Kanza and I got married on 19 July 2025. I design and build things for a living, so paying for a template was never really an option.</Part>
          <Part title="Problem">Many digital invitations look like a forwarded spam message. Behind them, the couple runs a spreadsheet of who was invited, who replied and who still needs the link. We wanted to fix both.</Part>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {JOBS.map(({ who, wants, parts }) => (
              <div key={who} className="rounded-[28px] p-5 sm:p-8" style={{ background: "var(--bg-card)" }}>
                <p className="text-[15px]" style={quiet}>{who}</p>
                <h3 className="mt-1 text-[22px] font-semibold">{wants}</h3>
                <ul className="mt-6 grid gap-2.5">{parts.map(([Glyph, name]) => <li key={name} className="flex items-center gap-3 rounded-[16px] p-3.5 text-[15px] font-medium" style={{ background: "var(--bg-window)" }}><Glyph aria-hidden size={20} strokeWidth={1.7} style={faint} />{name}</li>)}</ul>
              </div>
            ))}
          </div>
        </Section>

        <Section id="drawing" title="It started in a sketchbook, not in Figma">
          <Text className="pt-3"><p style={quiet}>The pictures I collected weren&apos;t other invitations. They were a game&apos;s world map, a quest book and a scrapbook, all things you look around in. So the plan was a place, not a page. We collaborated with our favorite local illustrator, <Ext href={ILLUSTRATOR}>@lidwinazita</Ext>, who painted it.</p></Text>
          <div className="mt-10 grid gap-4 lg:grid-cols-2">
            {DRAWINGS.map(({ sketch, paint, name, sketchLabel, paintLabel, text }) => (
              <figure key={name} className="rounded-[28px] p-5 sm:p-8" style={{ background: "var(--bg-card)" }}>
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <div className="aspect-[393/671] overflow-hidden rounded-[20px] [&_img]:!h-full [&_img]:object-cover"><Screen frame={sketch} label={sketchLabel} radius={0} flat className="!h-full" /></div>
                  <ArrowRight aria-hidden size={18} style={faint} />
                  <Painting frame={paint} label={paintLabel} />
                </div>
                <figcaption className="mt-6"><h3 className="text-[19px] font-semibold">{name}</h3><p className="mt-1 text-[15px] leading-[1.55]" style={quiet}>{text}</p></figcaption>
              </figure>
            ))}
          </div>
        </Section>

        <Section id="garden" title="One screen, and everything is somewhere in it">
          <Text className="pt-3"><p style={quiet}>There&apos;s no menu and nothing to scroll. The sun takes your reply, the castle has the time and place, and the rabbits look after the gifts. Try it: this is the whole invitation, from the first screen to the last popup, in Indonesian like the original.</p></Text>
          <Sky><Prototype objects={OBJECTS} steps={STEPS} notes={NOTES} /></Sky>
          <Part title="A painting doesn't look like buttons">That&apos;s the risk in this idea. A guest could admire it and leave without the address. So three things say you can touch it.</Part>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {HINTS.map(({ title, text, picture }) => (
              <li key={title} className="rounded-[28px] p-5 sm:p-7" style={{ background: "var(--bg-card)" }}>
                <div className="flex h-[230px] items-center justify-center rounded-[20px]" style={{ background: "#2f3010" }}>{picture}</div>
                <h3 className="mt-5 text-[19px] font-semibold">{title}</h3>
                <p className="mt-1 text-[15px] leading-[1.55]" style={quiet}>{text}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section alone id="decision" title="One call shaped the rest">
          <Decision
            question="How do you find things?"
            picture={<div className="absolute -top-[400px] left-1/2 w-[600px] -translate-x-1/2"><Screen frame="invitation/garden" width={600} radius={0} flat /></div>}
            chose="Look around"
            why="A place makes people curious, and curious guests find the details by themselves. Every section is one tap from the same screen."
            turned="Scroll down"
            turnedWhy="One long page needs no explaining. It also looks like all the others, and the reply form sits near the bottom."
            turnedPicture={<div className="flex h-full w-full flex-col items-center overflow-hidden pt-4"><div className="w-[130px] space-y-1">{USUAL.map((part) => <span key={part} className="block rounded-[6px] px-2.5 py-1 text-[11px]" style={{ background: "var(--bg-card)" }}>{part}</span>)}</div></div>}
            cost="Guests have to learn it. An uncle who has only seen scrolling pages needs the labels, the blinking and the guide."
          />
        </Section>

        <Section id="guests" title="Behind the painting there's a guest list">
          <Text className="pt-3"><p style={quiet}>Guests never see this side. It&apos;s one page behind a passcode, where we kept everyone we invited and watched the replies come in.</p></Text>
          <Sky>
            <figure className="px-4 pb-6 pt-4 sm:px-10 sm:pb-8 sm:pt-10">
              <div className="overflow-x-auto rounded-[14px] [scrollbar-width:none]" tabIndex={0} role="region" aria-label="The guest list page" style={{ boxShadow: "0 18px 50px rgb(8 20 50 / 0.28)" }}>
                <Image src="/images/cases/invitation/admin-list.webp" alt="The guest list: three charts on top, then a table with each guest's name, relation, events, number of people and reply" width={1360} height={899} unoptimized className="block h-auto w-full min-w-[46rem]" />
              </div>
              <figcaption className="mt-4 text-[14px] text-white">The real page, filled with made-up guests.</figcaption>
            </figure>
          </Sky>
          <ul className="mt-4 grid gap-4 md:grid-cols-3">
            {CHARTS.map((chart) => (
              <li key={chart.title} className="rounded-[28px] p-5" style={{ background: "var(--bg-card)" }}>
                <Image src={`/images/cases/invitation/${chart.image}.webp`} alt={chart.alt} width={417} height={379} unoptimized className="block h-auto w-full rounded-[16px]" />
                <h3 className="mt-5 text-[17px] font-semibold">{chart.title}</h3>
                <p className="mt-1 text-[15px] leading-[1.5]" style={quiet}>{chart.text}</p>
              </li>
            ))}
          </ul>
          <Part title="Every guest gets their own link">Each row has a button that writes the invitation message for you, ready to paste into a chat.</Part>
          <Panel>
            <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
              {/* A still of the last frame, the finished message, for visitors who prefer less motion. */}
              <picture>
                <source media="(prefers-reduced-motion: reduce)" srcSet="/images/cases/invitation/admin-copy.webp" />
                <Image src="/images/cases/invitation/admin-copy-loop.webp" alt="Copy to clipboard opens three choices: Muslim, Umum (general) and English. Choosing English copies an invitation with the guest's name and their own link." width={400} height={300} unoptimized className="block h-auto w-full rounded-[16px]" />
              </picture>
              <ol className="grid gap-5">
                {LINK.map(([Glyph, title, text]) => (
                  <li key={title} className="flex items-start gap-4"><Glyph aria-hidden size={22} strokeWidth={1.7} className="mt-0.5 flex-shrink-0" /><span><span className="block text-[16px] font-semibold">{title}</span><span className="block text-[15px] leading-[1.5]" style={quiet}>{text}</span></span></li>
                ))}
              </ol>
            </div>
          </Panel>
        </Section>

        <Section id="after" title="The wedding ended, and the sun got a new job">
          <Text className="pt-3"><p style={quiet}>An invitation is useless the next morning. This one stayed up, so I changed what it&apos;s for. Nobody needs to reply any more, and the sun now opens a form for people who want an invitation like it. It writes the WhatsApp message to me for them.</p></Text>
          <Sky>
            <div className="grid justify-items-center gap-10 px-5 py-10 md:grid-cols-[1fr_auto_1fr] md:items-center md:px-10 md:py-14">
              <figure className="w-full max-w-[330px]"><figcaption className="mb-3 text-[15px] font-medium text-white">Before 19 July 2025</figcaption><Screen frame="invitation/pop-rsvp" label="The reply form: are you coming, and with how many" radius={14} /></figure>
              <ArrowRight aria-hidden size={26} className="rotate-90 text-white md:rotate-0" />
              <figure className="w-full max-w-[330px]"><figcaption className="mb-3 text-[15px] font-medium text-white">Today</figcaption><Image src="/images/cases/invitation/inquiry.webp" alt="The request form: your name, the kind of event and a message, sent through WhatsApp" width={655} height={916} unoptimized className="block h-auto w-full rounded-[14px]" style={{ boxShadow: "0 18px 50px rgb(8 20 50 / 0.28)" }} /></figure>
            </div>
          </Sky>
        </Section>

        <Section id="reflection" title="It's beautiful, and far too heavy">
          <Text className="pt-3"><p style={quiet}>I wanted it to open quickly on any relative&apos;s old phone. Then I measured the live site, and it isn&apos;t there yet.</p></Text>
          <Panel>
            <h3 className="text-[19px] font-semibold">What a phone downloads</h3>
            <ul className="mt-6 grid gap-4">
              {WEIGHT.map(([name, size], index) => (
                <li key={name} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[11rem_1fr_4rem]">
                  <span className="text-[15px]">{name}</span>
                  <span aria-hidden className="col-span-2 row-start-2 h-7 sm:col-span-1 sm:col-start-2 sm:row-start-1"><span className="block h-full rounded-[8px]" style={{ width: `${(size / WEIGHT[0][1]) * 100}%`, background: index ? "var(--border-hover)" : "var(--signal)" }} /></span>
                  <span className="text-right text-[15px] font-medium tabular-nums">{size} MB</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 grid gap-6 border-t pt-7 md:grid-cols-2 md:gap-10" style={{ borderColor: "var(--border-subtle)" }}>
              <div><h4 className="text-[17px] font-semibold">Why</h4><p className="mt-1 text-[15px] leading-[1.55]" style={quiet}>Seven animations carry 15 painted images inside them, saved as PNG. Two of those are 2304 by 4096 pixels, far more than a phone can show, and they make up 11.1 of the 14.9 MB.</p></div>
              <div><h4 className="text-[17px] font-semibold">What I&apos;d do first</h4><p className="mt-1 text-[15px] leading-[1.55]" style={quiet}>Save the same 15 images as WebP. I tried it, and they drop from 14.9 to 3.3 MB at the same size. Then shrink the two big ones to fit a phone.</p></div>
            </div>
          </Panel>
        </Section>

        {next && <div className="mt-24 sm:mt-32"><CaseNext next={next} /></div>}
      </main>
      <SectionNav title={INVITATION_TITLE} sections={SECTIONS} />
    </div>
  );
}
