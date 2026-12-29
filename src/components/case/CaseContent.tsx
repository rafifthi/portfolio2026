"use client";

import { CSSProperties, FormEvent, useEffect, useId, useSyncExternalStore, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/Icon";
import { renderInline } from "@/lib/inline-markdown";
import { NotionBlock } from "@/lib/types";
import DemoBlock from "./demos/DemoBlock";

export type ProjectLink = { href: string; isFigma: boolean };

export function getProjectLink(value?: string): ProjectLink | null {
  const raw = value?.trim();
  if (!raw) return null;

  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;

    const hostname = url.hostname.replace(/^www\./, "");
    const isFigma = hostname === "figma.com" || hostname.endsWith(".figma.com");

    return { href: url.toString(), isFigma };
  } catch {
    return null;
  }
}

const PASSCODE_STORAGE_PREFIX = "portfolio-project-passcode:";

/** Static label shown for the project link (the raw URL stays in `href`). */
const PROJECT_LINK_LABEL = "Project Link";

/** Shared trigger/link styling so the gated button looks identical to the live link. */
const PROJECT_LINK_CLASS =
  "flex w-full min-w-0 items-center gap-2 rounded-none border px-4 py-2.5 transition-colors duration-150 hover:bg-[var(--bg-hover)]";

const PROJECT_LINK_STYLE: CSSProperties = {
  borderColor: "var(--border-hover)",
};

function subscribePasscodeUnlock(onChange: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function readStoredUnlock(storageKey: string) {
  try {
    return window.sessionStorage.getItem(storageKey) === "1";
  } catch {
    return false;
  }
}

function writeStoredUnlock(storageKey: string) {
  try {
    window.sessionStorage.setItem(storageKey, "1");
  } catch {
    // Persistence is a nicety; the link stays unlocked for this mount either way.
  }
}

function PasscodeModal({
  passcode,
  onClose,
  onUnlock,
}: {
  passcode: string;
  onClose: () => void;
  onUnlock: () => void;
}) {
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");

  // HomeClient closes the topmost window on Escape via a window-level listener.
  // Intercept in the capture phase and mark the event as consumed so the global
  // handler never sees it. Both listeners live on `window`, so stopPropagation
  // alone is not a strong enough contract — stopImmediatePropagation plus
  // preventDefault makes the "this modal owns Escape" handshake explicit.
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, [onClose]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (passcode && typed === passcode) {
      onUnlock();
      return;
    }
    setError("Incorrect passcode. Try again.");
  }

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.45)" }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-link-passcode-title"
      onPointerDown={(event) => event.stopPropagation()}
      onClick={(event) => {
        event.stopPropagation();
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={submit}
        className="window-glass w-full max-w-sm rounded-none p-5"
      >
        {/* The standard title bar: controls left, title centred. */}
        <div className="panel-strip -mx-5 -mt-5 mb-5 grid h-7 grid-cols-[1fr_minmax(0,max-content)_1fr] items-center">
          <div className="strip-controls flex items-center justify-self-start">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close passcode dialog"
              className="strip-btn strip-close ink-control flex h-7 w-8 items-center justify-center"
            >
              <Icon name="X" size={15} />
            </button>
          </div>
          <h2 id="project-link-passcode-title" className="strip-title min-w-0 truncate px-2 text-center">
            {PROJECT_LINK_LABEL}
          </h2>
          <span aria-hidden />
        </div>
        <div className="flex items-start gap-3">
          <Icon name="Lock" size={18} className="mt-0.5 flex-shrink-0" style={{ color: "var(--text-primary)" }} />
          <p className="text-[15px] leading-6" style={{ color: "var(--text-secondary)" }}>
            This project link is passcode protected.
          </p>
        </div>

        <input
          type="password"
          value={typed}
          autoFocus
          onChange={(event) => {
            setTyped(event.target.value);
            if (error) setError("");
          }}
          placeholder="Enter passcode"
          autoComplete="off"
          spellCheck={false}
          aria-label="Project link passcode"
          className="mt-4 w-full rounded-md border px-3 py-2 text-sm outline-none focus-visible:outline-2"
          style={{
            background: "var(--bg-input)",
            // A field's edge is what marks it: paper-faint keeps it above 3:1 (WCAG 1.4.11).
            borderColor: "var(--paper-faint)",
            color: "var(--text-primary)",
            outlineColor: "var(--text-primary)",
          }}
        />

        {error ? (
          <p role="alert" className="mt-2 text-xs" style={{ color: "var(--accent-red)" }}>
            {error}
          </p>
        ) : null}

        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:brightness-110"
            style={{ borderColor: "var(--paper-faint)", color: "var(--text-secondary)" }}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-md border px-4 py-2 text-sm font-semibold transition-colors hover:brightness-110"
            style={{
              background: "var(--text-primary)",
              borderColor: "var(--text-primary)",
              color: "var(--text-inverse)",
            }}
          >
            Unlock
          </button>
        </div>
      </form>
    </div>
  );
}

