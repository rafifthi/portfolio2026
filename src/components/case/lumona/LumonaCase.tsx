import Image from "next/image";
import { type ReactNode, ViewTransition } from "react";
import { ArrowDown, ArrowRight, Boxes, Check, ClipboardList, Factory, FileText, Landmark, LayoutGrid, MapPin, Percent, ShoppingCart, Store, Tags, Truck, Undo2, type LucideIcon } from "lucide-react";
import { caseTransitionName } from "@/lib/portfolio-slug";
import CaseHeader from "../CaseHeader";
import CaseNext, { type CaseLink } from "../CaseNext";
import ScreenPicker from "../ScreenPicker";
import SectionNav from "../SectionNav";
import { Decision, faint, Panel, Part, pill, quiet, Section, Sky, Text } from "../story";
import DeliverySlider from "./DeliverySlider";
import SubmitLoop from "./SubmitLoop";
import Screen, { DeskScreen } from "../Screen";

/* Lumona's own case page. A server component, like every article: see story.tsx. */
export const LUMONA_TITLE = "Lumona ERP";
export const LUMONA_LEAD = "Lumona is an ERP for small retailers, built around one record for every item. I ran the product and designed the screens. We finished the MVP, and it's now on hold.";

/** The case in the CMS, and its stand-in when there is no database. */
export function isLumona(id: string) {
  return id === "lumona-case" || id === "seed-portfolio-lumona-case";
}

const INDIGO = "#4f46e5";

const ITEM_TYPES = [
  { id: "product", name: "Product", category: "Beverages", unit: "Unit", kept: true },
  { id: "service", name: "Service", category: "Fee", unit: "Km", kept: true },
  { id: "bundle", name: "Bundle", category: "Raw materials", unit: "Set", kept: true },
  { id: "material", name: "Material", category: "Raw materials", unit: "Kg", kept: false },
] as const;

function ItemPhoto({ item, size }: { item: "cola" | "milk" | "meal" | "rice"; size: number }) {
  return <Image src={`/images/cases/lumona/${item}.webp`} alt="" width={size} height={size} unoptimized className="flex-shrink-0 rounded-[6px]" />;
}

/** A state a document can be in. */
function StatusTag({ tag }: { tag: "Draft" | "Submitted" | "Cancelled" }) {
  const [ground, ink] = { Draft: ["#e8f3fd", "#1769b0"], Submitted: ["#e5f6ec", "#1c7a45"], Cancelled: ["#eff1f4", "#4b5565"] }[tag];
  return <span className="whitespace-nowrap rounded px-1.5 py-0.5 text-[10.5px] font-medium" style={{ background: ground, color: ink }}>{tag}</span>;
}

const SECTIONS = [
  { id: "overview", name: "Overview" },
  { id: "compare", name: "What I compared" },
  { id: "solution", name: "Solution" },
  { id: "flow", name: "One order" },
  { id: "decisions", name: "Decisions" },
  { id: "scope", name: "Scope" },
  { id: "status", name: "Where it stands" },
  { id: "reflection", name: "Reflection" },
];

function Node({ icon: Glyph, children }: { icon: LucideIcon; children: string }) {
  return <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-medium" style={{ background: "var(--bg-window)", boxShadow: "0 0 0 1px var(--border-subtle)" }}><Glyph size={16} style={faint} />{children}</span>;
}

