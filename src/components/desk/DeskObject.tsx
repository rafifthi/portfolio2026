"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import type { DeskObjectData } from "@/lib/desk";
import { Icon } from "@/components/Icon";
import ObjectArt from "./ObjectArt";

interface DeskObjectProps {
  object: DeskObjectData;
  /** Entrance order, for the stagger. */
  index: number;
  /** No tilt or lift (motion paused, or reduced motion). */
  still: boolean;
  /** Shows a padlock on the object. */
  locked?: boolean;
  onOpen: (object: DeskObjectData, origin: DOMRect) => void;
}

const SPRING = { stiffness: 260, damping: 22, mass: 0.6 };

/**
 * One thing on the desk. The art tilts toward the pointer and lifts; one click (or Enter) opens it.
 */
export default function DeskObject({ object, index, still, locked = false, onOpen }: DeskObjectProps) {
  const artRef = useRef<HTMLSpanElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const lift = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-1, 1], [-14, 14]), SPRING);
  const rotateX = useSpring(useTransform(py, [-1, 1], [12, -12]), SPRING);
  const y = useSpring(useTransform(lift, [0, 1], [0, -8]), SPRING);
  const scale = useSpring(useTransform(lift, [0, 1], [1, 1.06]), SPRING);

  const settle = () => {
    px.set(0);
    py.set(0);
    lift.set(0);
  };

  return (
    <motion.button
      type="button"
      className="desk-object group flex w-full flex-col items-center gap-1.5 rounded-xl outline-offset-4 sm:w-[116px]"
      aria-label={locked ? `${object.description} (password needed)` : object.description}
      initial={still ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.05 * index, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => {
        const rect = artRef.current?.getBoundingClientRect();
        if (rect) onOpen(object, rect);
      }}
      onPointerMove={(event) => {
        if (still || event.pointerType !== "mouse") return;
        const rect = event.currentTarget.getBoundingClientRect();
        px.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
        py.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
        lift.set(1);
      }}
      onPointerLeave={settle}
      onFocus={() => !still && lift.set(1)}
      onBlur={settle}
    >
      <span className="relative block" style={{ perspective: 600 }}>
        <motion.span
          ref={artRef}
          className="relative z-10 block size-16 sm:size-[103px]"
          style={{ rotateX, rotateY, y, scale, filter: "drop-shadow(0 5px 6px rgb(0 0 0 / 0.28))" }}
        >
          <ObjectArt object={object} />
          {locked && (
            <span aria-hidden className="absolute left-1/2 top-[54%] flex size-[18px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#1b1b1b] text-white shadow-[0_0_0_1.5px_rgb(255_255_255/0.35)]">
              <Icon name="Lock" size={9} />
            </span>
          )}
        </motion.span>
      </span>
      <span className="desk-object-label rounded-md px-2 py-0.5 text-[11px] font-medium leading-tight" style={{ color: "var(--text-primary)" }}>
        {object.label}
      </span>
    </motion.button>
  );
}
