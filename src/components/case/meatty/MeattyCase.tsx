import Image from "next/image";
import { type ReactNode, ViewTransition } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Bike, Check, CreditCard, MapPin, Package, ReceiptText, ShoppingBasket, ShoppingCart, TicketPercent, type LucideIcon } from "lucide-react";
import { caseTransitionName } from "@/lib/portfolio-slug";
import CaseHeader from "../CaseHeader";
import CaseNext, { type CaseLink } from "../CaseNext";
import Screen from "../Screen";
import ScreenPicker from "../ScreenPicker";
import SectionNav from "../SectionNav";
import { Decision, faint, Panel, Part, quiet, Section, Sky, Text } from "../story";
import { PackingLoop, SwapLoop } from "./loops";
import OrderFollower from "./OrderFollower";
import { appFont, BLUSH, MAROON, ORDER, StatusCard, Tag } from "./StatusCard";

/*
 * Meatty's own case page. A server component, like every article: see story.tsx.
 * Meatty is a stand-in name. This repository is public, so the client's name and
 * address must never be written here: the link to the shop comes from the CMS.
 */
export const MEATTY_TITLE = "Meatty Quick Commerce";
export const MEATTY_LEAD = "Meatty gets fresh meat from a store to someone's door the same day. I ran the product and designed its three apps: one to order, one to pack, one to deliver. All three are live.";

/** The case in the CMS, and its stand-in when there is no database. Found by title, so its id isn't spelled out. */
export function isMeatty(_id: string, title: string) {
  return /^meat(ty)?\b/i.test(title);
}

const SECTIONS = [
  { id: "overview", name: "Overview" },
  { id: "risks", name: "What can go wrong" },
  { id: "customer", name: "Ordering" },
  { id: "picker", name: "Packing" },
  { id: "courier", name: "Delivering" },
  { id: "follow", name: "One order" },
  { id: "decisions", name: "Decisions" },
  { id: "outcome", name: "Outcome" },
  { id: "reflection", name: "Reflection" },
];

function ShopLink({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-[15px] font-medium transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--signal)" style={{ background: "var(--accent-fill)", color: "var(--accent-on)" }}>
      Open the live shop<ArrowUpRight aria-hidden size={17} /><span className="sr-only">(new tab)</span>
    </a>
  );
}

const CHAT = ["Hi, 1 kg rendang beef please", "Is there still chicken?", "Sent the transfer!", "Hello? Has it left yet?"];

/** The same order as a chat, and as a record. */
function ChatToOrder() {
  return (
    <div className="grid items-stretch gap-4 md:grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)]">
      <figure className="flex flex-col">
        <div aria-hidden className="flex flex-1 flex-col justify-center gap-2 rounded-[20px] p-5 text-[14px] sm:p-7" style={{ background: "var(--bg-window)" }}>
          {CHAT.map((line, index) => <span key={line} className="max-w-[85%] self-start rounded-2xl rounded-bl-md px-3.5 py-2" style={{ background: "var(--bg-card)", marginLeft: [0, 28, 0, 14][index] }}>{line}</span>)}
        </div>
        <figcaption className="mt-4"><p className="text-[17px] font-semibold">An order in a chat</p><p className="mt-1 text-[15px] leading-[1.5]" style={quiet}>Every answer is somewhere in the thread, if you scroll. Nobody can see where the order is.</p></figcaption>
      </figure>
      <ArrowRight aria-hidden size={22} className="hidden self-center justify-self-center md:block" style={faint} /><ArrowDown aria-hidden size={22} className="justify-self-center md:hidden" style={faint} />
      <figure className="flex flex-col">
        <div aria-hidden className="flex flex-1 flex-col justify-center gap-2 rounded-[20px] p-3 sm:p-5" style={{ background: "#f3f3f4", boxShadow: "0 12px 34px rgb(0 0 0 / 0.1)" }}>
          {(["order-info", "steps", "courier-card", "address"] as const).map((part) => <Screen key={part} frame={`meatty/${part}`} radius={10} flat />)}
        </div>
        <figcaption className="mt-4"><p className="text-[17px] font-semibold">The same order in Meatty</p><p className="mt-1 text-[15px] leading-[1.5]" style={quiet}>Where it is, who has it and where it goes, under one number anyone can look up.</p></figcaption>
      </figure>
    </div>
  );
}

