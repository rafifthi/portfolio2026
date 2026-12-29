"use client";

import { useSyncExternalStore } from "react";

/**
 * Visitor progress: XP for exploring the desk, kept in this browser only.
 * Every award is given once (keyed by kind and id), so re-opening an object or
 * replaying a case earns nothing more.
 */
export type AwardKind = "object" | "case" | "case-end" | "demo" | "run-finish" | "run-best";

const POINTS: Record<AwardKind, number> = {
  object: 10,
  case: 20,
  "case-end": 30,
  demo: 25,
  "run-finish": 50,
  "run-best": 40,
};

const LABELS: Record<AwardKind, string> = {
  object: "Looked around",
  case: "Opened a case study",
  "case-end": "Read a case to the end",
  demo: "Tried a prototype",
  "run-finish": "Reached the core",
  "run-best": "New best time",
};

/** XP needed to reach each level; index 0 is level 1. */
const LEVELS = [0, 40, 100, 180, 280, 400, 550, 730, 950];
const KEY = "desk-xp-v1";

export interface XpSnapshot {
  xp: number;
  level: number;
  /** 0 to 1 through the current level; 1 at the top level. */
  progress: number;
  /** XP still needed for the next level, or 0 at the top. */
  toNext: number;
}

export interface AwardEvent {
  id: number;
  label: string;
  points: number;
  /** Set when this award crossed into a new level. */
  levelUp: number | null;
}

type Earned = Record<string, number>;

let earned: Earned | null = null;
let snapshot: XpSnapshot = describe(0);
const SERVER_SNAPSHOT = describe(0);
const listeners = new Set<() => void>();
const awardListeners = new Set<(event: AwardEvent) => void>();
/** Awards given before anything was listening (a page's first effects); shown once something is. */
let pending: AwardEvent[] = [];
let eventId = 0;

function describe(xp: number): XpSnapshot {
  let level = 1;
  while (level < LEVELS.length && xp >= LEVELS[level]) level += 1;
  const floor = LEVELS[level - 1];
  const ceiling = LEVELS[level];
  if (ceiling === undefined) return { xp, level, progress: 1, toNext: 0 };
  return { xp, level, progress: (xp - floor) / (ceiling - floor), toNext: ceiling - xp };
}

function total(record: Earned) {
  return Object.values(record).reduce((sum, points) => sum + points, 0);
}

function load(): Earned {
  if (earned) return earned;
  earned = {};
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) || "{}") as unknown;
    if (raw && typeof raw === "object") {
      for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
        if (typeof value === "number" && Number.isFinite(value) && value > 0 && value <= 100) earned[key] = value;
      }
    }
  } catch {
    // Private mode or a corrupt value: start from zero, in memory only.
  }
  snapshot = describe(total(earned));
  return earned;
}

/** Gives the award if it hasn't been given yet. Returns the points gained (0 if it had). */
export function award(kind: AwardKind, id = ""): number {
  if (typeof window === "undefined") return 0;
  const record = load();
  const key = `${kind}:${id}`;
  if (record[key]) return 0;
  const before = snapshot.level;
  record[key] = POINTS[kind];
  snapshot = describe(total(record));
  try {
    window.localStorage.setItem(KEY, JSON.stringify(record));
  } catch {
    // Storage full or blocked: progress still counts for this visit.
  }
  listeners.forEach((listener) => listener());
  const event: AwardEvent = { id: ++eventId, label: LABELS[kind], points: POINTS[kind], levelUp: snapshot.level > before ? snapshot.level : null };
  if (awardListeners.size === 0) pending.push(event);
  else awardListeners.forEach((listener) => listener(event));
  return POINTS[kind];
}

/** Called for every award as it is given (toasts, the companion's celebration). */
export function onAward(listener: (event: AwardEvent) => void) {
  awardListeners.add(listener);
  const waiting = pending;
  pending = [];
  waiting.forEach((event) => listener(event));
  return () => {
    awardListeners.delete(listener);
  };
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab earned something: pick it up.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    earned = null;
    load();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  load();
  return snapshot;
}

export function useXp(): XpSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_SNAPSHOT);
}
