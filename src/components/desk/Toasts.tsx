"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Icon } from "@/components/Icon";
import type { DeviceToast } from "./use-bluetooth";

const SHOWN_MS = 5000;
const never = () => () => {};

function Toast({ toast, onClose }: { toast: DeviceToast; onClose: (key: number) => void }) {
  const [held, setHeld] = useState(false);

  // It waits while someone is reading it.
  useEffect(() => {
    if (held) return;
    const id = window.setTimeout(() => onClose(toast.key), SHOWN_MS);
    return () => window.clearTimeout(id);
  }, [held, onClose, toast.key]);

  return (
    <motion.li
      layout
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 60 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="toast glass-light"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <span className="toast-icon"><Icon name={toast.icon} size={20} /></span>
      <div className="min-w-0 flex-1 text-[13px] leading-snug">
        <p className="flex justify-between text-[12px]" style={{ color: "var(--text-tertiary)" }}><span>Bluetooth</span><span>now</span></p>
        <p className="font-semibold">{toast.title}</p>
        <p>{toast.text}</p>
      </div>
      <button type="button" aria-label={`Dismiss ${toast.title} notification`} onClick={() => onClose(toast.key)} className="toast-close"><Icon name="X" size={12} /></button>
    </motion.li>
  );
}

/** Notifications at the top right, newest first. The device rows announce the same change to screen readers. */
export default function Toasts({ toasts, onClose }: { toasts: DeviceToast[]; onClose: (key: number) => void }) {
  const inBrowser = useSyncExternalStore(never, () => true, () => false);
  if (!inBrowser) return null;
  // Outside the menu bar, whose lettering is always white.
  return createPortal(
    <ul aria-label="Notifications" className="toasts">
      <AnimatePresence initial={false}>{toasts.map((toast) => <Toast key={toast.key} toast={toast} onClose={onClose} />)}</AnimatePresence>
    </ul>,
    document.body
  );
}
