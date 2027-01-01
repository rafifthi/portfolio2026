"use client";

import { type FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icon";
import AppIcon from "@/components/desk/AppIcon";
import { caseHref, caseIcon, type CaseStudy } from "@/lib/cases";
import { siteLinks } from "@/lib/site";

/**
 * The locked case studies: asks for the password and, once the server accepts
 * it, reloads the page's data so whatever was locked takes this card's place.
 * With a target it goes on to that case.
 */
export default function CaseLock({ target, onCancel }: { target?: CaseStudy; onCancel: () => void }) {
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
          if (target) router.push(caseHref(target));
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
    <form onSubmit={submit} className="flex h-full flex-col overflow-y-auto px-5 pb-5 pt-6 text-[13px]">
      <span aria-hidden className="relative mx-auto size-16 flex-shrink-0">
        {target ? <AppIcon id={caseIcon(target)} /> : <img src="/objects/folder.svg" alt="" draggable={false} className="h-full w-full object-contain" />}
        <span className="app-lock"><Icon name="Lock" size={10} /></span>
      </span>
      <h2 className="mt-3.5 text-center text-[15px] font-semibold leading-tight">{target ? `“${target.title}” is locked` : "The case studies are locked"}</h2>
      <p className="mt-1.5 text-center leading-[1.45]" style={{ color: "var(--text-secondary)" }}>
        Some of this work belongs to clients. If you&apos;re hiring or want to work together, say hello at{" "}
        <a href={siteLinks.email} className="font-medium underline underline-offset-2" style={{ color: "var(--text-primary)" }}>
          {siteLinks.email.replace("mailto:", "")}
        </a>{" "}
        and I&apos;ll share the password.
      </p>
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
        className="lock-field mt-4 max-sm:text-[16px]"
      />
      <p id="case-lock-error" role="alert" className="min-h-[26px] pt-1.5 text-center text-[12px]" style={{ color: "var(--accent-red)" }}>
        {error}
      </p>
      <div className="mt-auto flex gap-2">
        <button type="button" onClick={onCancel} className="lock-cancel h-9 flex-1 rounded-full font-semibold">
          Cancel
        </button>
        <button type="submit" disabled={busy} className="h-9 flex-1 rounded-full font-semibold disabled:opacity-70" style={{ background: "var(--accent-fill)", color: "var(--accent-on)" }}>
          {busy ? "Opening…" : "Unlock"}
        </button>
      </div>
    </form>
  );
}
