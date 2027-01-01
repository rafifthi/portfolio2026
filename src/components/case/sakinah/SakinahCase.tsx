import { type ReactNode, ViewTransition } from "react";
import { ArrowDown, ArrowRight, Check, Minus, ShoppingBag, Star, TriangleAlert, X } from "lucide-react";
import { caseTransitionName } from "@/lib/portfolio-slug";
import CaseHeader from "../CaseHeader";
import CaseNext, { type CaseLink } from "../CaseNext";
import { Coin, Gem, Qr, type Tier } from "./art";
import EarnCalculator from "./EarnCalculator";
import SectionBar from "./SectionBar";
import { appFonts, HistoryScreen, HomeScreen, POINT_STATES, PointsScreen, ReviewCard, RewardsScreen, SignInScreen, TIER_FACTS, TierCard, UploadSheet, VoucherTicket } from "./screens";
import TierPicker from "./TierPicker";

/*
 * Sakinah's own case page. It stays a server component: the text is behind the
 * case study password, and anything in a client file ships to everyone.
 * The client is under NDA and is never named here.
 */
export const SAKINAH_TITLE = "Sakinah Loyalty";
export const SAKINAH_LEAD = "I designed a loyalty web app for a Malaysian modest fashion retailer, with three tiers, no download and every point accounted for. It's live, and its tiers still work the way I drew them.";

/** The case in the CMS, and its stand-in when there is no database. */
export function isSakinah(id: string) {
  return id === "siti-case" || id === "seed-portfolio-siti-case";
}

const SECTIONS = [
  { id: "overview", name: "Overview" },
  { id: "brief", name: "The brief" },
  { id: "solution", name: "Solution" },
  { id: "loop", name: "The loop" },
  { id: "decisions", name: "Decisions" },
  { id: "outcome", name: "Outcome" },
  { id: "reflection", name: "Reflection" },
];

const TIERS: Tier[] = ["white", "maroon", "black"];
const quiet = { color: "var(--text-secondary)" };
const faint = { color: "var(--text-tertiary)" };

/** Running text keeps to one narrow column; pictures take the full width. */
function Text({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-[42rem] text-[17px] leading-[1.6] ${className}`}>{children}</div>;
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 pt-24 sm:pt-32">
      <Text><h2 id={`${id}-title`} className="max-w-[34rem] text-[1.75rem] font-semibold leading-[1.2] tracking-[-0.015em]" style={{ textWrap: "balance" }}>{title}</h2></Text>
      {children}
    </section>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return <Text className="pt-10"><h3 className="text-[19px] font-semibold">{title}</h3><div className="mt-1.5" style={quiet}>{children}</div></Text>;
}

/** The desktop's sky, behind every product picture. */
function Sky({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative isolate mt-10 overflow-hidden rounded-[28px] ${className}`} style={{ background: "linear-gradient(180deg, var(--sky-top), var(--sky-deep) 50%, var(--sky-horizon))" }}>
      {children}
    </div>
  );
}

