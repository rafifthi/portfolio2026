"use client";

import { type FormEvent, useState } from "react";
import { siteConfig, siteLinks } from "@/lib/site";
import Portrait from "./Portrait";

const ADDRESS = siteLinks.email.replace("mailto:", "");
const OPENING = `Hi ${siteConfig.shortName},\n\nI just came across your portfolio and wanted to say hi.`;

/** Kept while the page is open, so closing the window doesn't lose what was typed. */
let draft = { from: "", message: OPENING };

/** Starts the next email with this text. */
export function startEmail(message: string) {
  draft = { ...draft, message };
}

type Status = "writing" | "sending" | "sent" | "handed-over";

/** The message window: an email to Rafif, already started. */
export default function SayHi({ photo, onClose }: { photo: string; onClose: () => void }) {
  const [from, setFrom] = useState(draft.from);
  const [message, setMessage] = useState(draft.message);
  const [status, setStatus] = useState<Status>("writing");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const website = new FormData(event.currentTarget).get("website");
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, message, website }),
      });
      if (response.ok) {
        draft = { from: "", message: OPENING };
        setStatus("sent");
        return;
      }
      if (response.status === 501) {
        window.location.href = `mailto:${ADDRESS}?subject=${encodeURIComponent("Hello from your portfolio")}&body=${encodeURIComponent(message)}`;
        setStatus("handed-over");
        return;
      }
      setError(
        response.status === 400
          ? "Check your email address and message, then try again."
          : response.status === 429
            ? `That's a lot of messages. Write to ${ADDRESS} instead.`
            : `It didn't send. Try again, or write to ${ADDRESS}.`
      );
    } catch {
      setError("Couldn't reach the server. Try again.");
    }
    setStatus("writing");
  }

  if (status === "sent") {
    return (
      <div role="status" className="flex h-full flex-col items-center justify-center px-8 text-center">
        <Portrait photo={photo} name={siteConfig.name} size={64} />
        <h2 className="display-serif mt-4 text-[32px]">Message sent</h2>
        <p className="mt-1 text-[13px]" style={{ color: "var(--text-secondary)" }}>Thanks for saying hi. I&apos;ll reply to {from}.</p>
        <button type="button" onClick={onClose} autoFocus className="mt-5 h-9 rounded-full px-5 text-[13px] font-semibold" style={{ background: "var(--accent-fill)", color: "var(--accent-on)" }}>
          Done
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={send} className="flex h-full min-h-0 flex-col text-[14px]">
      <div className="mail-row">
        <span className="mail-label">To</span>
        <span className="flex items-center gap-2 rounded-full py-[3px] pl-[3px] pr-3" style={{ background: "var(--bg-hover)" }}>
          <Portrait photo={photo} name={siteConfig.name} size={22} />
          {siteConfig.name}
        </span>
      </div>
      <label className="mail-row">
        <span className="mail-label">From</span>
        <input
          type="email"
          name="email"
          required
          maxLength={254}
          autoFocus
          autoComplete="email"
          value={from}
          onChange={(event) => {
            setFrom(event.target.value);
            draft = { ...draft, from: event.target.value };
          }}
          placeholder="your email address"
          className="mail-field h-full min-w-0 flex-1"
        />
      </label>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <textarea
        required
        maxLength={5000}
        aria-label="Message"
        value={message}
        onChange={(event) => {
          setMessage(event.target.value);
          draft = { ...draft, message: event.target.value };
        }}
        className="mail-field min-h-0 flex-1 resize-none px-[22px] py-5 leading-[1.6]"
      />
      <p role="alert" className="px-[22px] text-[12px] empty:hidden" style={{ color: "var(--accent-red)", paddingBottom: error ? 10 : 0 }}>{error}</p>
      {status === "handed-over" && (
        <p role="status" className="px-[22px] pb-2.5 text-[12px]" style={{ color: "var(--text-secondary)" }}>
          Your mail app should have this ready to send. Nothing opened?{" "}
          <button
            type="button"
            className="font-semibold underline underline-offset-2"
            onClick={() => void navigator.clipboard.writeText(ADDRESS).then(() => setCopied(true), () => {})}
          >
            {copied ? "Copied" : `Copy ${ADDRESS}`}
          </button>
        </p>
      )}
      <div className="flex flex-shrink-0 items-center justify-between border-t px-4 py-3" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-sidebar)" }}>
        <button type="button" onClick={onClose} className="ink-control h-9 px-3.5 text-[13px]" style={{ color: "var(--text-secondary)" }}>Cancel</button>
        <button type="submit" disabled={status === "sending"} className="h-9 rounded-full px-5 text-[13px] font-semibold disabled:opacity-70" style={{ background: "var(--accent-fill)", color: "var(--accent-on)" }}>
          {status === "sending" ? "Sending…" : "Send Email"}
        </button>
      </div>
    </form>
  );
}
