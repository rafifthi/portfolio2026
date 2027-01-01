import type { ReactNode } from "react";
import {
  AlarmClock, ArrowLeft, Bell, ChevronDown, Download, Gift, History, House, Info, Lock, Paperclip, ReceiptText, RefreshCw, ShoppingCart, Star, Trash2, Upload, User, Users,
} from "lucide-react";
import { Coin, Garment, Gem, Qr, type Tier } from "./art";
import { abhaya, poppins } from "./fonts";

/**
 * Sakinah's screens, rebuilt from the Figma file at 300px wide. They are
 * pictures: each phone has one label and hides its contents from assistive
 * tech. Sample numbers that disagreed between screens were made to agree.
 */
const MAROON = "#972530";
const BLUSH = "#f5e6e8";
const serif = "[font-family:var(--font-app-serif)]";

const THEME: Record<Tier, { page: string; card: string; panel: string; inner: string; line: string; text: string; dim: string; track: string; fill: string; note: string; button: string; buttonText: string }> = {
  white: { page: "#e6eef5", card: "linear-gradient(105deg,#d0dfea,#f8fafb)", panel: "#ffffff", inner: "#ffffff", line: "#e6e6e6", text: "#222222", dim: "#555555", track: "#c3ced6", fill: "#82858c", note: BLUSH, button: BLUSH, buttonText: MAROON },
  maroon: { page: "#22040a", card: "linear-gradient(120deg,#8d2430,#5c131c 48%,#9b2934)", panel: "#3f0d14", inner: "#58131c", line: "transparent", text: "#ffffff", dim: "#e7cfd1", track: "#3d0a11", fill: "#ffffff", note: "#3f0d14", button: "#7a1d27", buttonText: "#ffffff" },
  black: { page: "#0c0c0c", card: "linear-gradient(120deg,#3c3c3c,#0b0b0b 50%,#414141)", panel: "#181818", inner: "#272727", line: "transparent", text: "#ffffff", dim: "#cfcfcf", track: "#4a4a4a", fill: "#ffffff", note: "#3f0d14", button: "#7a1d27", buttonText: "#ffffff" },
};

export const TIER_FACTS: Record<Tier, { name: string; from: string; low: string; high: string }> = {
  white: { name: "White", from: "When you join", low: "0.5x", high: "1x" },
  maroon: { name: "Maroon", from: "1,000 points", low: "0.75x", high: "2x" },
  black: { name: "Black", from: "3,000 points", low: "1.5x", high: "3x" },
};

/** Gives the app's typefaces to a piece of it shown outside a phone. */
export const appFonts = `${poppins.variable} ${abhaya.variable} [font-family:var(--font-app)]`;

export function Phone({ label, children, page = "#f4f4f4", height = 610, className = "" }: { label: string; children: ReactNode; page?: string; height?: number; className?: string }) {
  return (
    <div role="img" aria-label={label} className={`${appFonts} w-[300px] flex-shrink-0 overflow-hidden rounded-[38px] bg-white text-left text-[11px] leading-[1.4] text-[#222] ${className}`} style={{ height, boxShadow: "0 0 0 1px rgb(0 0 0 / 0.08), 0 24px 50px rgb(6 18 44 / 0.3)" }}>
      <div aria-hidden className="flex h-full flex-col">
        <div className="relative flex h-[38px] flex-shrink-0 items-center justify-between px-7 text-[13px] font-semibold text-black">
          <span>9:41</span>
          <span className="absolute left-1/2 top-[7px] h-[25px] w-[88px] -translate-x-1/2 rounded-full bg-black" />
          <span className="h-[9px] w-[19px] rounded-[3px] bg-black" />
        </div>
        <div className="mx-2.5 mb-2 flex h-[27px] flex-shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#e8e8ec] text-[12px] text-black">
          <Lock size={9} strokeWidth={3} />
          <span>sakinah.co.my<span className="text-[#77777c]">/loyalty</span></span>
        </div>
        <div className="min-h-0 flex-1 overflow-hidden" style={{ background: page }}>{children}</div>
      </div>
    </div>
  );
}