function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mt-10 rounded-[28px] p-5 sm:p-8 ${className}`} style={{ background: "var(--bg-card)" }}>{children}</div>;
}

function TierFacts({ tier }: { tier: Tier }) {
  const facts = TIER_FACTS[tier];
  return (
    <dl className="grid grid-cols-3 gap-4 md:block md:space-y-5">
      {[["Starts", facts.from], ["Below RM300", facts.low], ["Above RM300", facts.high]].map(([label, value]) => (
        <div key={label}><dt className="text-[13px]" style={{ color: "var(--sky-ink-dim)" }}>{label}</dt><dd className="mt-0.5 text-[17px] font-medium">{value}</dd></div>
      ))}
    </dl>
  );
}

function Decision({ question, picture, chose, why, turned, turnedWhy, turnedPicture, cost }: { question: string; picture: ReactNode; chose: string; why: string; turned: string; turnedWhy: string; turnedPicture: ReactNode; cost: string }) {
  return (
    <Panel>
      <h3 className="text-[19px] font-semibold">{question}</h3>
      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-10">
        <div className="rounded-[22px] p-2" style={{ background: "color-mix(in oklab, var(--signal) 13%, var(--bg-window))" }}>
          <div className="relative h-[300px] overflow-hidden rounded-[16px]" style={{ background: "linear-gradient(180deg, var(--sky-deep), var(--sky-horizon))" }}>{picture}</div>
          <div className="p-4 pt-5">
            <p className="flex items-center gap-2 text-[15px] font-medium" style={{ color: "var(--signal)" }}><Check size={18} strokeWidth={2.5} />I chose</p>
            <p className="mt-1 text-[19px] font-semibold leading-snug">{chose}</p>
            <p className="mt-1.5 text-[15px] leading-[1.55]" style={quiet}>{why}</p>
          </div>
        </div>
        <div className="lg:pt-10">
          <p className="flex items-center gap-2 text-[15px] font-medium" style={faint}><X size={18} strokeWidth={2.5} />I turned down</p>
          <div className="mt-3 flex h-[170px] items-center justify-center rounded-[16px]" style={{ background: "var(--bg-window)" }}>{turnedPicture}</div>
          <p className="mt-4 text-[17px] font-medium">{turned}</p>
          <p className="mt-1 text-[15px] leading-[1.55]" style={quiet}>{turnedWhy}</p>
        </div>
      </div>
      <p className="mt-6 text-[15px] leading-[1.55]"><span className="mr-3 font-medium" style={faint}>What it cost</span>{cost}</p>
    </Panel>
  );
}

const pill = "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium";

const LOOP: { title: string; text: string; picture: ReactNode; aside?: string }[] = [
  { title: "Buy something", text: "In a boutique or online. The phone number ties the order to the member.", picture: <span className="flex items-center gap-3"><ShoppingBag size={34} strokeWidth={1.5} /><span className="text-[22px] font-semibold">RM310</span></span> },
  { title: "Points arrive", text: "Spend times the rate of your tier. In Maroon, RM310 earns 620.", picture: <span className="flex items-center gap-2.5 text-[26px] font-semibold"><Coin size={34} />+620</span>, aside: "No points? Send the receipt" },
  { title: "The tier moves", text: "The bar on the card fills, and at the line the stone and the screen change.", picture: <span className="flex items-center gap-3"><Gem tier="white" size={34} /><ArrowRight size={16} /><Gem tier="maroon" size={48} /><ArrowRight size={16} /><Gem tier="black" size={34} /></span> },
  { title: "Redeem", text: "A voucher or a piece of clothing, priced in points.", picture: <span className="flex items-center gap-4"><span className="rounded-xl px-5 py-3 text-[17px] font-medium" style={{ background: "#f5e6e8", color: "#972530" }}>20% off</span><span className="flex items-center gap-1.5 font-medium"><Coin size={18} />800</span></span> },
  { title: "Show it at the till", text: "Each redeemed reward has its own QR code for the cashier.", picture: <span className="rounded-xl bg-white p-3"><Qr size={74} color="#111" /></span> },
  { title: "Say how it fits", text: "Height, weight and fit, in return for 100 points. That starts the next round.", picture: <span className="flex gap-1">{[0, 1, 2, 3, 4].map((star) => <Star key={star} size={24} fill="#f0b03d" stroke="none" />)}</span> },
];

const SHIPPED = [
  { what: "Tiers", drew: "White, Maroon, Black", live: "White, Maroon, Black", same: true },
  { what: "Points to climb", drew: "1,000 and 3,000", live: "1,000 and 3,000", same: true },
  { what: "Orders above RM300", drew: "1x, 2x, 3x", live: "1x, 2x, 3x", same: true },
  { what: "Orders below RM300", drew: "0.5x, 0.75x, 1.5x", live: "0.5x, 0.8x, 1.5x", same: false },
  { what: "Signing in", drew: "Phone number and a code", live: "Phone number and a code", same: true },
  { what: "Completing a profile", drew: "500 points", live: "50 points", same: false },
  { what: "Member benefits", drew: "Left as placeholders", live: "5% off from Maroon up", same: false },
];

export default function SakinahCase({ id, next }: { id: string; next: CaseLink | null }) {
  return (
    <div className="min-h-dvh" style={{ background: "var(--bg-window)", color: "var(--text-primary)" }}>
      <CaseHeader ground="var(--bg-window)" />
      <main className="mx-auto max-w-[72rem] px-4 pb-24 sm:px-8">
        <div className="mx-auto max-w-[48rem] pt-14 sm:pt-24">
          <p className="flex items-center gap-2 text-[15px]" style={quiet}><Coin size={20} />{SAKINAH_TITLE}</p>
          <h1 className="display-serif mt-4 text-[clamp(2.75rem,6vw,4.25rem)]" style={{ textWrap: "balance" }}>A loyalty app that changes colour as you become a regular</h1>
          <p className="mt-6 max-w-[40rem] text-[19px] leading-[1.5]" style={quiet}>{SAKINAH_LEAD}</p>
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
            {[["Role", "Product designer"], ["Industry", "Modest fashion, Malaysia"], ["Platform", "Mobile web"], ["Status", "Live"]].map(([label, value]) => (
              <div key={label}><dt className="text-[13px]" style={faint}>{label}</dt><dd className="mt-1 text-[15px]">{value}</dd></div>
            ))}
          </dl>
        </div>

        <ViewTransition name={caseTransitionName(id)} share="case-morph">
          <Sky className="h-[440px] sm:mt-14 sm:h-[600px]">
            <div className="absolute left-1/2 top-10 flex -translate-x-1/2 items-start gap-5 [zoom:0.72] sm:top-14 sm:gap-8 sm:[zoom:1]">
              <div className="mt-16"><PointsScreen tier="white" /></div>
              <PointsScreen tier="maroon" />
              <div className="mt-16"><PointsScreen tier="black" /></div>
            </div>
          </Sky>
        </ViewTransition>

        <Section id="overview" title="How might we make a regular feel like one, without turning the shop into a game?">
          <Part title="Context">Modest fashion runs on loyalty. People come back to the same shop for prayer wear, for Raya and for gifts. I was the product designer on this retailer&apos;s rewards programme, from the first screen a customer sees to the ones that bring them back. The work is under NDA, so Sakinah is a made-up name and every screen here is redrawn.</Part>
          <Part title="Problem">The shop couldn&apos;t tell its best customers from strangers. Someone on their tenth order looked the same in the system as someone on their first. Nothing recognised a regular, nudged a person who had drifted away, or made coming back feel special.</Part>
          <Panel>
            <div aria-hidden className="flex items-center gap-4 text-[13px]" style={faint}><span>Too cold</span><span className="h-px flex-1" style={{ background: "var(--border-hover)" }} /><span>Too loud</span></div>
            <div className="mt-6 grid gap-8 md:grid-cols-3 md:items-center md:gap-5">
              <div className="md:px-4">
                <div aria-hidden className="flex h-36 flex-col justify-center gap-2 rounded-[16px] px-6" style={{ background: "var(--bg-window)" }}><span className="text-[13px]" style={faint}>Points balance</span><span className="text-[28px] font-semibold leading-none">500</span><span className="h-1.5 w-full rounded-full" style={{ background: "var(--border-subtle)" }} /></div>
                <h3 className="mt-4 text-[17px] font-semibold">A bolted-on points widget</h3><p className="mt-1 text-[15px] leading-[1.5]" style={quiet}>Clear, but it could belong to any shop.</p>
              </div>
              <div className="rounded-[24px] p-4" style={{ background: "var(--bg-window)", boxShadow: "0 12px 34px rgb(0 0 0 / 0.1)" }}>
                <span className={pill} style={{ background: "var(--accent-fill)", color: "var(--accent-on)" }}>Where I aimed</span>
                <div aria-hidden className={`${appFonts} mt-4 text-[11px] leading-[1.4]`}><TierCard tier="maroon" /></div>
                <h3 className="mt-4 text-[17px] font-semibold">Sakinah</h3><p className="mt-1 text-[15px] leading-[1.5]" style={quiet}>Three tiers, each with its own colour and stone, and no badges to collect.</p>
              </div>
              <div className="md:px-4">
                <div aria-hidden className="grid h-36 grid-cols-5 place-items-center gap-1 rounded-[16px] p-4" style={{ background: "var(--bg-window)" }}>{["#e5484d", "#f5a524", "#30a46c", "#0091ff", "#8e4ec6", "#e93d82", "#12a594", "#f76b15", "#3e63dd", "#99d52a"].map((color) => <span key={color} className="flex size-9 items-center justify-center rounded-full" style={{ background: color }}><Star size={16} fill="#fff" stroke="none" /></span>)}</div>
                <h3 className="mt-4 text-[17px] font-semibold">A wall of badges</h3><p className="mt-1 text-[15px] leading-[1.5]" style={quiet}>Busy and rewarding, and closer to a slot machine than a boutique.</p>
              </div>
            </div>
          </Panel>
        </Section>

        <Section id="brief" title="Three gaps in the shop became three parts of the app">
          <Text className="pt-3"><p style={quiet}>There was no research round. What I had was the client&apos;s brief and our calls. The brief asked for something as considered and warm as the brand, so I took each thing the shop couldn&apos;t do and gave it one clear place.</p></Text>
          <Panel className="!py-2 sm:!py-3">
            <ul>
              {[
                { gap: "It couldn't recognise a regular", answer: "A tier you can see", text: "White, Maroon and Black, on the home screen and across My Points.", picture: <span className="flex gap-1.5">{TIERS.map((tier) => <Gem key={tier} tier={tier} size={30} />)}</span> },
                { gap: "It couldn't nudge someone who drifted", answer: "Points with a date", text: "The card says how many points are about to expire, and when.", picture: <span className="whitespace-nowrap rounded-lg px-3 py-2 text-[12px] font-medium" style={{ background: "#f5e6e8", color: "#7a1d27" }}>50 points, 18 Nov</span> },
                { gap: "It couldn't make coming back special", answer: "Something to come back for", text: "Vouchers and clothes from the shop, priced in points.", picture: <span className="flex items-center gap-1.5 text-[17px] font-semibold"><Coin size={22} />1,500</span> },
              ].map((row, index) => (
                <li key={row.gap} className={`grid items-center gap-x-6 gap-y-3 py-6 md:grid-cols-[minmax(0,1fr)_1.5rem_minmax(0,1.3fr)_9rem] ${index ? "border-t" : ""}`} style={{ borderColor: "var(--border-subtle)" }}>
                  <p className="text-[17px]" style={quiet}>{row.gap}</p>
                  <ArrowRight aria-hidden size={18} className="hidden md:block" style={faint} /><ArrowDown aria-hidden size={18} className="md:hidden" style={faint} />
                  <div><p className="text-[17px] font-semibold">{row.answer}</p><p className="mt-0.5 text-[15px] leading-[1.5]" style={quiet}>{row.text}</p></div>
                  <div aria-hidden className="md:justify-self-end">{row.picture}</div>
                </li>
              ))}
            </ul>
          </Panel>
        </Section>

        <Section id="solution" title="A calm app in the shop's own maroon, where your tier is the room you're standing in">
          <Part title="Your tier changes the whole screen">White is pale and airy, Maroon is the brand at full strength, and Black is the quietest and darkest. The colour is there to say you&apos;ve moved up before you read a word.</Part>
          <Sky><TierPicker options={TIERS.map((tier) => ({ id: tier, name: TIER_FACTS[tier].name, screen: <PointsScreen tier={tier} />, facts: <TierFacts tier={tier} /> }))} /></Sky>

          <Part title="In with a phone number, and nothing to install">The app opens at a web address, so a cashier can point someone to it at the till. A phone number and a code get you in. Name and email only come up the first time.</Part>
          <Sky className="pt-10 sm:pt-14">
            <ol className="flex snap-x gap-6 overflow-x-auto px-6 [scrollbar-width:none] lg:justify-center" tabIndex={0} aria-label="Signing in, step by step">
              {([["Your number", 1], ["The code", 2], ["First time only", 3]] as const).map(([name, step]) => (
                <li key={step} className="flex-shrink-0 snap-center"><p className="mb-4 text-[15px] font-medium text-white">{step}. {name}</p><div className="h-[350px] overflow-hidden"><SignInScreen step={step} /></div></li>
              ))}
            </ol>
          </Sky>

          <Part title="Every point has an explanation">Points that go missing make people stop trusting a programme. History lists everything earned, spent or lost. If a purchase never showed up, a photo of the receipt starts a claim, and the claim stays visible while it&apos;s checked.</Part>
          <Sky className="h-[500px]">
            <div className="absolute left-1/2 top-12 -translate-x-[58%] [zoom:0.82] sm:-translate-x-[95%] sm:[zoom:1]"><HistoryScreen /></div>
            <div className="absolute left-1/2 top-[390px] -translate-x-[32%] [zoom:0.74] sm:top-[190px] sm:translate-x-[12%] sm:[zoom:1]"><UploadSheet /></div>
          </Sky>
          <ul className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {POINT_STATES.map((state) => (
              <li key={state.name} className="rounded-[22px] p-4 sm:p-5" style={{ background: "var(--bg-card)" }}>
                <span aria-hidden className="flex size-11 items-center justify-center rounded-xl" style={{ background: state.tint, color: state.color }}><state.icon size={21} /></span>
                <p className="mt-4 text-[22px] font-semibold leading-none">{state.value}</p><p className="mt-1.5 text-[15px] font-medium">{state.name}</p><p className="mt-1 text-[14px] leading-[1.5]" style={quiet}>{state.text}</p>
              </li>
            ))}
          </ul>

          <Part title="Rewards that are the shop itself">Points buy the clothes people already came for, next to vouchers. A redeemed voucher becomes a ticket with a QR code. After a purchase, the review form asks how it fits, because that&apos;s the question about clothes that a star rating can&apos;t answer.</Part>
          <Sky className="h-[500px]">
            <div className="absolute left-1/2 top-12 -translate-x-1/2 sm:-translate-x-[110%]"><HomeScreen /></div>
            <div className="absolute left-1/2 top-12 hidden translate-x-[10%] sm:block"><RewardsScreen /></div>
          </Sky>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {[["Redeemed, ready for the cashier", <VoucherTicket key="ticket" />], ["A review that helps the next person choose a size", <ReviewCard key="review" />]].map(([caption, card], index) => (
              <figure key={index} className="flex flex-col rounded-[28px] p-5 sm:p-8" style={{ background: "var(--bg-card)" }}><div className="flex flex-1 items-center justify-center">{card}</div><figcaption className="mt-5 text-center text-[14px]" style={quiet}>{caption}</figcaption></figure>
            ))}
          </div>
        </Section>

        <Section id="loop" title="One purchase sets off the whole loop">
          <ol className="mt-10 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {LOOP.map((step, index) => (
              <li key={step.title} className="relative">
                <div aria-hidden className="flex h-44 items-center justify-center rounded-[22px]" style={{ boxShadow: "inset 0 0 0 1px var(--border-subtle)" }}>{step.picture}</div>
                {index % 3 < 2 && <ArrowRight aria-hidden size={20} className="absolute -right-[30px] top-[78px] hidden lg:block" style={faint} />}
                <h3 className="mt-5 text-[17px] font-semibold"><span className="mr-2 font-normal" style={faint}>{index + 1}</span>{step.title}</h3>
                <p className="mt-1.5 text-[15px] leading-[1.55]" style={quiet}>{step.text}</p>
                {step.aside && <p className={`${pill} mt-3`} style={{ background: "color-mix(in oklab, var(--signal) 13%, var(--bg-window))", color: "var(--signal)" }}><TriangleAlert size={14} />{step.aside}</p>}
              </li>
            ))}
          </ol>
          <Part title="What an order is worth">Two things set the points: the tier, and whether the order passes RM300. Drag the order across that line and watch what happens.</Part>
          <div className="mt-8 rounded-[28px] p-5 sm:p-8" style={{ boxShadow: "inset 0 0 0 1px var(--border-subtle)" }}><EarnCalculator /></div>
        </Section>

        <Section id="decisions" title="Two calls shaped everything else">
          <Decision
            question="How does someone know their tier?"
            picture={<div className="absolute left-1/2 top-8 flex -translate-x-1/2 gap-4 [zoom:0.62] sm:[zoom:0.78]">{TIERS.map((tier) => <PointsScreen key={tier} tier={tier} />)}</div>}
            chose="The whole screen changes" why="A new colour says it the moment the page opens, before anyone reads a word."
            turned="A badge beside the name" turnedWhy="Easy to add and easy to miss. It also starts the pile of badges I wanted to avoid."
            turnedPicture={<span aria-hidden className="flex items-center gap-3"><span className="size-11 rounded-full" style={{ background: "var(--border-subtle)" }} /><span className="font-medium">Nur Aulia</span><span className="rounded-md px-2 py-1 text-[12px]" style={{ background: "var(--border-subtle)" }}>Maroon</span></span>}
            cost="My Points had to be designed three times, and every part on it has to stay readable on pale blue, maroon and near black."
          />
          <Decision
            question="Where does the app live?"
            picture={<div className="absolute left-1/2 top-8 -translate-x-1/2"><SignInScreen step={1} /></div>}
            chose="At a web address" why="Open a link, type a number, enter a code. Someone can do that while they're still at the till."
            turned="An app to download" turnedWhy="A store visit, an install and a sign-up, all before the first point."
            turnedPicture={<ol aria-hidden className="space-y-2 text-[14px]" style={quiet}>{["Find it in the store", "Download", "Create an account", "Earn a point"].map((item, index) => <li key={item} className="flex items-center gap-2.5"><span className="flex size-5 items-center justify-center rounded-full text-[11px]" style={{ background: "var(--border-subtle)" }}>{index + 1}</span>{item}</li>)}</ol>}
            cost="The browser's own bars take a strip off the top and bottom of every screen, so each one had to work with less height."
          />
        </Section>

        <Section id="outcome" title="It shipped, and the tiers came through almost untouched">
          <Text className="pt-3"><p style={quiet}>I compared my file with what the retailer&apos;s public programme page says today, in January 2027. The structure held, and some of the numbers moved.</p></Text>
          <div className="relative mt-10 overflow-x-auto rounded-[28px] px-5 py-2 sm:px-8" style={{ background: "var(--bg-card)" }} tabIndex={0} role="region" aria-label="What I drew and what is live">
            <table className="w-full min-w-[40rem] text-left text-[15px]">
              <thead><tr style={faint}>{["", "What I drew", "What's live", ""].map((head, index) => <th key={index} scope="col" className="py-4 pr-4 text-[13px] font-normal">{head || <span className="sr-only">{index ? "Result" : "Part"}</span>}</th>)}</tr></thead>
              <tbody>
                {SHIPPED.map((row) => (
                  <tr key={row.what} className="border-t" style={{ borderColor: "var(--border-subtle)" }}>
                    <th scope="row" className="py-4 pr-4 font-medium">{row.what}</th><td className="py-4 pr-4" style={quiet}>{row.drew}</td><td className="py-4 pr-4">{row.live}</td>
                    <td className="w-28 py-4"><span className="flex items-center gap-2 text-[13px]" style={row.same ? undefined : faint}><span aria-hidden className="flex size-5 items-center justify-center rounded-full" style={row.same ? { background: "var(--accent-fill)", color: "var(--accent-on)" } : { boxShadow: "inset 0 0 0 1.5px var(--border-hover)" }}>{row.same ? <Check size={12} strokeWidth={3} /> : <Minus size={11} strokeWidth={3} />}</span>{row.same ? "Kept" : "Changed"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <dl className="mt-12 grid grid-cols-3 gap-4 text-center">
            {[["31", "screens drawn"], ["3", "tiers, all live"], ["0", "apps to install"]].map(([value, label]) => (
              <div key={label} className="flex flex-col-reverse"><dt className="mt-2 text-[14px] sm:text-[15px]" style={quiet}>{label}</dt><dd className="text-[clamp(2.5rem,7vw,4.5rem)] font-medium leading-none tracking-[-0.04em]">{value}</dd></div>
            ))}
          </dl>
          <Text className="pt-12"><p style={quiet}>I don&apos;t have the retailer&apos;s figures for sign-ups or repeat orders, so I can&apos;t tell you what it did for sales.</p></Text>
        </Section>

        <Section id="reflection" title="Two things I'd go back to">
          <div className="mt-10 grid gap-4 md:grid-cols-2 [&>*]:min-w-0">
            <div className="rounded-[28px] p-5 sm:p-8" style={{ background: "var(--bg-card)" }}>
              <div aria-hidden className="grid h-40 grid-cols-[auto_1fr_1fr] content-center items-center gap-x-4 gap-y-2 text-[15px]">{TIERS.map((tier) => <div key={tier} className="contents"><Gem tier={tier} size={26} /><span className="rounded-lg py-1.5 text-center" style={{ background: "var(--bg-window)" }}>{TIER_FACTS[tier].low}</span><span className="rounded-lg py-1.5 text-center" style={{ background: "var(--bg-window)" }}>{TIER_FACTS[tier].high}</span></div>)}</div>
              <h3 className="mt-5 text-[19px] font-semibold">The earn rules ask for too much maths</h3>
              <p className="mt-1.5 text-[15px] leading-[1.6]" style={quiet}>Three tiers with two rates each make six numbers to hold in your head. My cards also never say what happens at exactly RM300. I&apos;d show the points an order will earn instead of the rate.</p>
            </div>
            <div className="rounded-[28px] p-5 sm:p-8" style={{ background: "var(--bg-card)" }}>
              <div aria-hidden className="flex h-40 items-center justify-center gap-2 sm:gap-3"><span className="flex h-24 items-center gap-1.5 rounded-[18px] px-3 sm:gap-3 sm:px-5" style={{ background: "var(--bg-window)" }}><Coin size={22} /><ArrowRight size={14} style={faint} /><Gem tier="maroon" size={28} /><ArrowRight size={14} style={faint} /><Qr size={24} /></span><span className="w-3 border-t-2 sm:w-5 border-dashed" style={{ borderColor: "var(--border-hover)" }} /><span className="flex h-24 w-[5.5rem] items-center justify-center rounded-[18px] border-2 sm:w-24 border-dashed text-[13px]" style={{ borderColor: "var(--border-hover)", color: "var(--text-tertiary)" }}>Community</span></div>
              <h3 className="mt-5 text-[19px] font-semibold">Community sits outside the loop</h3>
              <p className="mt-1.5 text-[15px] leading-[1.6]" style={quiet}>It has its own tab and its own feed of posts, but reading one doesn&apos;t touch your points, your tier or the shop. I&apos;d tie it to the loop or leave it out.</p>
            </div>
          </div>
        </Section>

        {next && <div className="mt-24 sm:mt-32"><CaseNext next={next} /></div>}
      </main>
      <SectionBar title={SAKINAH_TITLE} sections={SECTIONS} />
    </div>
  );
}
