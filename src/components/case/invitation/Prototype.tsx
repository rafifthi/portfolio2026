"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import Screen, { type Frame } from "../Screen";
import { type Box, DoorGlow, GardenGlow, help, place, spin } from "./Glow";

type Step = "name" | "splash" | "door" | "garden";
export type PopupId = "couple" | "event" | "rsvp" | "wishes" | "gallery" | "gift" | "help";
export type Note = { title: string; text: string };

/** The area of the phone between the browser's bars. Popups live inside it. */
const PAGE: Box = [0, 98, 393, 671];
const SPOTS: [PopupId, Box][] = [["wishes", [2, 340, 166, 157]], ["event", [256, 267, 137, 107]], ["rsvp", [39, 171, 120, 120]], ["gallery", [249, 504, 123, 112]], ["gift", [17, 583, 191, 114]], ["couple", [145, 423, 102, 147]], ["help", [334, 644, 40, 40]]];
const DISSOLVE = "transition-[opacity,visibility] duration-300 ease-[cubic-bezier(0.32,0,0.67,0)] motion-reduce:transition-none";
const RING = "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white";
const shown = (on: boolean): CSSProperties => ({ opacity: on ? 1 : 0, visibility: on ? "visible" : "hidden" });

/** An invisible control over something drawn in a screen. */
function Tap({ at, of, label, onTap, round = "10px", pressed }: { at: Box; of?: readonly [number, number]; label: string; onTap: () => void; round?: string; pressed?: boolean }) {
  return <button type="button" aria-label={label} aria-pressed={pressed} onClick={onTap} className={`absolute cursor-pointer ${RING}`} style={{ ...place(at, of), borderRadius: round }} />;
}

function Layer({ on, children, className = "", style }: { on: boolean; children: ReactNode; className?: string; style?: CSSProperties }) {
  return <div inert={!on} className={`absolute inset-0 ${DISSOLVE} ${className}`} style={{ ...style, ...shown(on) }}>{children}</div>;
}

const Art = ({ frame, className }: { frame: Frame; className?: string }) => <Screen frame={frame} radius={0} flat className={className} />;

/**
 * The invitation, running: name, loading, door, garden and every popup, with
 * the taps and timings of its Figma prototype. The words beside it come from
 * the server, like all article text.
 */
