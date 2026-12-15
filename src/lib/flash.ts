/**
 * One impact frame: the whole page inverts (paper and ink swap) for ~50ms.
 * Used on a Core Run hit and when a hold ring completes. Nothing happens when
 * motion is paused or reduced.
 *
 * WCAG 2.3.1 allows at most three flashes in any one second. Callers already
 * space them far apart, but the floor below makes that hold whatever calls
 * this: a flash asked for sooner than MIN_GAP_MS after the last one is skipped.
 */
const FLASH_MS = 50;
const MIN_GAP_MS = 400; // at most 2.5 flashes a second, from any mix of callers

let lastFlash = -Infinity;

export function flashFrame() {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (root.hasAttribute("data-motion-paused")) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const now = performance.now();
  if (now - lastFlash < MIN_GAP_MS) return;
  lastFlash = now;
  const frame = document.createElement("div");
  frame.className = "ink-flash";
  frame.setAttribute("aria-hidden", "true");
  document.body.appendChild(frame);
  window.setTimeout(() => frame.remove(), FLASH_MS);
}
