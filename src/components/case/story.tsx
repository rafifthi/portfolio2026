import type { ReactNode } from "react";
import { Check, X } from "lucide-react";

/*
 * The layout shared by cases with a page of their own. Server only, like the
 * articles that use it: their text is behind the case study password.
 */

export const quiet = { color: "var(--text-secondary)" };
export const faint = { color: "var(--text-tertiary)" };

/** Running text keeps to one narrow column; pictures take the full width. */
export function Text({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-[42rem] text-[17px] leading-[1.6] ${className}`}>{children}</div>;
}

/** `alone` centres a title that has a full-width picture, not text, right under it. */
export function Section({ id, title, alone, children }: { id: string; title: string; alone?: boolean; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 pt-24 sm:pt-32">
      <Text><h2 id={`${id}-title`} className={`max-w-[34rem] text-[1.75rem] font-semibold leading-[1.2] tracking-[-0.015em] ${alone ? "mx-auto text-center" : ""}`} style={{ textWrap: "balance" }}>{title}</h2></Text>
      {children}
    </section>
  );
}

export function Part({ title, children }: { title: string; children: ReactNode }) {
  return <Text className="pt-10"><h3 className="text-[19px] font-semibold">{title}</h3><div className="mt-1.5" style={quiet}>{children}</div></Text>;
}

/** The desktop's sky, behind every product picture. */
export function Sky({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative isolate mt-10 overflow-hidden rounded-[28px] ${className}`} style={{ background: "linear-gradient(180deg, var(--sky-top), var(--sky-deep) 50%, var(--sky-horizon))" }}>
      {children}
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mt-10 rounded-[28px] p-5 sm:p-8 ${className}`} style={{ background: "var(--bg-card)" }}>{children}</div>;
}

export function Decision({ question, picture, chose, why, turned, turnedWhy, turnedPicture, cost }: { question: string; picture: ReactNode; chose: string; why: string; turned: string; turnedWhy: string; turnedPicture: ReactNode; cost: string }) {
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

export const pill = "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium";
