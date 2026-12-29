"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type DeviceState = "off" | "joining" | "on";

const DEVICES = [
  { id: "headphone", name: "Nothing Headphone (1)", icon: "Headphones", joined: "Connected. Cancelling noise, meetings included.", left: "Disconnected. You can hear the office again." },
  { id: "keyboard", name: "Noir Ragnarok", icon: "Keyboard", joined: "Connected. The whole room can hear it too.", left: "Disconnected. The room says thanks." },
];

export interface DeviceToast {
  key: number;
  deviceId: string;
  icon: string;
  title: string;
  text: string;
}

/** How long a device pretends to look for the site. */
const JOIN_MS = 1400;

/** Two devices that pretend to connect. The menu bar keeps them, so they stay as left when the settings close. */
export function useBluetooth() {
  const [on, setOn] = useState(true);
  const [states, setStates] = useState<Record<string, DeviceState>>({ headphone: "on", keyboard: "off" });
  const [toasts, setToasts] = useState<DeviceToast[]>([]);
  const nextKey = useRef(1);

  /** Tells what happened to these devices, in place of what was last said about them. */
  const notify = useCallback((ids: string[], joined: boolean) => {
    const news = DEVICES.filter((device) => ids.includes(device.id)).map((device) => ({
      key: nextKey.current++,
      deviceId: device.id,
      icon: device.icon,
      title: device.name,
      text: joined ? device.joined : device.left,
    }));
    if (news.length > 0) setToasts((current) => [...news, ...current.filter((toast) => !ids.includes(toast.deviceId))]);
  }, []);

  useEffect(() => {
    const joining = Object.keys(states).filter((id) => states[id] === "joining");
    if (joining.length === 0) return;
    const timer = window.setTimeout(() => {
      setStates((current) => ({ ...current, ...Object.fromEntries(joining.map((id) => [id, "on" as const])) }));
      notify(joining, true);
    }, JOIN_MS);
    return () => window.clearTimeout(timer);
  }, [states, notify]);

  const all = (state: DeviceState) => setStates(Object.fromEntries(DEVICES.map((device) => [device.id, state])));

  return {
    on,
    devices: DEVICES.map((device) => ({ ...device, state: states[device.id] })),
    toasts,
    dismiss: useCallback((key: number) => setToasts((current) => current.filter((toast) => toast.key !== key)), []),
    /** Switching Bluetooth on looks for both again; off drops them. */
    toggle: () => {
      setOn(!on);
      all(on ? "off" : "joining");
      if (on) notify(DEVICES.filter((device) => states[device.id] === "on").map((device) => device.id), false);
    },
    press: (id: string) => {
      setOn(true);
      setStates((current) => ({ ...current, [id]: current[id] === "off" ? "joining" : "off" }));
      if (states[id] === "on") notify([id], false);
    },
  };
}

export type Bluetooth = ReturnType<typeof useBluetooth>;
