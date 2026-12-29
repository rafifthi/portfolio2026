"use client";

import { useState } from "react";

const LOOKS = [
  { id: "garden", name: "Garden", bg: "#f4efe4", ink: "#2f3a2c", accent: "#6b8f5e", soft: "#e3e8d6" },
  { id: "dusk", name: "Dusk", bg: "#221c2b", ink: "#f4e9dc", accent: "#e2a36b", soft: "#352b42" },
  { id: "blush", name: "Blush", bg: "#fbeeea", ink: "#4a2a2f", accent: "#c4627a", soft: "#f4d8d6" },
] as const;

const DIETS = ["No preference", "Vegetarian", "No seafood"];
type Step = "cover" | "details" | "rsvp" | "sent";

/** A digital invitation as a guest gets it: open it, read it, reply. */
export default function InvitationRsvp() {
  const [look, setLook] = useState(0);
  const [step, setStep] = useState<Step>("cover");
  const [attending, setAttending] = useState<boolean | null>(null);
  const [guests, setGuests] = useState(1);
  const [diet, setDiet] = useState(DIETS[0]);
  const theme = LOOKS[look];

  const button = "min-h-11 w-full rounded-full px-5 text-[14px] font-semibold transition-transform active:scale-[0.98]";

  return (
    <div className="flex h-full flex-col transition-colors duration-500" style={{ background: theme.bg, color: theme.ink, fontFamily: "var(--font-text)" }}>
      <div className="flex items-center justify-center gap-1.5 pt-4" role="radiogroup" aria-label="Template">
        {LOOKS.map((option, index) => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={index === look}
            onClick={() => setLook(index)}
            className="rounded-full px-3 py-1 text-[11px] font-semibold"
            style={index === look ? { background: theme.accent, color: theme.bg } : { background: theme.soft, color: theme.ink }}
          >
            {option.name}
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col justify-center overflow-y-auto px-7 py-6 text-center" aria-live="polite">
        {step === "cover" && (
          <>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em]" style={{ color: theme.accent }}>The wedding of</p>
            <p className="mt-5 text-[2.75rem] italic leading-[1.05]" style={{ fontFamily: "var(--font-newsreader)" }}>
              Laras
              <span className="block text-[1.5rem] not-italic" style={{ color: theme.accent }}>&amp;</span>
              Dimas
            </p>
            <p className="mt-6 text-[13px]">Saturday, 14 June · Bandung</p>
            <button type="button" onClick={() => setStep("details")} className={`${button} mt-9`} style={{ background: theme.accent, color: theme.bg }}>
              Open invitation
            </button>
          </>
        )}

        {step === "details" && (
          <>
            <p className="text-[1.5rem] italic leading-tight" style={{ fontFamily: "var(--font-newsreader)" }}>You are invited</p>
            <div className="mt-5 space-y-2.5 text-left">
              {[
                ["Ceremony", "09:00, Taman Lembang"],
                ["Reception", "11:30, the garden hall"],
                ["Dress", "Earth tones, comfortable shoes"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl px-4 py-3" style={{ background: theme.soft }}>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: theme.accent }}>{label}</p>
                  <p className="mt-0.5 text-[14px]">{value}</p>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setStep("rsvp")} className={`${button} mt-6`} style={{ background: theme.accent, color: theme.bg }}>
              Reply
            </button>
          </>
        )}

        {step === "rsvp" && (
          <div className="text-left">
            <p className="text-center text-[1.5rem] italic leading-tight" style={{ fontFamily: "var(--font-newsreader)" }}>Will you join us?</p>
            <div className="mt-5 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Attendance">
              {([["Yes, I'll come", true], ["Can't make it", false]] as const).map(([label, value]) => (
                <button
                  key={label}
                  type="button"
                  role="radio"
                  aria-checked={attending === value}
                  onClick={() => setAttending(value)}
                  className="min-h-11 rounded-2xl px-2 text-[13px] font-semibold"
                  style={attending === value ? { background: theme.accent, color: theme.bg } : { background: theme.soft }}
                >
                  {label}
                </button>
              ))}
            </div>

            {attending && (
              <>
                <div className="mt-4 flex items-center justify-between rounded-2xl px-4 py-2.5" style={{ background: theme.soft }}>
                  <span className="text-[13px] font-medium">Guests</span>
                  <span className="flex items-center gap-3">
                    <button type="button" aria-label="Fewer guests" onClick={() => setGuests((value) => Math.max(1, value - 1))} className="size-8 rounded-full text-[16px] font-semibold" style={{ background: theme.bg }}>−</button>
                    <span className="w-4 text-center font-semibold tabular-nums">{guests}</span>
                    <button type="button" aria-label="More guests" onClick={() => setGuests((value) => Math.min(4, value + 1))} className="size-8 rounded-full text-[16px] font-semibold" style={{ background: theme.bg }}>+</button>
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Food preference">
                  {DIETS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      role="radio"
                      aria-checked={diet === option}
                      onClick={() => setDiet(option)}
                      className="min-h-9 rounded-full px-3 text-[12px] font-medium"
                      style={diet === option ? { background: theme.ink, color: theme.bg } : { background: theme.soft }}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </>
            )}

            <button
              type="button"
              disabled={attending === null}
              onClick={() => setStep("sent")}
              className={`${button} mt-6 disabled:opacity-40`}
              style={{ background: theme.accent, color: theme.bg }}
            >
              Send reply
            </button>
          </div>
        )}

        {step === "sent" && (
          <>
            <p aria-hidden className="mx-auto flex size-14 items-center justify-center rounded-full text-[24px]" style={{ background: theme.accent, color: theme.bg }}>✓</p>
            <p className="mt-5 text-[1.5rem] italic leading-tight" style={{ fontFamily: "var(--font-newsreader)" }}>
              {attending ? "See you there" : "We'll miss you"}
            </p>
            <p className="mt-2 text-[13px]">
              {attending ? `Reply saved: ${guests} ${guests === 1 ? "guest" : "guests"}, ${diet.toLowerCase()}.` : "Reply saved. Thank you for letting us know."}
            </p>
            <button type="button" onClick={() => setStep("rsvp")} className="mt-6 text-[13px] font-semibold underline underline-offset-4">
              Change reply
            </button>
          </>
        )}
      </div>
    </div>
  );
}