export function TierCard({ tier }: { tier: Tier }) {
  const theme = THEME[tier];
  const progress = { white: ["500", " / 1,000 points", 50], maroon: ["1,500", " / 3,000 points", 50], black: ["3,500", " points", 100] }[tier] as [string, string, number];
  const line = { white: ["500 points", " to reach Maroon"], maroon: ["1,500 points", " to reach Black"], black: ["Top tier.", " The highest earn rate"] }[tier];
  return (
    <div className="rounded-2xl" style={{ background: theme.note }}>
      <div className="flex items-center justify-between gap-2 rounded-2xl p-3.5" style={{ background: theme.card, color: theme.text, boxShadow: "0 2px 6px rgb(0 0 0 / 0.1)" }}>
        <div className="min-w-0 flex-1">
          <p className={`${serif} text-[17px] leading-none`}>{TIER_FACTS[tier].name}</p>
          <p className="mt-3 text-[11.5px]"><span className={`${serif} text-[14px]`}>{progress[0]}</span>{progress[1]}</p>
          <div className="mt-1.5 h-[4px] w-full rounded-full" style={{ background: theme.track }}>
            <div className="h-full rounded-full" style={{ width: `${progress[2]}%`, background: theme.fill }} />
          </div>
          <p className="mt-2 text-[9.5px]" style={{ color: theme.dim }}><b className="font-semibold" style={{ color: theme.text }}>{line[0]}</b>{line[1]}</p>
        </div>
        <Gem tier={tier} size={56} />
      </div>
      <p className="flex items-center gap-1.5 px-3.5 py-1.5 text-[9.5px]" style={{ color: theme.text }}>
        <Info size={10} /> <span><b className="font-semibold">50 points</b> will expire on 18 Nov</span>
      </p>
    </div>
  );
}