const RISKS: { risk: string; answer: string; text: string; picture: ReactNode }[] = [
  { risk: "It waits too long", answer: "A clock on every order", text: "The picker sees how much time is left before they see anything else.", picture: <Screen frame="meatty/queue-card" radius={8} flat /> },
  { risk: "The wrong cut goes in the bag", answer: "A scan for every pack", text: "The barcode says what's in the pack, so nobody has to tell two red cuts apart.", picture: <Screen frame="meatty/scan-button" width={162} radius={6} flat /> },
  { risk: "It sells out after someone paid", answer: "A swap, not a cancelled order", text: "The app suggests what's closest in the same store, with the price difference.", picture: <span className="block rounded-lg bg-white p-2"><Screen frame="meatty/missing-row" radius={0} flat /></span> },
  { risk: "It arrives and it isn't fresh", answer: "Money back, in two steps", text: "Ask for a refund within 2 hours of delivery, and follow it until it's paid.", picture: <Screen frame="meatty/refund-steps" radius={8} flat /> },
];

const CARTS: { id: "open" | "closed" | "gone"; name: string; facts: [string, string][] }[] = [
  { id: "open", name: "Store is open", facts: [["What changes", "Nothing"], ["Next step", "Pay"]] },
  { id: "closed", name: "Store is closed", facts: [["What changes", "Delivery moves to the next morning"], ["Next step", "Pay, and it arrives on Monday from 7:00"]] },
  { id: "gone", name: "Item sold out", facts: [["What changes", "The item greys out"], ["Next step", "Remove it, then pay"]] },
];

type Stage = { name: string; cards: [Parameters<typeof StatusCard>[0], Parameters<typeof StatusCard>[0], Parameters<typeof StatusCard>[0]] };
const STAGES: Stage[] = [
  { name: "Paid", cards: [{ app: "customer", state: "Order placed", tone: "blue", detail: "Payment went through. The store has it." }, { app: "picker", state: "In queue", tone: "amber", detail: "A new card, with the clock running." }, { app: "courier", state: "Nothing yet", tone: "grey", detail: "Not their problem until it's nearly packed.", waiting: true }] },
  { name: "Packing", cards: [{ app: "customer", state: "Being packed", tone: "blue", detail: "The store can chat if something has sold out." }, { app: "picker", state: "Packing", tone: "amber", detail: "Scanning. 1 of 3 picked." }, { app: "courier", state: "Nothing yet", tone: "grey", detail: "Still with the store.", waiting: true }] },
  { name: "Ready", cards: [{ app: "customer", state: "Being packed", tone: "blue", detail: "No change. They only hear about it once it moves." }, { app: "picker", state: "Ready", tone: "green", detail: "Done here. Waiting for a courier." }, { app: "courier", state: "To the store", tone: "blue", detail: "A new pickup, with the store's address." }] },
  { name: "On the way", cards: [{ app: "customer", state: "On the way", tone: "violet", detail: "A map, a time, and a chat with the courier." }, { app: "picker", state: "Handed over", tone: "grey", detail: "Off the list.", waiting: true }, { app: "courier", state: "Picked up", tone: "violet", detail: "The next stop, and a button to open Maps." }] },
  { name: "Delivered", cards: [{ app: "customer", state: "Done", tone: "green", detail: "Buy it again, or ask for a refund within 2 hours." }, { app: "picker", state: "Handed over", tone: "grey", detail: "Nothing left to do.", waiting: true }, { app: "courier", state: "Delivered", tone: "green", detail: "A photo at the door closes the order." }] },
];