export default function Prototype({ objects, steps, notes }: { objects: [PopupId, string][]; steps: Record<Step, Note>; notes: Record<PopupId, Note> }) {
  const [step, setStep] = useState<Step>("name");
  const [open, setOpen] = useState<PopupId | null>(null);
  const [person, setPerson] = useState<"groom" | "bride">("groom");
  const [tab, setTab] = useState<"time" | "place" | "photos">("time");
  const [page, setPage] = useState(0);
  const [card, setCard] = useState(0);
  const [bank, setBank] = useState(false);
  const [wallet, setWallet] = useState(false);
  const [mute, setMute] = useState(false);
  const phone = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);

  useEffect(() => {
    if (step !== "splash") return;
    const timer = setTimeout(() => setStep("door"), 1500);
    return () => clearTimeout(timer);
  }, [step]);

  // The tapped thing goes away with its screen, so focus moves to what replaces it.
  useEffect(() => {
    if (!moveFocus.current || step === "splash") return;
    // A screen can't take focus until its fade has begun.
    const timer = setTimeout(() => {
      moveFocus.current = false;
      const active = phone.current?.querySelector<HTMLElement>("[data-active='true']");
      (active?.querySelector<HTMLElement>("[data-first] button") ?? active?.querySelector<HTMLElement>("button:not([tabindex='-1'])") ?? phone.current)?.focus({ preventScroll: true });
    }, 60);
    return () => clearTimeout(timer);
  }, [step, open, wallet]);

  const go = (next: Step) => { moveFocus.current = true; setStep(next); };
  const show = (id: PopupId) => { setPerson("groom"); setTab("time"); setPage(0); setCard(0); setBank(false); setWallet(false); setStep("garden"); setOpen(id); };
  const tap = (id: PopupId) => { moveFocus.current = true; show(id); };
  const close = () => { moveFocus.current = true; if (wallet) setWallet(false); else setOpen(null); };
  const restart = () => { setOpen(null); setWallet(false); setMute(false); setStep("name"); };

  const note = open ? notes[open] : steps[step];
  const P = [393, 671] as const;
  const back = <button type="button" tabIndex={-1} aria-hidden onClick={close} className="absolute inset-0 cursor-default" />;
  const cross = (at: Box) => <span data-first className="absolute" style={place(at, P)}><button type="button" aria-label="Close" onClick={close} className={`block size-full rounded-[6px] ${RING}`}><Art frame="invitation/close" /></button></span>;
  const popup = (id: PopupId) => ({ on: open === id && step === "garden", "data-active": open === id && !wallet });
  const sheet = (id: PopupId): CSSProperties => ({ transform: open === id ? "none" : "translateY(100%)" });
  const SHEET = "absolute inset-x-0 bottom-0 overflow-hidden rounded-t-[12px] bg-white transition-transform duration-300 ease-[cubic-bezier(0.33,1,0.68,1)] motion-reduce:transition-none";
  const chip = "rounded-full px-4 py-2 text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  return (
    <div className="grid items-center gap-8 px-5 py-8 sm:px-10 md:grid-cols-[1fr_340px_1fr] md:py-12">
      <div className="flex flex-wrap gap-2 md:flex-col md:items-start">
        <div role="group" aria-label="Things in the garden" className="contents">
          {objects.map(([id, name]) => {
            const on = open === id;
            return <button key={id} type="button" aria-pressed={on} onClick={() => (on ? setOpen(null) : show(id))} className={chip} style={on ? { background: "#fff", color: "#000" } : { background: "var(--glass-menu)", color: "#fff" }}>{name}</button>;
          })}
        </div>
        <button type="button" onClick={restart} disabled={step === "name"} className={`${chip} inline-flex items-center gap-2 text-white disabled:opacity-50 md:mt-4`}><RotateCcw aria-hidden size={15} />Start again</button>
      </div>

      <div ref={phone} tabIndex={-1} role="group" aria-label="The invitation, working" className="relative order-last aspect-[393/852] w-full max-w-[340px] justify-self-center overflow-hidden rounded-[30px] bg-white outline-none md:order-none" style={{ boxShadow: "0 18px 50px rgb(8 20 50 / 0.28)" }} onKeyDown={(event) => { if (event.key === "Escape" && open) close(); }}>
        <div data-active={step === "garden" && !open}>
          <Layer on={step === "garden"}>
            <Art frame="invitation/garden" />
            <GardenGlow />
            <span aria-hidden className={`pointer-events-none absolute rounded-full ${help}`} style={place([334, 644, 40, 40])} />
            <span aria-hidden className={`absolute ${mute ? "" : "invisible"}`} style={place([334, 697, 40, 40])}><Art frame="invitation/mute" /></span>
            <div inert={open !== null}>
              {SPOTS.map(([id, at]) => <Tap key={id} at={at} label={notes[id].title} onTap={() => tap(id)} round={id === "help" || id === "rsvp" ? "50%" : "14px"} />)}
              <Tap at={[334, 697, 40, 40]} label="Music" pressed={!mute} onTap={() => setMute(!mute)} round="50%" />
            </div>
          </Layer>
        </div>

        <div data-active={step === "door"}><Layer on={step === "door"}><Art frame="invitation/door" /><DoorGlow /><Tap at={[60, 290, 260, 380]} label="Open the door" onTap={() => go("garden")} round="40%" /></Layer></div>
        <Layer on={step === "splash"}><Art frame="invitation/splash" /><span aria-hidden className={`absolute ${spin}`} style={place([136.5, 350, 120, 120])}><Art frame="invitation/logo" /></span></Layer>
        <div data-active={step === "name"}><Layer on={step === "name"}><Art frame="invitation/name" /><Tap at={[24, 697, 345, 40]} label="Masuk (enter)" onTap={() => go("splash")} round="99px" /></Layer></div>

        <div className={`absolute overflow-hidden ${open && step === "garden" ? "" : "pointer-events-none"}`} style={place(PAGE)}>
          <div data-active={popup("couple")["data-active"]}><Layer on={popup("couple").on} style={{ background: "rgb(0 0 0 / 0.8)" }}>
            {back}
            <div className="pointer-events-none absolute" style={place([29, 90, 336, 492], P)}><Art frame={person === "groom" ? "invitation/couple-groom" : "invitation/couple-bride"} /></div>
            <Tap at={[29, 112, 159, 210]} of={P} label="The groom" pressed={person === "groom"} onTap={() => setPerson("groom")} />
            <Tap at={[208, 110, 158, 209]} of={P} label="The bride" pressed={person === "bride"} onTap={() => setPerson("bride")} />
            {cross([335, 20, 40, 40])}
          </Layer></div>

          <div data-active={popup("event")["data-active"]}><Layer on={popup("event").on} style={{ background: "rgb(0 0 0 / 0.55)" }}>
            {back}
            <div className="pointer-events-none absolute" style={place([33, 59, 327, 552], P)}>{(["time", "place", "photos"] as const).map((id) => <div key={id} className={id === tab ? "" : "hidden"}><Art frame={`invitation/event-${id}`} /></div>)}</div>
            <Tap at={[33, 59, 92, 45]} of={P} label="Waktu (time)" pressed={tab === "time"} onTap={() => setTab("time")} />
            <Tap at={[128, 59, 92, 45]} of={P} label="Lokasi (place)" pressed={tab === "place"} onTap={() => setTab("place")} />
            <Tap at={[222, 59, 138, 45]} of={P} label="Dokumentasi (photos)" pressed={tab === "photos"} onTap={() => setTab("photos")} />
            {cross([335, 12, 40, 40])}
          </Layer></div>

          <div data-active={popup("wishes")["data-active"]}><Layer on={popup("wishes").on} style={{ background: "rgb(0 0 0 / 0.3)" }}><div className="pointer-events-none"><Art frame="invitation/pop-wishes" /></div>{back}{cross([343, 8, 40, 40])}</Layer></div>

          <div data-active={popup("gallery")["data-active"]}><Layer on={popup("gallery").on} style={{ background: "rgb(0 0 0 / 0.3)" }}>
            {([1, 2, 3, 4] as const).map((number, index) => <div key={number} className={`pointer-events-none absolute inset-0 ${DISSOLVE}`} style={shown(open === "gallery" && index === page)}><Art frame={`invitation/gallery-${number}`} /></div>)}
            {back}
            <span data-first className="contents"><Tap at={[335, 38, 40, 40]} of={P} label="Close" onTap={close} /></span>
            {page > 0 && <Tap at={[132, 585, 48, 48]} of={P} label="Previous page" onTap={() => setPage(page - 1)} />}
            {page < 3 && <Tap at={[212, 585, 48, 48]} of={P} label="Next page" onTap={() => setPage(page + 1)} />}
          </Layer></div>

          <div data-active={popup("help")["data-active"]}><Layer on={popup("help").on} style={{ background: "rgb(0 0 0 / 0.3)" }}>
            {([1, 2, 3] as const).map((number, index) => <div key={number} className={`pointer-events-none absolute inset-0 ${DISSOLVE}`} style={shown(open === "help" && index === card)}><Art frame={`invitation/help-${number}`} /></div>)}
            {back}
            <span data-first className="contents"><Tap at={[320, 123, 40, 40]} of={P} label="Close" onTap={close} /></span>
            {card > 0 && <Tap at={[card === 1 ? 105 : 88, 485, 111, 40]} of={P} label="Sebelumnya (back)" onTap={() => setCard(card - 1)} round="99px" />}
            {card < 2 ? <Tap at={[228, 485, 108, 40]} of={P} label="Selanjutnya (next)" onTap={() => setCard(card + 1)} round="99px" /> : <Tap at={[211, 485, 125, 40]} of={P} label="Saya mengerti (got it)" onTap={close} round="99px" />}
          </Layer></div>

          <div data-active={popup("rsvp")["data-active"]}><Layer on={popup("rsvp").on} style={{ background: "rgb(0 0 0 / 0.55)" }}>
            {back}
            <div className={SHEET} style={sheet("rsvp")}><Art frame="invitation/pop-rsvp" /><Tap at={[24, 440, 345, 40]} of={[393, 504]} label="Konfirmasi (confirm)" onTap={close} round="99px" /></div>
          </Layer></div>

          <div data-active={popup("gift")["data-active"]}><Layer on={popup("gift").on} style={{ background: "rgb(0 0 0 / 0.55)" }}>
            {back}
            {/* The sheet is cut above and below its bank row, so the row can open in place. */}
            <div className={SHEET} style={sheet("gift")} inert={wallet}>
              <div className="relative aspect-[393/134] overflow-hidden"><Art frame="invitation/pop-gift" /></div>
              <div className="relative">
                <div className={`grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none ${bank ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}><div className={`overflow-hidden ${bank ? "" : "invisible"}`}><div className="px-[6.1%]"><Art frame="invitation/gift-bank" /></div></div></div>
                <div className={`relative aspect-[393/48] overflow-hidden ${bank ? "hidden" : ""}`}><div className="absolute inset-x-0" style={{ top: `${(-134 / 48) * 100}%` }}><Art frame="invitation/pop-gift" /></div></div>
                <button type="button" aria-label="Bank transfer" aria-expanded={bank} onClick={() => setBank(!bank)} className={`absolute inset-x-[6.1%] top-0 h-[42px] rounded-[14px] ${RING}`} />
              </div>
              <div className="relative aspect-[393/228] overflow-hidden">
                <div className="absolute inset-x-0" style={{ top: `${(-182 / 228) * 100}%` }}><Art frame="invitation/pop-gift" /></div>
                <Tap at={[24, 18, 345, 48]} of={[393, 228]} label="E-wallet" onTap={() => { moveFocus.current = true; setWallet(true); }} round="24px" />
                <Tap at={[24, 164, 345, 40]} of={[393, 228]} label="Tutup (close)" onTap={close} round="99px" />
              </div>
            </div>
          </Layer></div>
          <div data-active={wallet}><Layer on={wallet && open === "gift"} style={{ background: "rgb(0 0 0 / 0.55)" }}>
            {back}
            <div className="pointer-events-none absolute" style={place([24.5, 131, 344, 472], P)}><Art frame="invitation/gift-wallet" /></div>
            {cross([328.5, 68, 40, 40])}
          </Layer></div>
        </div>
      </div>

      <p aria-live="polite" className="min-h-[7rem] text-[16px] leading-[1.5] text-white"><span className="block text-[19px] font-semibold">{note.title}</span>{note.text}</p>
    </div>
  );
}
