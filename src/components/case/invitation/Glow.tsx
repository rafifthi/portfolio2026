import Image from "next/image";
import Screen from "../Screen";
import styles from "./glow.module.css";

/** Left, top, width and height on the 393 x 852 screen. */
export type Box = readonly [number, number, number, number];
export const place = ([x, y, w, h]: Box, [W, H]: readonly [number, number] = [393, 852]) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`, width: `${(w / W) * 100}%`, height: `${(h / H) * 100}%` });

/** The bright copy of a painted object, fading in and out over it. */
export function Bright({ layer, peak = 0.4 }: { layer: "couple" | "event" | "sun" | "shine" | "gift" | "gallery" | "wishes"; peak?: number }) {
  return <Image src={`/images/cases/invitation/glow-${layer}.webp`} alt="" fill unoptimized draggable={false} className={styles.glow} style={{ "--peak": peak } as React.CSSProperties} />;
}

/** Every shimmer in the garden, where the painting has the object. Names stay readable on top. */
export function GardenGlow() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <span className="absolute" style={place([152.9, 456, 88.2, 109])}><Bright layer="couple" /></span>
      <span className="absolute" style={place([141, 411, 110, 163])}><Screen frame="invitation/label-couple" radius={0} flat /></span>
      <span className="absolute" style={place([256, 267, 137, 107])}><Bright layer="event" /><Screen frame="invitation/label-event" radius={0} flat className="relative" /></span>
      <span className="absolute" style={place([16, 148, 165, 165])}><Bright layer="shine" peak={1} /></span>
      <span className="absolute" style={place([39, 171, 120, 120])}><Screen frame="invitation/obj-rsvp" radius={0} flat /></span>
      <span className="absolute" style={place([39, 171, 120, 120])}><Bright layer="sun" peak={1} /><Screen frame="invitation/label-rsvp" radius={0} flat className="relative" /></span>
      <span className="absolute" style={place([17, 583, 191, 114])}><Bright layer="gift" peak={0.8} /></span>
      <span className="absolute" style={place([249, 504, 123, 112])}><Bright layer="gallery" /></span>
      <span className="absolute" style={place([2, 340, 166, 157])}><Bright layer="wishes" /></span>
    </div>
  );
}

export function DoorGlow() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <span className="absolute" style={place([-6, 239, 405, 450])}><span className={`block ${styles.glow}`}><Screen frame="invitation/glow-door" radius={0} flat /></span></span>
      <span className="absolute" style={place([234, 446, 66, 66])}><Screen frame="invitation/label-door" radius={0} flat /></span>
    </div>
  );
}

export const spin = styles.spin;
export const help = styles.help;