export function ProjectLinkButton({
  link,
  entryId,
  passcode,
  gated,
}: {
  link: ProjectLink;
  entryId: string;
  passcode?: string;
  gated: boolean;
}) {
  // The case page fills in the default on the server when the CMS has none.
  const requiredPasscode = passcode ?? "";
  const storageKey = `${PASSCODE_STORAGE_PREFIX}${entryId}`;
  const [unlockedByUser, setUnlockedByUser] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const unlockedInSession = useSyncExternalStore(
    subscribePasscodeUnlock,
    () => readStoredUnlock(storageKey),
    () => false
  );
  const unlocked = !gated || unlockedByUser || unlockedInSession;

  function handleUnlock() {
    setUnlockedByUser(true);
    writeStoredUnlock(storageKey);
    setModalOpen(false);
    // Same user gesture as the submit, so popup blockers allow it.
    window.open(link.href, "_blank", "noopener");
  }

  if (gated && !unlocked) {
    return (
      <>
        <button
          type="button"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            setModalOpen(true);
          }}
          title="Passcode protected"
          aria-haspopup="dialog"
          aria-expanded={modalOpen}
          aria-label={`${PROJECT_LINK_LABEL} (passcode protected)`}
          className={PROJECT_LINK_CLASS}
          style={PROJECT_LINK_STYLE}
        >
          <Icon name={link.isFigma ? "PenTool" : "ExternalLink"} size={15} className="flex-shrink-0" style={{ color: "var(--text-primary)" }} />
          <span className="min-w-0 truncate text-sm font-medium" style={{ color: "var(--text-primary)" }}>
            {PROJECT_LINK_LABEL}
          </span>
          <Icon name="ArrowUpRight" size={15} className="flex-shrink-0" style={{ color: "var(--text-primary)" }} />
        </button>
        {modalOpen && typeof document !== "undefined"
          ? createPortal(
              <PasscodeModal
                passcode={requiredPasscode}
                onClose={() => setModalOpen(false)}
                onUnlock={handleUnlock}
              />,
              document.body
            )
          : null}
      </>
    );
  }

  return (
    <a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      onPointerDown={(event) => event.stopPropagation()}
      onClick={(event) => event.stopPropagation()}
      title={link.href}
      aria-label={`${PROJECT_LINK_LABEL}: ${link.href}`}
      className={PROJECT_LINK_CLASS}
      style={PROJECT_LINK_STYLE}
    >
      <Icon name={link.isFigma ? "PenTool" : "ExternalLink"} size={15} className="flex-shrink-0" style={{ color: "var(--text-primary)" }} />
      <span className="min-w-0 truncate text-sm font-medium" style={{ color: "var(--text-primary)" }}>
        {PROJECT_LINK_LABEL}
      </span>
      <Icon name="ArrowUpRight" size={15} className="flex-shrink-0" style={{ color: "var(--text-primary)" }} />
    </a>
  );
}