/** One purchase order and everything it pulls on. */
function OrderWeb() {
  const around: [LucideIcon, string, number, number][] = [[Truck, "Supplier", 17, 20], [Tags, "Items", 50, 11], [MapPin, "Store", 83, 20], [Percent, "Tax", 14, 78], [Landmark, "Costs", 50, 89], [Boxes, "Stock", 86, 78]];
  return (
    <div role="img" aria-label="A purchase order in the middle, joined to its supplier, items, store, tax, costs and stock" className="relative h-[340px] sm:h-[380px]">
      <svg aria-hidden className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        {around.map(([, name, x, y]) => <line key={name} x1="50" y1="50" x2={x} y2={y} stroke="var(--border-hover)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />)}
        <path d="M17 20L50 11L83 20L86 78L50 89L14 78Z" fill="none" stroke="var(--border-hover)" strokeWidth="1.5" strokeDasharray="3 6" vectorEffect="non-scaling-stroke" />
      </svg>
      {around.map(([icon, name, x, y]) => <span aria-hidden key={name} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}><Node icon={icon}>{name}</Node></span>)}
      <span aria-hidden className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-[18px] px-5 py-4 text-[16px] font-semibold text-white" style={{ background: INDIGO }}><FileText size={19} />Purchase order</span>
    </div>
  );
}

const STARTS: { name: string; from: string; text: string; picture: ReactNode; ours?: boolean }[] = [
  { name: "Odoo", from: "Starts from an app", text: "You pick the apps you want, such as Inventory or Purchase, and add more later.", picture: <span className="grid grid-cols-3 gap-2">{[0, 1, 2, 3, 4, 5].map((app) => <span key={app} className="size-9 rounded-[10px]" style={app < 2 ? { background: "var(--text-tertiary)" } : { boxShadow: "inset 0 0 0 1.5px var(--border-hover)" }} />)}</span> },
  { name: "ERPNext", from: "Starts from a document", text: "Work moves as paperwork that is drafted, submitted and, if it's wrong, cancelled and amended.", picture: <span className="flex items-center gap-2">{(["Draft", "Submitted", "Cancelled"] as const).map((tag) => <StatusTag key={tag} tag={tag} />)}</span> },
  { name: "Local POS apps", from: "Start from the till", text: "Selling comes first, and the stock behind it follows.", picture: <span className="flex items-end gap-3"><Store size={44} strokeWidth={1.4} /><span className="text-[22px] font-semibold">19.00</span></span> },
  { name: "Lumona", from: "Starts from the item", text: "Describe a thing once. Buying, storing, pricing and selling all point back to it.", ours: true, picture: <span className="flex items-center gap-2"><ItemPhoto item="milk" size={54} /><ArrowRight size={16} /><span className="grid grid-cols-2 gap-1.5">{[ShoppingCart, Boxes, LayoutGrid, Store].map((Glyph, index) => <span key={index} className="flex size-8 items-center justify-center rounded-lg" style={{ background: "var(--bg-card)" }}><Glyph size={15} /></span>)}</span></span> },
];

const FLOW: { title: string; text: string; picture: ReactNode }[] = [
  { title: "Ask for it", text: "The store requests stock, and says whether it should be bought, moved or made.", picture: <Screen frame="lumona/flow-request" radius={10} flat /> },
  { title: "Order it", text: "The purchase order names the supplier, the price, the tax and where it ships to.", picture: <Screen frame="lumona/flow-order" radius={10} flat /> },
  { title: "Count it in", text: "The receipt points back to the order, so the supplier, store and items are already filled in.", picture: <Screen frame="lumona/flow-receipt" radius={10} flat /> },
];

const MODULES: { name: string; icon: LucideIcon; text: string }[] = [
  { name: "Catalogue", icon: Tags, text: "Items, categories, units" },
  { name: "Locations", icon: MapPin, text: "Stores and warehouses" },
  { name: "Assortment", icon: LayoutGrid, text: "What each store sells" },
  { name: "Purchasing", icon: ShoppingCart, text: "Orders, receipts, returns" },
  { name: "Inventory", icon: Boxes, text: "Balance, transfers, counts" },
  { name: "Sales", icon: ClipboardList, text: "Quotes, orders, delivery" },
  { name: "Finance", icon: Landmark, text: "Accounts, journals, reports" },
  { name: "Point of sale", icon: Store, text: "Designed in its own file" },
];

const STAGES = [
  { name: "Designed", text: "Every area above", done: true },
  { name: "Built", text: "A working MVP", done: true },
  { name: "Used by us", text: "Inside the team only", done: true },
  { name: "Beta testers", text: "Invite and feedback screens drawn, nobody invited", done: false },
  { name: "A real shop", text: "Not yet", done: false },
];

const DAY = [
  { time: "Morning", job: "A delivery turns up", ask: "Can someone count it in with a box under one arm?" },
  { time: "Midday", job: "A shelf runs empty", ask: "Do they know whether to buy more or move some over?" },
  { time: "Closing", job: "The count is off by two", ask: "Do they trust the screen, or the shelf?" },
];

const mixed = ["milk", null, "meal", "rice"] as const;

export default function LumonaCase({ id, next }: { id: string; next: CaseLink | null }) {
  return (
    <div className="min-h-dvh" style={{ background: "var(--bg-window)", color: "var(--text-primary)" }}>
      <CaseHeader title={LUMONA_TITLE} ground="var(--bg-window)" />
      <main className="mx-auto max-w-[72rem] min-[1200px]:max-w-[min(72rem,calc(100vw-14rem))] px-4 pb-24 sm:px-8">
        <div className="mx-auto max-w-[48rem] pt-14 sm:pt-24">
          <p className="flex items-center gap-2 text-[15px]" style={quiet}><Image src="/images/cases/lumona/mark.webp" alt="" width={22} height={22} unoptimized />{LUMONA_TITLE}</p>
          <h1 className="display-serif mt-4 text-[clamp(2.75rem,6vw,4.25rem)]" style={{ textWrap: "balance" }}>An ERP where you only describe a thing once</h1>
          <p className="mt-6 max-w-[40rem] text-[19px] leading-[1.5]" style={quiet}>{LUMONA_LEAD}</p>
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
            {[["Role", "Product manager"], ["Industry", "Small retail"], ["Platform", "Desktop web"], ["Status", "MVP built, on hold"]].map(([label, value]) => (
              <div key={label}><dt className="text-[13px]" style={faint}>{label}</dt><dd className="mt-1 text-[15px]">{value}</dd></div>
            ))}
          </dl>
        </div>

        <ViewTransition name={caseTransitionName(id)} share="case-morph">
          <Sky className="h-[440px] px-4 pt-10 sm:mt-14 sm:h-[560px] sm:px-16 sm:pt-16"><DeskScreen frame="lumona/catalog" label="The item catalogue, with every product, service and bundle in one list" eager /></Sky>
        </ViewTransition>

        <Section id="overview" title="How might we run a shop's whole supply chain without anyone typing the same thing twice?">
          <Part title="Context">Lumona is for small businesses that buy things, store them and sell them. It doesn&apos;t matter much whether that&apos;s clothes, coffee or hardware: stuff comes in, gets organised and gets sold. I set the scope, wrote the stories the team built from, and designed the screens in Figma.</Part>
          <Part title="Problem">On paper a purchase order is a list. In a shop it&apos;s a web. It touches a supplier, a set of items, a store, the tax, the costs and the stock, and changing one of them moves the others. Software that treats each as its own list leaves a person to keep them in step.</Part>
          <Panel><OrderWeb /></Panel>
        </Section>

        <Section id="compare" title="Every tool starts somewhere. Lumona starts with the item">
          <Text className="pt-3"><p style={quiet}>I had designed for retail before this, so I knew the shape of the work. To place Lumona, I compared it with Odoo, ERPNext and local POS apps, and looked at what each one puts first.</p></Text>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STARTS.map((tool) => (
              <li key={tool.name} className="rounded-[24px] p-5" style={tool.ours ? { background: "var(--bg-window)", boxShadow: "0 0 0 1px var(--border-subtle), 0 12px 34px rgb(0 0 0 / 0.1)" } : { background: "var(--bg-card)" }}>
                <div aria-hidden className="flex h-28 items-center justify-center">{tool.picture}</div>
                <h3 className="mt-4 text-[15px]" style={quiet}>{tool.name}</h3>
                <p className="mt-0.5 text-[17px] font-semibold">{tool.from}</p>
                <p className="mt-1.5 text-[15px] leading-[1.5]" style={quiet}>{tool.text}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="solution" title="One item, and everything else points at it">
          <Part title="One form for everything a shop deals in">A carton of milk, a delivery fee and a breakfast set have little in common, but each needs a name, an ID, a category and a unit. So they share a form and a list. The type decides what happens next.</Part>
          <Sky>
            <ScreenPicker
              legend="Pick a type"
              width={320}
              height={555}
              options={ITEM_TYPES.map((type) => ({
                id: type.id,
                name: type.name,
                screen: <Screen frame={`lumona/item-${type.id}`} label={`The New Item form for a ${type.name.toLowerCase()}`} width={320} radius={14} className="!max-w-[calc(100vw-4.5rem)]" />,
                facts: (
                  <dl className="grid grid-cols-3 gap-4 md:block md:space-y-5">
                    {[["Counted in", type.unit], ["Filed under", type.category], ["In the MVP", type.kept ? "Yes" : "Cut"]].map(([label, value]) => (
                      <div key={label}><dt className="text-[13px]" style={{ color: "var(--sky-ink-dim)" }}>{label}</dt><dd className="mt-0.5 text-[17px] font-medium">{value}</dd></div>
                    ))}
                  </dl>
                ),
              }))}
            />
          </Sky>

          <Part title="Each group of stores decides what it sells">The catalogue says what an item is. An assortment says what a group of stores does with it: the selling price, and where it comes from. The same milk can be bought from a supplier in one city and sent over from a warehouse in another.</Part>
          <Sky className="px-4 pb-10 pt-10 sm:px-12 sm:pb-16 sm:pt-14">
            <div className="lg:mr-28"><DeskScreen frame="lumona/assortment" label="An assortment for one group of stores, with a source and a selling price for each item" /></div>
            <div className="relative mt-5 flex justify-end sm:-mt-36"><div className="w-full max-w-[560px] rounded-[12px] bg-white p-4 shadow-[0_16px_44px_rgb(8_20_50/0.3)]"><Screen frame="lumona/source" label="Where one item comes from: its suppliers and their prices" radius={0} flat /></div></div>
          </Sky>

          <Part title="Stock you can read from either side">Someone in a store asks what they have. Someone running several asks who has it. Stock balance answers both from the same numbers, and separates what&apos;s on the shelf from what&apos;s already promised.</Part>
          <Sky className="px-4 pb-10 pt-10 sm:px-16 sm:pb-16 sm:pt-14"><DeskScreen frame="lumona/stock" label="Stock balance for one store, with what is available, on hand and reserved" /></Sky>
        </Section>

        <Section alone id="flow" title="Follow ten cartons of oat milk">
          <ol className="mt-10 grid gap-x-10 gap-y-12 md:grid-cols-3">
            {FLOW.map((step, index) => (
              <li key={step.title} className="relative">
                <div aria-hidden className="flex h-48 items-center justify-center rounded-[22px] px-4" style={{ background: "var(--bg-card)" }}>{step.picture}</div>
                {index < 2 && <ArrowRight aria-hidden size={20} className="absolute -right-[30px] top-[86px] hidden md:block" style={faint} />}
                <h3 className="mt-5 text-[17px] font-semibold"><span className="mr-2 font-normal" style={faint}>{index + 1}</span>{step.title}</h3>
                <p className="mt-1.5 text-[15px] leading-[1.55]" style={quiet}>{step.text}</p>
              </li>
            ))}
          </ol>
          <Part title="What happens at the door">Deliveries are rarely perfect, so the receipt has two columns: received and rejected. What&apos;s received joins the stock. What&apos;s rejected can go straight onto a purchase return.</Part>
          <div className="mt-8 rounded-[28px] p-5 sm:p-8" style={{ boxShadow: "inset 0 0 0 1px var(--border-subtle)" }}><DeliverySlider /></div>
          <Part title="The order itself">This is the heaviest screen in the product, so it reads top to bottom like the paper version: who, what, tax, total.</Part>
          <Sky className="px-4 pb-10 pt-10 sm:px-16 sm:pb-16 sm:pt-14"><DeskScreen frame="lumona/order" label="A purchase order, from supplier and items down to tax and total" /></Sky>
        </Section>

        <Section alone id="decisions" title="Three calls the rest was built on">
          <Decision
            question="Where does an item live?"
            picture={<div className="absolute left-6 top-8 w-[640px] sm:left-10"><Screen frame="lumona/catalog" label="The item catalogue, with every product, service and bundle in one list" radius={12} flat /></div>}
            chose="In one record, whatever it is" why="Purchasing, stock, assortment and sales all read the same item, so a name or a unit is only ever fixed in one place."
            turned="A list for each kind of thing" turnedWhy="Each list would be simpler alone. Then a bundle needs two of them, and the copies start to disagree."
            turnedPicture={<span aria-hidden className="grid grid-cols-2 gap-2.5">{["Products", "Services", "Bundles", "Materials"].map((name, index) => <span key={name} className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px]" style={{ background: "var(--bg-card)" }}>{mixed[index] ? <ItemPhoto item={mixed[index]} size={20} /> : <span className="flex size-5 items-center justify-center rounded-[6px] text-[9px] font-medium" style={{ background: "#edebfb", color: INDIGO }}>HD</span>}{name}</span>)}</span>}
            cost="One form has to make sense for a carton of milk and for a delivery that's counted in kilometres."
          />
          <Decision
            question="Who sets the price?"
            picture={<div className="absolute left-6 top-8 w-[640px] sm:left-10"><Screen frame="lumona/assortment" label="An assortment for one group of stores, with a source and a selling price for each item" radius={12} flat /></div>}
            chose="Each group of stores" why="A group gets its own range, its own prices and its own sources, without copying the item."
            turned="One price for everywhere" turnedWhy="Quicker to set up, until two cities pay different suppliers for the same thing."
            turnedPicture={<span aria-hidden className="flex items-center gap-4"><span className="text-[26px] font-semibold">19.00</span><ArrowRight size={18} style={faint} /><span className="flex gap-1.5">{[0, 1, 2, 3].map((store) => <Store key={store} size={24} strokeWidth={1.6} style={faint} />)}</span></span>}
            cost="Adding an item to the catalogue doesn't put it on sale. Someone has to add it to an assortment too, and a new user has to learn that."
          />
          <Decision
            question="When does a document become real?"
            picture={<SubmitLoop />}
            chose="Draft first, then submit" why="A draft can be changed as often as you like. Submitting locks it, so the numbers other documents rely on stay put."
            turned="Save, and edit any time" turnedWhy="Friendlier on the day. But an order edited after the delivery no longer matches what was received."
            turnedPicture={<span aria-hidden className="space-y-2 text-[14px]">{[["Ordered", "10", "12"], ["Received", "10", ""]].map(([name, was, now]) => <span key={name} className="flex w-48 items-center justify-between"><span style={quiet}>{name}</span><span className="font-medium">{now ? <><s className="mr-2 font-normal" style={faint}>{was}</s>{now}</> : was}</span></span>)}</span>}
            cost="A typo spotted after submitting can't just be fixed. The document has to be cancelled and amended."
          />
        </Section>

        <Section id="scope" title="I drew a factory, then cut it">
          <Text className="pt-3"><p style={quiet}>The file has work orders, recipes and materials for shops that make what they sell. I took all of it out of the MVP. Most of what a shop needs is buying and selling, and a product that tries to cover every business at once doesn&apos;t get finished.</p></Text>
          <div className="mt-10 grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] [&>*]:min-w-0">
            <div className="rounded-[28px] p-5 sm:p-8" style={{ background: "var(--bg-card)" }}>
              <h3 className={pill} style={{ background: "var(--accent-fill)", color: "var(--accent-on)" }}><Check size={14} strokeWidth={2.5} />Stayed</h3>
              <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {MODULES.map(({ name, icon: Glyph, text }) => <li key={name} className="flex items-center gap-3.5 rounded-[16px] p-3.5" style={{ background: "var(--bg-window)" }}><Glyph aria-hidden size={21} strokeWidth={1.7} /><span><span className="block text-[15px] font-medium">{name}</span><span className="block text-[13px]" style={quiet}>{text}</span></span></li>)}
              </ul>
            </div>
            <div className="flex flex-col rounded-[28px] border-2 border-dashed p-5 sm:p-8" style={{ borderColor: "var(--border-hover)" }}>
              <h3 className={`${pill} self-start`} style={{ background: "var(--bg-card)" }}><Factory size={14} />Cut</h3>
              <div aria-hidden className="mt-5 flex flex-1 items-center justify-center opacity-70 grayscale"><div className="h-[230px] w-full overflow-hidden rounded-[10px]"><Screen frame="lumona/work-order" width={620} radius={0} flat /></div></div>
              <p className="mt-5 text-[15px] leading-[1.55]" style={quiet}>Production, recipes and raw materials. The places they&apos;d plug in are still there: an item can be a material, and stock can come from being made.</p>
            </div>
          </div>
        </Section>

        <Section alone id="status" title="It works, and it's paused">
          <ol className="mt-10 grid gap-y-6 md:grid-cols-5">
            {STAGES.map((stage, index) => (
              <li key={stage.name} className="relative flex gap-4 md:block md:pr-5">
                {index < STAGES.length - 1 && <span aria-hidden className="absolute left-4 top-8 h-[calc(100%-0.5rem)] border-l-2 md:left-8 md:top-4 md:h-0 md:w-[calc(100%-2rem)] md:border-l-0 md:border-t-2" style={{ borderColor: "var(--border-hover)", borderStyle: STAGES[index + 1].done ? "solid" : "dashed" }} />}
                <span aria-hidden className="relative flex size-8 flex-shrink-0 items-center justify-center rounded-full" style={stage.done ? { background: "var(--accent-fill)", color: "var(--accent-on)" } : { background: "var(--bg-window)", boxShadow: "inset 0 0 0 2px var(--border-hover)" }}>{stage.done && <Check size={16} strokeWidth={3} />}</span>
                <div className="md:mt-4"><h3 className="text-[17px] font-semibold">{stage.name}<span className="sr-only">{stage.done ? ", done" : ", not reached"}</span></h3><p className="mt-1 text-[15px] leading-[1.5]" style={quiet}>{stage.text}</p></div>
              </li>
            ))}
          </ol>
          <Text className="pt-12"><p style={quiet}>There are no customers and no results to quote. What exists is a working product, and a way of thinking about a messy subject that I&apos;d use again.</p></Text>
        </Section>

        <Section id="reflection" title="It never spent a day in a real shop">
          <Text className="pt-3"><p style={quiet}>That&apos;s the weak spot. We used it ourselves, and we already knew where everything was. Before adding anything, I&apos;d put it in one shop for one working day and watch three moments.</p></Text>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {DAY.map((moment, index) => (
              <li key={moment.time} className="relative rounded-[28px] p-5 sm:p-7" style={{ background: "var(--bg-card)" }}>
                <p className="flex items-center gap-2 text-[14px]" style={quiet}>{[<Truck key="t" size={17} />, <Boxes key="b" size={17} />, <Undo2 key="u" size={17} />][index]}{moment.time}</p>
                <h3 className="mt-4 text-[19px] font-semibold">{moment.job}</h3>
                <ArrowDown aria-hidden size={18} className="my-3" style={faint} />
                <p className="text-[15px] leading-[1.55]" style={quiet}>{moment.ask}</p>
              </li>
            ))}
          </ol>
        </Section>

        {next && <div className="mt-24 sm:mt-32"><CaseNext next={next} /></div>}
      </main>
      <SectionNav title={LUMONA_TITLE} sections={SECTIONS} />
    </div>
  );
}