export function PointsScreen({ tier, height }: { tier: Tier; height?: number }) {
  const theme = THEME[tier];
  const facts = TIER_FACTS[tier];
  const panel = { background: theme.panel };
  return (
    <Phone label={`My Points in the ${facts.name} tier`} page={theme.page} height={height}>
      <div className="space-y-2.5 px-3 pt-3.5" style={{ color: theme.text }}>
        <div className="flex items-center gap-3 pb-2 text-[13px] font-medium"><ArrowLeft size={16} /><span className="flex-1">My Points</span><History size={16} /></div>
        <TierCard tier={tier} />
        <div className="rounded-2xl p-3" style={panel}>
          <p className="text-[12px] font-medium">Points Multiplier</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {[[facts.low, "below"], [facts.high, "above"]].map(([rate, side]) => (
              <div key={side} className="rounded-[10px] border p-2" style={{ background: theme.inner, borderColor: theme.line }}>
                <p className="text-[13px] font-medium">{rate}</p>
                <p className="mt-0.5 text-[9px]" style={{ color: theme.dim }}>points per RM, orders {side} RM300</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl p-3.5 text-center" style={panel}>
          <p className="text-[12px] font-medium">Haven&apos;t received your points?</p>
          <p className="mx-auto mt-1 max-w-[200px] text-[9.5px]" style={{ color: theme.dim }}>Upload your payment receipt and we&apos;ll add your missing points.</p>
          <p className="mt-2.5 rounded-xl py-2 text-[11.5px] font-medium" style={{ background: theme.button, color: theme.buttonText }}>Claim Points</p>
        </div>
      </div>
    </Phone>
  );
}

function Redeem({ children = "Redeem" }: { children?: string }) {
  return <span className="inline-block rounded-full px-2.5 py-1 text-[9.5px] font-medium text-white" style={{ background: MAROON }}>{children}</span>;
}

function Points({ value }: { value: string }) {
  return <span className="flex items-center gap-1 text-[10.5px] font-medium" style={{ color: MAROON }}><Coin size={11} />{value}</span>;
}

export function HomeScreen({ height = 640 }: { height?: number }) {
  return (
    <Phone label="Home: points balance, tier card, vouchers and items to redeem" height={height}>
      <div className="px-3 pb-7 pt-3" style={{ background: "#8b2430" }}>
        <p className="flex items-center justify-between text-white"><span className={`${serif} text-[15px] tracking-wide`}>SAKINAH</span><Bell size={15} /></p>
      </div>
      <div className="-mt-4 space-y-3 px-3">
        <div className="rounded-2xl bg-white p-3 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-full text-[11px] font-medium" style={{ background: BLUSH, color: MAROON }}>NA</span>
            <span className="flex-1"><b className="block text-[12.5px] font-medium leading-tight">Nur Aulia Hanni</b><span className="text-[9.5px] text-[#666]">My Points</span></span>
            <Qr size={22} />
          </div>
          <p className="mt-2.5 flex items-center justify-between border-t border-[#eee] pt-2"><span>Balance</span><span className="flex items-center gap-1 text-[13px] font-semibold"><Coin size={13} />500</span></p>
        </div>
        <TierCard tier="white" />
      </div>
      <div className="mt-3 bg-white px-3 py-3">
        <p className="text-[12px] font-medium">Limited Voucher</p>
        <VoucherRow offer="20% off" name="Sign Up Today" value="800" />
        <VoucherRow offer="Buy 1 Get 1" name="Exclusive Offer" value="2,000" />
      </div>
    </Phone>
  );
}

function VoucherRow({ offer, name, value }: { offer: string; name: string; value: string }) {
  return (
    <div className="mt-2.5 flex items-center gap-2.5">
      <span className="flex h-9 w-[74px] items-center justify-center rounded-lg text-[10.5px] font-medium" style={{ background: BLUSH, color: MAROON }}>{offer}</span>
      <span className="flex-1 leading-tight">{name}<Points value={value} /></span>
      <Redeem />
    </div>
  );
}

const ITEMS = [
  { name: "Telekung, lilac", kind: "telekung", tone: "#9a8f9c", value: "1,500" },
  { name: "Telekung, black", kind: "telekung", tone: "#2b2a2d", value: "750" },
  { name: "Thobe, black", kind: "thobe", tone: "#37383c", value: "3,500" },
  { name: "Thobe, sand", kind: "thobe", tone: "#c9ae92", value: "1,250" },
] as const;

export function RewardsScreen({ height = 560 }: { height?: number }) {
  const tabs = [[House, "Home"], [Users, "Community"], [Gift, "Rewards"], [ReceiptText, "Transaction"], [User, "Profile"]] as const;
  return (
    <Phone label="Rewards: clothes priced in points, each with a Redeem button" height={height}>
      <div className="flex h-full flex-col">
        <p className="flex items-center justify-between bg-white px-3 py-3 text-[12px] font-medium">Your Points <span className="flex items-center gap-1"><Coin size={12} />1,500</span></p>
        <div className="grid flex-1 grid-cols-2 content-start gap-2 overflow-hidden p-3">
          {ITEMS.map((item) => (
            <div key={item.name} className="overflow-hidden rounded-xl bg-white">
              <Garment kind={item.kind} tone={item.tone} className="h-[104px] w-full" />
              <div className="space-y-1 p-2"><p className="text-[10.5px]">{item.name}</p><div className="flex items-center justify-between"><Points value={item.value} /><Redeem /></div></div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-5 rounded-t-2xl bg-white px-1 pb-4 pt-2.5 text-center text-[8.5px] text-[#777]" style={{ boxShadow: "0 -2px 10px rgb(0 0 0 / 0.06)" }}>
          {tabs.map(([TabIcon, name]) => <span key={name} style={name === "Rewards" ? { color: MAROON, fontWeight: 600 } : undefined}><TabIcon size={15} className="mx-auto mb-0.5" />{name}</span>)}
        </div>
      </div>
    </Phone>
  );
}

const HISTORY = [
  [ShoppingCart, "In store", "+300", "#2f8f3e"],
  [AlarmClock, "Expiring points", "-50", MAROON],
  [ReceiptText, "Claim by receipt", "+300", "#2f8f3e"],
  [Gift, "Redeem rewards", "-3,500", MAROON],
  [RefreshCw, "Claim pending", "300", "#222"],
  [ReceiptText, "Claim by receipt", "+300", "#2f8f3e"],
] as const;

export function HistoryScreen({ height = 560 }: { height?: number }) {
  return (
    <Phone label="Points History: every point earned, claimed, spent or expired" height={height}>
      <div className="bg-white px-3 pb-3 pt-3">
        <p className="flex items-center gap-3 text-[13px] font-medium"><ArrowLeft size={16} />Points History</p>
        <p className="mt-3 flex gap-1.5 text-[10px]">{["Redeemed", "Received", "Pending", "Expired"].map((name) => <span key={name} className="rounded-full bg-[#f2f2f2] px-2.5 py-1">{name}</span>)}</p>
      </div>
      <div className="space-y-2 p-3">
        {HISTORY.map(([RowIcon, name, value, color], index) => (
          <div key={index} className="flex items-center gap-2.5 rounded-xl bg-white p-2.5">
            <span className="flex size-7 items-center justify-center rounded-lg" style={{ background: BLUSH, color: MAROON }}><RowIcon size={14} /></span>
            <span className="flex-1 leading-tight">{name}<span className="block text-[9px] text-[#666]">5 Oct</span></span>
            <span className="text-[11.5px] font-medium" style={{ color }}>{value}</span>
          </div>
        ))}
      </div>
    </Phone>
  );
}

export function UploadSheet() {
  return (
    <div role="img" aria-label="Upload Receipt: attach a photo, describe the issue, submit" className={`${poppins.variable} w-[300px] flex-shrink-0 rounded-[26px] bg-white p-4 text-left text-[11px] text-[#222] [font-family:var(--font-app)]`} style={{ boxShadow: "0 24px 50px rgb(6 18 44 / 0.3)" }}>
      <div aria-hidden>
        <span className="mx-auto block h-1 w-12 rounded-full bg-[#ddd]" />
        <p className="mt-4 text-[13px] font-semibold">Upload Receipt</p>
        <p className="mt-3 flex items-center justify-center gap-2 rounded-xl py-2.5 font-medium" style={{ background: BLUSH, color: MAROON }}><Upload size={13} />Upload Receipt</p>
        <p className="mt-3 flex items-center gap-2 border-b border-[#ddd] pb-2"><Paperclip size={12} /><span className="flex-1">receipt.png</span><Trash2 size={12} color={MAROON} /></p>
        <p className="mt-3 font-medium">Issues</p>
        <p className="mt-1.5 rounded-full border border-[#ddd] px-3 py-2 text-[#666]">Describe your issues</p>
        <p className="mt-3.5 rounded-xl py-2.5 text-center font-medium text-white" style={{ background: MAROON }}>Submit</p>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <div className="mt-3"><p className="text-[10.5px] font-medium">{label}</p><p className="mt-1.5 flex items-center gap-1.5 rounded-full border border-[#ddd] px-3 py-2">{children}</p></div>;
}

const country = <span className="flex items-center gap-1 border-r border-[#ddd] pr-2">+60 <ChevronDown size={11} /></span>;
const cta = (text: string) => <p className="mt-4 rounded-xl py-2.5 text-center font-medium text-white" style={{ background: MAROON }}>{text}</p>;

export function SignInScreen({ step, height = 400 }: { step: 1 | 2 | 3; height?: number }) {
  return (
    <Phone label={["Enter phone number", "Enter the six digit code", "Join membership with name and email"][step - 1]} page="#fff" height={height}>
      <div className="px-4 pt-3">
        <ArrowLeft size={16} />
        {step === 1 && <><p className="mt-5 text-[15px] font-semibold">Enter phone number</p><Field label="Phone Number">{country} 12 345 6789</Field>{cta("Continue")}</>}
        {step === 2 && (
          <>
            <p className="mt-5 text-[15px] font-semibold">Enter authentication code</p>
            <p className="mt-1.5 text-[#555]">Sent to +60 12 345 6789</p>
            <p className="mt-4 flex justify-between">{[..."568327"].map((digit, index) => <span key={index} className="flex size-9 items-center justify-center rounded-full border text-[13px]" style={{ borderColor: index === 5 ? MAROON : "#ddd" }}>{digit}</span>)}</p>
            <p className="mt-4 text-center text-[10.5px]">Didn&apos;t receive the code? <b className="font-medium" style={{ color: MAROON }}>Resend Code</b></p>
            {cta("Continue")}
          </>
        )}
        {step === 3 && <><p className="mt-5 text-[15px] font-semibold">Join membership</p><Field label="Email">nur.hanni@mail.com</Field><Field label="Full name">Nur Aulia Hanni</Field>{cta("Sign Up")}</>}
      </div>
    </Phone>
  );
}

export function ReviewCard() {
  return (
    <div role="img" aria-label="Write a Review: stars, height, weight and how it fits, for 100 points" className={`${poppins.variable} w-full max-w-[300px] rounded-2xl bg-white p-4 text-left text-[11px] text-[#222] [font-family:var(--font-app)]`} style={{ boxShadow: "0 0 0 1px rgb(0 0 0 / 0.06)" }}>
      <div aria-hidden>
        <p className="flex items-center gap-2 rounded-lg px-2.5 py-2" style={{ background: BLUSH }}><Coin size={14} /><span>Earn <b className="font-semibold" style={{ color: MAROON }}>100 points</b> for your review</span></p>
        <p className="mt-3 flex justify-center gap-1.5">{[1, 2, 3, 4, 5].map((star) => <Star key={star} size={20} fill={star < 5 ? "#f0b03d" : "#d9dcdf"} stroke="none" />)}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">{["170 - 177 cm", "60 - 64 kg"].map((size) => <span key={size} className="flex items-center justify-between rounded-full border border-[#ddd] px-3 py-1.5">{size}<ChevronDown size={11} /></span>)}</div>
        <p className="mt-3 flex justify-between text-[10px]"><span>Tight</span><span>Fit</span><span>Loose</span></p>
        <div className="relative mt-1.5 h-[3px] rounded-full bg-[#ddd]"><span className="absolute inset-y-0 left-0 w-1/2 rounded-full" style={{ background: MAROON }} /><span className="absolute left-1/2 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border bg-white" style={{ borderColor: "#aaa" }} /></div>
      </div>
    </div>
  );
}

export function VoucherTicket() {
  return (
    <div role="img" aria-label="A redeemed voucher with its QR code to show at the till" className={`${poppins.variable} relative w-full max-w-[300px] rounded-2xl bg-white p-4 text-left text-[11px] text-[#222] [font-family:var(--font-app)]`} style={{ boxShadow: "0 0 0 1px rgb(0 0 0 / 0.06)" }}>
      <div aria-hidden>
        <div className="flex items-center gap-3"><span className="flex h-11 w-20 items-center justify-center rounded-lg text-[13px] font-medium" style={{ background: BLUSH, color: MAROON }}>20% off</span><span className="leading-tight">Sign Up Today<Points value="800" /></span></div>
        <div className="my-3.5 border-t border-dashed border-[#ccc]" />
        <div className="flex items-center justify-between"><Qr size={64} color="#222" /><Redeem>Show QR</Redeem></div>
      </div>
    </div>
  );
}

export const POINT_STATES = [
  { name: "Received", value: "300", icon: Download, color: "#2f8f3e", tint: "#e5f4e8", text: "In your balance, with the date it lasts until." },
  { name: "Pending", value: "300", icon: RefreshCw, color: "#b8611a", tint: "#fdf0e3", text: "A receipt you sent is being checked." },
  { name: "Redeemed", value: "3,500", icon: Gift, color: MAROON, tint: BLUSH, text: "Spent, with the item it bought." },
  { name: "Expired", value: "50", icon: AlarmClock, color: MAROON, tint: BLUSH, text: "Gone, and it says when." },
];
