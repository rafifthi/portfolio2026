"use client";

import { type FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icon";
import { siteLinks } from "@/lib/site";

/**
 * The locked case studies: asks for the password and, once the server accepts
 * it, reloads the page's data so whatever was locked takes this card's place.
 * With a target it goes on to that case.
 */
export default function CaseLock({ target, onCancel }: { target?: { title: string; href: string }; onCancel: () => void }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const busy = checking || refreshing;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || !password.trim()) return;
    setChecking(true);
    setError("");
    try {
      const response = await fetch("/api/case-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (response.ok) {
        startRefresh(() => {
          router.refresh();
          if (target) router.push(target.href);
        });
      }
      else setError(response.status === 401 ? "That password isn't right. Try again." : "Something went wrong. Try again.");
    } catch {
      setError("Couldn't reach the server. Try again.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex h-full flex-col overflow-y-auto p-[22px]" style={{ background: "var(--bg-app)", color: "var(--text-primary)" }}>
      <span aria-hidden className="mx-auto flex size-11 flex-shrink-0 items-center justify-center rounded-xl" style={{ background: "var(--paper)", color: "var(--ink-panel)" }}>
        <Icon name="Lock" size={17} />
      </span>
      <h2 className="mt-3 text-center text-[15px] font-semibold leading-tight">Locked · Case Studies</h2>
      <p className="mt-1 text-center text-[12px]" style={{ color: "var(--text-tertiary)" }}>
        Enter the password to view {target ? target.title : "these projects"}.
      </p>
      <p className="mt-3 text-[12px] leading-[1.5]" style={{ color: "var(--text-secondary)" }}>
        Some of this work belongs to clients. If you&apos;re hiring or want to work together, say hello and I&apos;ll share the password.
      </p>
      <a href={siteLinks.email} className="mt-2 self-start text-[12px] underline underline-offset-4">
        {siteLinks.email.replace("mailto:", "")}
      </a>
      <input
        type="password"
        value={password}
        onChange={(event) => {
          setPassword(event.target.value);
          setError("");
        }}
        placeholder="Password"
        aria-label="Case studies password"
        aria-invalid={Boolean(error)}
        aria-describedby="case-lock-error"
        autoComplete="current-password"
        autoFocus
        className="mt-4 h-[38px] w-full flex-shrink-0 rounded-[10px] border px-3 text-[13px] max-sm:text-[16px]"
        style={{ background: "var(--bg-input)", borderColor: "var(--paper-faint)" }}
      />
      <p id="case-lock-error" role="alert" className="min-h-[26px] pt-1.5 text-[12px]" style={{ color: "var(--accent-red)" }}>
        {error}
      </p>
      <div className="mt-auto flex gap-2">
        <button type="button" onClick={onCancel} className="h-9 flex-1 rounded-full border text-[13px] font-semibold" style={{ borderColor: "var(--border-subtle)" }}>
          Cancel
        </button>
        <button type="submit" disabled={busy} className="h-9 flex-1 rounded-full text-[13px] font-semibold disabled:opacity-70" style={{ background: "var(--accent-fill)", color: "var(--accent-on)" }}>
          {busy ? "Opening…" : "Unlock"}
        </button>
      </div>
    </form>
  );
}
