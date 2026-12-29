/**
 * The site's one sound: a soft two-note pop when a window opens. It is made in
 * the browser, so there is no audio file to load.
 */
let enabled = true;
let volume = 1;
let context: AudioContext | null = null;

export function setSoundEnabled(next: boolean) {
  enabled = next;
}

export function setSoundVolume(next: number) {
  volume = next;
}

function note(ctx: AudioContext, at: number, from: number, to: number, peak: number, length: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + length * 0.45);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

export function playOpen() {
  // Browsers refuse sound before the first click or key press (a window opened by its address).
  if (!enabled || volume === 0 || navigator.userActivation?.hasBeenActive === false) return;
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") void context.resume();
    const now = context.currentTime + 0.01;
    note(context, now, 340, 620, 0.09 * volume, 0.15);
    note(context, now + 0.055, 930, 1240, 0.035 * volume, 0.2);
  } catch {
    // No audio on this device: the window still opens.
  }
}