export function Block({ block, id, onDemoUse }: { block: NotionBlock; id?: string; onDemoUse?: (demo: string) => void }) {
  if (block.type === "heading") {
    const Tag = block.level === 1 ? "h1" : block.level === 2 ? "h2" : "h3";
    return (
      <Tag
        id={id}
        className={block.level === 1 ? "mt-14 scroll-mt-24 font-display text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-[1.05]" : block.level === 2 ? "mt-14 scroll-mt-24 font-display text-[1.875rem] font-semibold leading-[1.1]" : "mt-9 text-[12px] font-semibold uppercase tracking-[0.1em]"}
        style={{ color: block.level === 3 ? "var(--text-secondary)" : "var(--text-primary)" }}
      >
        {renderInline(block.text)}
      </Tag>
    );
  }

  if (block.type === "paragraph") {
    return <p className="mt-4 text-[17px] leading-[1.6] whitespace-pre-line" style={{ color: "var(--text-primary)" }}>{renderInline(block.text)}</p>;
  }

  if (block.type === "blockquote") {
    return (
      <blockquote className="my-10 border-l-2 pl-5 font-display text-[1.5rem] italic leading-[1.35]" style={{ color: "var(--text-primary)", borderColor: "var(--signal)", textWrap: "balance" }}>
        {renderInline(block.text)}
      </blockquote>
    );
  }

  if (block.type === "bulleted_list" || block.type === "numbered_list") {
    const List = block.type === "bulleted_list" ? "ul" : "ol";
    return (
      <List className={`mt-4 space-y-1.5 pl-5 text-[17px] leading-[1.6] ${block.type === "bulleted_list" ? "list-disc" : "list-decimal"}`} style={{ color: "var(--text-primary)" }}>
        {block.items.map((item, index) => <li key={index}>{renderInline(item)}</li>)}
      </List>
    );
  }

  if (block.type === "todo_list") {
    return (
      <div className="mt-3 space-y-2">
        {block.items.map((item, index) => (
          <div key={index} className="flex items-start gap-2 text-[15px] leading-[1.65]">
            <Icon
              name={item.checked ? "SquareCheck" : "Square"}
              size={16}
              className="mt-1 flex-shrink-0"
              style={{ color: item.checked ? "var(--text-primary)" : "var(--text-tertiary)" }}
            />
            <span style={{ color: item.checked ? "var(--text-tertiary)" : "var(--text-secondary)" }}>
              {renderInline(item.text)}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (block.type === "table") {
    return (
      <div className="mt-6 overflow-x-auto border-y" style={{ borderColor: "var(--border-subtle)" }}>
        <table className="w-full border-collapse text-[14px]">
          <thead>
            <tr>
              {block.header.map((cell, index) => (
                <th key={index} className="border-b px-3 py-2.5 text-left font-medium" style={{ borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>
                  {renderInline(cell)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className={`px-3 py-2 align-top ${rowIndex < block.rows.length - 1 ? "border-b" : ""}`} style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}>
                    {renderInline(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (block.type === "code") {
    return (
      <pre className="mt-6 overflow-auto rounded-xl p-4 font-mono text-[12px] leading-6" style={{ background: "var(--bg-input)", color: "var(--text-primary)" }}>
        <code>{block.code}</code>
      </pre>
    );
  }

  if (block.type === "callout") {
    return (
      <div className="mt-8 flex gap-4 rounded-2xl p-5" style={{ background: "var(--bg-card)" }}>
        <Icon name={block.icon} size={18} className="mt-1 flex-shrink-0" style={{ color: "var(--text-primary)" }} />
        <div className="text-[15px] leading-[1.65]" style={{ color: "var(--text-primary)" }}>{renderInline(block.text)}</div>
      </div>
    );
  }

  if (block.type === "divider") {
    return <hr className="my-12 border-0 border-t" style={{ borderColor: "var(--border-subtle)" }} />;
  }

  if (block.type === "image") {
    return (
      <figure className="my-10">
        <img src={block.src} alt={block.caption || ""} loading="lazy" className="w-full rounded-2xl object-cover" />
        {block.caption && <figcaption className="mt-2.5 text-[13px]" style={{ color: "var(--text-tertiary)" }}>{block.caption}</figcaption>}
      </figure>
    );
  }

  if (block.type === "stats") {
    return (
      <dl className="my-10 grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
        {block.items.map((item, index) => (
          <div key={index} className="flex flex-col-reverse justify-end rounded-2xl p-5" style={{ background: "var(--bg-card)" }}>
            <dt className="mt-2 text-[13px] leading-snug" style={{ color: "var(--text-secondary)" }}>{item.label}</dt>
            <dd className="font-display text-[2.25rem] font-semibold leading-none tabular-nums" style={{ color: "var(--text-primary)" }}>{item.value}</dd>
          </div>
        ))}
      </dl>
    );
  }

  if (block.type === "problem_solution") {
    return (
      <div className="my-10 grid gap-3 sm:grid-cols-2">
        {([["Problem", block.problem, "var(--accent-red)"], ["Solution", block.solution, "var(--accent-green)"]] as const).map(([label, text, color]) => (
          <section key={label} className="rounded-2xl p-5" style={{ background: "var(--bg-card)" }}>
            <h3 className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.1em]" style={{ color: "var(--text-secondary)" }}>
              <span aria-hidden className="size-2 rounded-full" style={{ background: color }} />
              {label}
            </h3>
            <p className="mt-3 text-[16px] leading-[1.55] whitespace-pre-line" style={{ color: "var(--text-primary)" }}>{renderInline(text)}</p>
          </section>
        ))}
      </div>
    );
  }

  if (block.type === "compare") return <CompareBlock tabs={block.tabs} />;

  if (block.type === "demo") return <DemoBlock demo={block.demo} caption={block.caption} onUse={onDemoUse} />;

  return null;
}

/** Tabs the reader flips between: before and after, or the options weighed. */
function CompareBlock({ tabs }: { tabs: { label: string; text: string; image?: string }[] }) {
  const [active, setActive] = useState(0);
  const baseId = useId();
  if (tabs.length === 0) return null;
  const current = tabs[Math.min(active, tabs.length - 1)];
  return (
    <div className="my-10 overflow-hidden rounded-2xl" style={{ background: "var(--bg-card)" }}>
      <div role="tablist" aria-label="Compare" className="flex gap-1 p-1.5">
        {tabs.map((tab, index) => (
          <button
            key={index}
            type="button"
            role="tab"
            id={`${baseId}-tab-${index}`}
            aria-selected={index === active}
            aria-controls={`${baseId}-panel`}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={(event) => {
              if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
              const next = (index + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
              setActive(next);
              document.getElementById(`${baseId}-tab-${next}`)?.focus();
            }}
            className="min-h-9 flex-1 rounded-xl px-3 text-[13px] font-medium transition-colors"
            style={index === active ? { background: "var(--paper)", color: "var(--ink-panel)" } : { color: "var(--text-secondary)" }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${active}`} className="p-5 pt-3">
        {current.image && <img src={current.image} alt="" loading="lazy" className="mb-4 w-full rounded-xl object-cover" />}
        <p className="text-[16px] leading-[1.55] whitespace-pre-line" style={{ color: "var(--text-primary)" }}>{renderInline(current.text)}</p>
      </div>
    </div>
  );
}
