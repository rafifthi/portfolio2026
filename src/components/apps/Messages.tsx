"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { buildAnswers, type Answer } from "@/lib/answers";
import type { AboutData, CmsEntry, NoteData } from "@/lib/cms";
import { siteConfig } from "@/lib/site";
import { useNotes } from "@/lib/use-notes";
import Portrait from "./Portrait";

interface Line {
  id: number;
  mine: boolean;
  text: string;
  opens?: Answer["opens"];
  /** Hands the visitor's own words to Mail. */
  forward?: string;
}

interface MessagesProps {
  about: AboutData;
  noteEntries: CmsEntry<NoteData>[];
  /** A question asked from Spotlight. */
  initialQuestion?: string;
  onOpen: (appId: string) => void;
  /** Starts an email with this text. */
  onWrite: (text: string) => void;
}

/** A chat that answers a few questions from what the site already says. Anything else becomes an email. */
export default function Messages({ about, noteEntries, initialQuestion, onOpen, onWrite }: MessagesProps) {
  const notes = useNotes(noteEntries);
  const answers = buildAnswers(about, notes);
  const [lines, setLines] = useState<Line[]>(() => {
    const asked = answers.find((answer) => answer.id === initialQuestion);
    const hello = { id: 0, mine: false, text: `Hi, I'm ${siteConfig.shortName}. Pick a question, or write your own.` };
    return asked ? [hello, { id: 1, mine: true, text: asked.question }, { id: 2, mine: false, text: asked.reply, opens: asked.opens }] : [hello];
  });
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [lines]);

  const add = (...next: Omit<Line, "id">[]) => setLines((current) => [...current, ...next.map((line, index) => ({ ...line, id: current.length + index }))]);
  const ask = (answer: Answer) => add({ mine: true, text: answer.question }, { mine: false, text: answer.reply, opens: answer.opens });
  const send = (event: FormEvent) => {
    event.preventDefault();
    const message = text.trim();
    if (!message) return;
    setText("");
    const known = answers.find((answer) => answer.question.toLowerCase() === message.toLowerCase());
    if (known) ask(known);
    else add({ mine: true, text: message }, { mine: false, text: "These replies are automatic, so I haven't seen that yet. Send it by email and I'll answer myself.", forward: message });
  };

  return (
    <div className="flex h-full min-h-0 flex-col" style={{ background: "var(--bg-app)", color: "var(--text-primary)" }}>
      <div className="flex flex-shrink-0 flex-col items-center gap-1 pb-3 pt-2">
        <Portrait photo={about.photo} name={siteConfig.name} size={40} />
        <p className="text-[12px] font-semibold">{siteConfig.name}</p>
        <p className="text-[11px]" style={{ color: "var(--text-tertiary)" }}>Automatic replies</p>
      </div>
      <div role="log" aria-label="Conversation" className="min-h-0 flex-1 overflow-y-auto px-4 sm:px-6">
        <ol className="flex flex-col gap-1.5 pb-3">
          {lines.map((line) => (
            <li key={line.id} className={`flex max-w-[82%] flex-col gap-1.5 ${line.mine ? "items-end self-end" : "items-start self-start"}`}>
              <p className="bubble" data-mine={line.mine || undefined}>{line.text}</p>
              {(line.opens || line.forward) && (
                <button type="button" className="text-[12px] font-semibold underline-offset-2 hover:underline max-sm:min-h-10" style={{ color: "var(--signal)" }} onClick={() => (line.forward ? onWrite(line.forward) : line.opens && onOpen(line.opens.appId))}>
                  {line.forward ? "Send it as an email" : line.opens?.label}
                </button>
              )}
            </li>
          ))}
        </ol>
        <div ref={endRef} />
      </div>
      <div role="group" aria-label="Questions" className="no-scrollbar flex flex-shrink-0 gap-1.5 overflow-x-auto px-4 py-2 sm:flex-wrap sm:px-6">
        {answers.map((answer) => (
          <button key={answer.id} type="button" onClick={() => ask(answer)} className="h-8 flex-shrink-0 rounded-full border px-3 text-[12px] font-medium hover:bg-[var(--bg-hover)] max-sm:h-10" style={{ borderColor: "var(--border-subtle)" }}>{answer.question}</button>
        ))}
      </div>
      <form onSubmit={send} className="flex flex-shrink-0 items-center gap-2 px-4 pb-4 pt-1 sm:px-6">
        <input value={text} onChange={(event) => setText(event.target.value)} maxLength={1000} aria-label="Your message" placeholder="Message" className="message-field" />
        <button type="submit" aria-label="Send" disabled={!text.trim()} className="flex size-9 flex-shrink-0 items-center justify-center rounded-full text-white disabled:opacity-40 max-sm:size-11" style={{ background: "var(--strong-blue)" }}>
          <Icon name="ArrowUp" size={17} />
        </button>
      </form>
    </div>
  );
}
