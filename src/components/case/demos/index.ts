import dynamic from "next/dynamic";
import type { ComponentType } from "react";

/**
 * Working mini-prototypes a case study can embed with a `demo` block.
 * The CMS stores only the key; the component is fetched when the block scrolls
 * into a page that uses it.
 */
export interface DemoEntry {
  title: string;
  /** One line telling the reader what to try. */
  hint: string;
  device: "desktop" | "phone";
  Component: ComponentType;
}

export const DEMOS: Record<string, DemoEntry> = {
  "lumona-inventory": {
    title: "Lumona ERP: stock across warehouses",
    hint: "Move stock between warehouses to clear the low-stock alerts.",
    device: "desktop",
    Component: dynamic(() => import("./LumonaInventory"), { ssr: false }),
  },
  "invitation-rsvp": {
    title: "Digital Invitation: open and reply",
    hint: "Open the invitation, switch its look, and send a reply.",
    device: "phone",
    Component: dynamic(() => import("./InvitationRsvp"), { ssr: false }),
  },
};

/** For the admin picker. */
export const DEMO_OPTIONS = Object.entries(DEMOS).map(([key, entry]) => ({ key, title: entry.title }));