const CHECKOUT: { name: string; icon: LucideIcon; grow: number }[] = [
  { name: "Address", icon: MapPin, grow: 2 }, { name: "Items", icon: ShoppingCart, grow: 4 }, { name: "Courier", icon: Bike, grow: 3 }, { name: "Payment", icon: CreditCard, grow: 7 }, { name: "Vouchers", icon: TicketPercent, grow: 2 }, { name: "Total", icon: ReceiptText, grow: 3 },
];

const HANDS: [LucideIcon, string, string, string][] = [
  [ShoppingBasket, "The customer", "At home, deciding what's for dinner", "Wants to trust the cut and the price"],
  [Package, "The picker", "In the store, one hand on the meat", "Wants the next thing to do, and nothing else"],
  [Bike, "The courier", "On a motorbike, with three stops", "Wants an address and a door"],
];

export default function MeattyCase({ id, next, link }: { id: string; next: CaseLink | null; link?: string }) {
  return (
    <div className="min-h-dvh" style={{ background: "var(--bg-window)", color: "var(--text-primary)" }}>
      <CaseHeader title={MEATTY_TITLE} ground="var(--bg-window)" />
      <main className="mx-auto max-w-[72rem] min-[1200px]:max-w-[min(72rem,calc(100vw-14rem))] px-4 pb-24 sm:px-8">
        <div className="mx-auto max-w-[48rem] pt-14 sm:pt-24">
          <p className="flex items-center gap-2 text-[15px]" style={quiet}><Image src="/images/cases/meatty/beef.webp" alt="" width={24} height={24} unoptimized className="rounded-md" />{MEATTY_TITLE}</p>
          <h1 className="display-serif mt-4 text-[clamp(2.75rem,6vw,4.25rem)]" style={{ textWrap: "balance" }}>It takes three apps to get dinner to the door</h1>
          <p className="mt-6 max-w-[40rem] text-[19px] leading-[1.5]" style={quiet}>{MEATTY_LEAD}</p>
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
            {[["Role", "Product owner and designer"], ["Industry", "Fresh food, Indonesia"], ["Platform", "Mobile, three apps"], ["Status", "Live"]].map(([label, value]) => (
              <div key={label}><dt className="text-[13px]" style={faint}>{label}</dt><dd className="mt-1 text-[15px]">{value}</dd></div>
            ))}
          </dl>
          {link && <div className="mt-9"><ShopLink href={link} /></div>}
        </div>

        <ViewTransition name={caseTransitionName(id)} share="case-morph">
          <Sky className="h-[440px] sm:mt-14 sm:h-[600px]">
            <div className="absolute left-1/2 top-10 flex -translate-x-1/2 items-start gap-5 [zoom:0.72] sm:top-14 sm:gap-8 sm:[zoom:1]">
              <div className="mt-16"><Screen frame="meatty/queue" label="The picker app: orders waiting, each with a countdown" width={300} eager /></div>
              <Screen frame="meatty/home" label="The shop: categories, flash sale and promotions" width={300} eager />
              <div className="mt-16"><Screen frame="meatty/courier" label="The courier app: three stops on a map" width={300} eager /></div>
            </div>
          </Sky>
        </ViewTransition>

        <Section id="overview" title="How might we get fresh meat to someone's door before it stops being fresh?">
          <Part title="Context">The client is an Indonesian meat retailer with its own stores. I turned the way they worked into requirements, kept the backlog, ran the sprints and the testing, and designed the screens. The work is under NDA, so Meatty is a made-up name, and it stands in for the real one on every screen. The apps are in Indonesian, and so are the screens.</Part>
          <Part title="Problem">Orders came in through WhatsApp groups and were tracked in spreadsheets. That works for ten orders. Past that, someone is scrolling a chat to find out what was paid, what was packed and what already left, while the meat sits on the counter.</Part>
          <Panel><ChatToOrder /></Panel>
        </Section>

        <Section id="risks" title="I started from the ways a meat order goes wrong">
          <Text className="pt-3"><p style={quiet}>What I had was the client&apos;s brief, our calls, and the quick-commerce apps people already use. Those apps are good at speed. Meat adds its own problems, so I listed them and gave each one an answer you can point at.</p></Text>
          <Panel className="!py-2 sm:!py-3">
            <ul>
              {RISKS.map((row, index) => (
                <li key={row.risk} className={`grid items-center gap-x-6 gap-y-3 py-6 md:grid-cols-[minmax(0,1fr)_1.5rem_minmax(0,1.1fr)_15rem] ${index ? "border-t" : ""}`} style={{ borderColor: "var(--border-subtle)" }}>
                  <p className="text-[17px]" style={quiet}>{row.risk}</p>
                  <ArrowRight aria-hidden size={18} className="hidden md:block" style={faint} /><ArrowDown aria-hidden size={18} className="md:hidden" style={faint} />
                  <div><p className="text-[17px] font-semibold">{row.answer}</p><p className="mt-0.5 text-[15px] leading-[1.5]" style={quiet}>{row.text}</p></div>
                  <div aria-hidden className="w-60 max-w-full">{row.picture}</div>
                </li>
              ))}
            </ul>
          </Panel>
          <Part title="Three people, three pairs of hands">One app for everyone would have been one app too many things. Each person holds the order for a few minutes, in a different place, and needs something different from it.</Part>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {HANDS.map(([Glyph, who, where, wants]) => <li key={who} className="rounded-[24px] p-5 sm:p-6" style={{ background: "var(--bg-card)" }}><span aria-hidden className="flex size-12 items-center justify-center rounded-[14px]" style={{ background: BLUSH, color: MAROON }}><Glyph size={23} strokeWidth={1.8} /></span><h3 className="mt-5 text-[19px] font-semibold">{who}</h3><p className="mt-1 text-[15px] leading-[1.5]" style={quiet}>{where}</p><p className="mt-4 border-t pt-4 text-[15px] font-medium leading-[1.5]" style={{ borderColor: "var(--border-subtle)" }}>{wants}</p></li>)}
          </ul>
        </Section>

        <Section id="customer" title="Ordering is about the cut, the kilo and the clock">
          <Part title="The price that matters is per kilo">Regulars buy meat every week, and in kilos. So the product page shows what a kilo costs when you take two, three or four, right under the price.</Part>
          <Sky className="h-[770px]">
            <div className="absolute left-1/2 top-12 -translate-x-1/2 sm:-translate-x-[110%]"><Screen frame="meatty/product" label="A kilo of rendang beef, cheaper per kilo when you buy more" width={300} /></div>
            <div className="absolute left-1/2 top-12 hidden translate-x-[10%] sm:block"><Screen frame="meatty/track" label="The courier on a map, twelve minutes away" width={300} /></div>
          </Sky>
          <Part title="Bad news comes before the payment">A store can close, and a cut can sell out while it sits in the cart. Both are said in the cart itself, next to the thing they affect, so nobody pays and finds out later.</Part>
          <Sky>
            <ScreenPicker
              legend="Pick a situation"
              options={CARTS.map((cart) => ({
                id: cart.id,
                name: cart.name,
                screen: <Screen frame={`meatty/cart-${cart.id}`} label={`The cart when: ${cart.name.toLowerCase()}`} width={300} />,
                facts: <dl className="grid grid-cols-2 gap-4 md:block md:space-y-5">{cart.facts.map(([label, value]) => <div key={label}><dt className="text-[13px]" style={{ color: "var(--sky-ink-dim)" }}>{label}</dt><dd className="mt-0.5 text-[17px] font-medium">{value}</dd></div>)}</dl>,
              }))}
            />
          </Sky>
        </Section>

        <Section id="picker" title="Packing is one long line, with no decisions in it">
          <Text className="pt-3"><p style={quiet}>A picker uses this standing up, with a phone in one hand. So there&apos;s one thing to do on each screen, the buttons are large, and the next step is always at the bottom.</p></Text>
          <Sky><PackingLoop /></Sky>
          <Part title="When something has sold out">The stock on a shelf and the stock in a system don&apos;t always agree. When a pack isn&apos;t there, the picker sees what could replace it, closest first, with the price difference. The store can ask the customer in chat before anything is swapped.</Part>
          <Sky><SwapLoop /></Sky>
        </Section>

        <Section id="courier" title="Delivering is a list of stops, and a photo at the end">
          <Part title="The next address, and nothing in the way">A courier can carry several orders in one trip. The app puts the stops in order, opens the address in Maps, and keeps the chat one tap away for when the gate is hard to find. A photo at the door closes the order.</Part>
          <Sky className="px-5 pt-10 sm:px-4 sm:pt-14">
            <div className="flex flex-wrap items-end justify-center gap-5 min-[1400px]:gap-8">
              <div className="h-[610px] overflow-hidden"><Screen frame="meatty/route" label="The route, with three addresses in order" width={300} /></div>
              <div className="hidden h-[610px] overflow-hidden sm:block"><Screen frame="meatty/drop" label="One delivery: where from, where to and what is in it" width={300} /></div>
              <div className="self-center pb-10"><Screen frame="meatty/proof" label="Take a photo while handing the order over" width={300} radius={24} /></div>
            </div>
          </Sky>
        </Section>

        <Section alone id="follow" title="Follow one order across all three">
          <Sky><OrderFollower legend="Move the order along" stages={STAGES.map((stage) => ({ name: stage.name, cards: stage.cards.map((card) => <StatusCard key={card.app} {...card} />) }))} /></Sky>
          <Text className="pt-8"><p style={quiet}>The number never changes. What changes is who&apos;s holding the order, and each app only says the part its reader can act on.</p></Text>
        </Section>

        <Section alone id="decisions" title="Two calls that held the rest together">
          <Decision
            question="How does the picker know it's the right pack?"
            picture={<div className="absolute left-1/2 -top-[11rem] -translate-x-1/2"><Screen frame="meatty/scan" label="The camera, with a frame to hold a barcode in" width={300} /></div>}
            chose="Scan it" why="The pack answers for itself. The count goes up on its own, and the order can't be marked ready until every item is in."
            turned="Tick it off a list" turnedWhy="One tap less, and it only proves that someone tapped. Beef cuts in a tray look a lot alike."
            turnedPicture={<ul aria-hidden className="space-y-2.5 text-[14px]">{["Beef tenderloin", "Whole chicken", "Rendang beef"].map((item, index) => <li key={item} className="flex items-center gap-3"><span className="flex size-5 items-center justify-center rounded-md" style={index < 2 ? { background: "var(--text-tertiary)", color: "var(--bg-window)" } : { boxShadow: "inset 0 0 0 1.5px var(--border-hover)" }}>{index < 2 && <Check size={13} strokeWidth={3} />}</span>{item}</li>)}</ul>}
            cost="Every pack needs a label that scans. One wet or torn barcode slows down the person we were trying to speed up."
          />
          <Decision
            question="Who owns the order?"
            picture={<div className={`${appFont} absolute inset-0 flex items-center justify-center`}><div className="rounded-[18px] bg-white px-6 py-5 text-[#1f2430] shadow-xl"><p className="text-center text-[19px] font-bold tabular-nums">{ORDER}</p><div className="mt-4 flex gap-2"><Tag tone="blue">Customer</Tag><Tag tone="amber">Picker</Tag><Tag tone="violet">Courier</Tag></div></div></div>}
            chose="Nobody. All three apps read the same one" why="One number and one status, so when someone calls the store, everyone is looking at the same thing."
            turned="A list for each app" turnedWhy="The early spec kept them apart, which is easier to build. Then three lists need a person to keep them in step, and that's the chat group again."
            turnedPicture={<span aria-hidden className="flex gap-3 text-[13px]">{["A-204", "P-0071", "C-18"].map((number) => <span key={number} className="rounded-lg px-3 py-4 font-medium tabular-nums" style={{ background: "var(--bg-card)" }}>{number}</span>)}</span>}
            cost="The three apps had to agree on every status before any of them could be finished, so a change in one meant checking the other two."
          />
        </Section>

        <Section id="outcome" title="It's live, and an order is no longer a message">
          <Text className="pt-3"><p style={quiet}>Customers order, staff pack and couriers deliver with it today. Packing got faster once pickers had a line to follow instead of a chat to read. I don&apos;t have a figure for that to show here, so I won&apos;t guess one.</p></Text>
          <dl className="mt-14 grid grid-cols-3 gap-4 text-center">
            {[["3", "apps, all live"], ["1", "order number between them"], ["25–45", "minutes, as quoted by the shop in January 2027"]].map(([value, label]) => (
              <div key={label} className="flex flex-col-reverse justify-end"><dt className="mt-2 text-[14px] sm:text-[15px]" style={quiet}>{label}</dt><dd className="whitespace-nowrap text-[clamp(1.9rem,7vw,4.5rem)] font-medium leading-none tracking-[-0.04em]">{value}</dd></div>
            ))}
          </dl>
          {link && (
            <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-[28px] p-6 sm:flex-row sm:items-center sm:p-8" style={{ background: "var(--bg-card)" }}>
              <div><h3 className="text-[19px] font-semibold">See it for yourself</h3><p className="mt-1 max-w-[34rem] text-[15px] leading-[1.55]" style={quiet}>The shop opens under its real name, in Indonesian. It has kept changing since I drew it, so expect some differences.</p></div>
              <div className="flex-shrink-0"><ShopLink href={link} /></div>
            </div>
          )}
        </Section>

        <Section alone id="reflection" title="Two things I'd go back to">
          <div className="mt-10 grid gap-4 md:grid-cols-2 [&>*]:min-w-0">
            <div className="rounded-[28px] p-5 sm:p-8" style={{ background: "var(--bg-card)" }}>
              <div aria-hidden className="flex h-60 items-center justify-center gap-6 sm:gap-9">
                <div className="flex h-full w-[8.5rem] flex-col gap-[3px] overflow-hidden rounded-[16px]">{CHECKOUT.map(({ name, icon: Glyph, grow }) => <span key={name} className="flex items-center gap-2 px-3 text-[12px] font-medium" style={{ flex: `${grow} 1 0`, background: "var(--bg-window)" }}><Glyph size={13} style={faint} />{name}</span>)}</div>
                <ArrowRight size={18} style={faint} />
                <div className="space-y-2.5">{["Your order", "Delivery", "Payment"].map((name, index) => <span key={name} className="flex w-[7.5rem] items-center gap-2 rounded-[12px] px-3 py-3 text-[12px] font-medium" style={{ background: "var(--bg-window)" }}><span style={faint}>{index + 1}</span>{name}</span>)}</div>
              </div>
              <h3 className="mt-6 text-[19px] font-semibold">Checkout is one very long page</h3>
              <p className="mt-1.5 text-[15px] leading-[1.6]" style={quiet}>Address, items, courier, nine ways to pay, vouchers and the total all sit in the cart. I&apos;d split it into three short steps, and remember the answers for people who order every week.</p>
            </div>
            <div className="rounded-[28px] p-5 sm:p-8" style={{ background: "var(--bg-card)" }}>
              <div className="flex h-60 items-center justify-center"><Screen frame="meatty/recipe" label="A recipe card for rendang, with the ingredients in stock and the price per serving" radius={14} className="!w-full max-w-[343px]" /></div>
              <h3 className="mt-6 text-[19px] font-semibold">The recipe finder could have waited</h3>
              <p className="mt-1.5 text-[15px] leading-[1.6]" style={quiet}>Say what you feel like eating, get a recipe, add what it needs to the cart. I still like it. But it was extra work for AI-written recipes while ordering, packing and delivering still needed attention, and those are what people come for.</p>
            </div>
          </div>
        </Section>

        {next && <div className="mt-24 sm:mt-32"><CaseNext next={next} /></div>}
      </main>
      <SectionNav title={MEATTY_TITLE} sections={SECTIONS} />
    </div>
  );
}
