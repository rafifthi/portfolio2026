"use client";

import type { WifeData } from "@/lib/cms";
import { fallbackWifeData } from "@/lib/profile-content";

/** A photo file: the picture first, one caption under it. */
export default function Wife({ wifeData = fallbackWifeData }: { wifeData?: WifeData }) {
  return (
    <figure className="flex h-full flex-col overflow-auto" style={{ background: "var(--bg-app)", color: "var(--text-primary)" }}>
      {wifeData.photo && (
        <div className="min-h-0 flex-1">
          <img src={wifeData.photo} alt={wifeData.name} className="dither h-full max-h-[70vh] w-full object-cover" draggable={false} />
        </div>
      )}
      <figcaption className="px-6 py-5">
        <p className="font-display text-[1.75rem] font-bold uppercase leading-[0.95]">{wifeData.name}</p>
        <p className="mt-2 max-w-md text-[15px] leading-[1.55]" style={{ color: "var(--text-primary)" }}>
          {wifeData.description}
        </p>
      </figcaption>
    </figure>
  );
}
