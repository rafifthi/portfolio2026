"use client";

import { Icon } from "@/components/Icon";
import { MIN_BRIGHTNESS, useTheme } from "@/components/ThemeProvider";
import { playOpen } from "@/lib/sound";
import { useNowPlaying } from "./NowPlaying";
import type { Bluetooth } from "./use-bluetooth";

function Pill({ icon, label, detail, on, onClick }: { icon: string; label: string; detail?: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className="control-tile control-pill">
      <span className="control-icon" data-on={on || undefined}><Icon name={icon} size={18} /></span>
      <span className="min-w-0 text-left leading-tight">
        <span className="block truncate text-[13px] font-semibold">{label}</span>
        <span className="block text-[11px]" style={{ color: "var(--sky-ink-dim)" }}>{detail ?? (on ? "On" : "Off")}</span>
      </span>
    </button>
  );
}

function Slider({ label, low, high, min, value, onChange, onDone, children }: { label: string; low: string; high: string; min: number; value: number; onChange: (value: number) => void; onDone?: () => void; children?: React.ReactNode }) {
  const percent = Math.round(value * 100);
  return (
    <div className="control-tile rounded-[26px] px-4 py-3">
      <label htmlFor={`control-${label}`} className="text-[13px] font-semibold">{label}</label>
      <div className="mt-1.5 flex items-center gap-2.5">
        <Icon name={low} size={15} />
        <input
          id={`control-${label}`}
          type="range"
          className="control-slider"
          min={min * 100}
          max={100}
          value={percent}
          aria-valuetext={`${percent}%`}
          style={{ "--fill": `${((value - min) / (1 - min)) * 100}%` } as React.CSSProperties}
          onChange={(event) => onChange(Number(event.target.value) / 100)}
          onPointerUp={onDone}
          onKeyUp={onDone}
        />
        <Icon name={high} size={18} />
        {children}
      </div>
    </div>
  );
}

/** The record on the shelf, with its controls. */
function Playing() {
  const { album, song, playing, toggle, skip } = useNowPlaying();
  return (
    <section aria-label="Now playing" className="control-tile flex flex-col rounded-[26px] p-3.5">
      {album ? <img src={album.cover} alt="" className="size-10 rounded-[8px] object-cover" draggable={false} /> : <span className="control-icon"><Icon name="Music" size={18} /></span>}
      <p className="mt-2 text-[12px] leading-tight">
        <span className="block truncate font-semibold">{song?.title ?? "Not playing"}</span>
        <span className="block truncate" style={{ color: "var(--sky-ink-dim)" }}>{song ? song.artist || album?.artist : "Music"}</span>
      </p>
      <div className="mt-auto flex justify-between">
        <button type="button" disabled={!song} className="control-play" aria-label="Previous track" onClick={() => skip(-1)}><Icon name="Rewind" size={17} className="fill-current" /></button>
        <button type="button" disabled={!song} className="control-play" aria-label={playing ? "Pause preview" : "Play preview"} onClick={toggle}><Icon name={playing ? "Pause" : "Play"} size={21} className="fill-current" /></button>
        <button type="button" disabled={!song} className="control-play" aria-label="Next track" onClick={() => skip(1)}><Icon name="FastForward" size={17} className="fill-current" /></button>
      </div>
    </section>
  );
}

const STATES = { off: "Connect", joining: "Connecting…", on: "Connected" } as const;

/** The settings, after the Mac's Control Center. The two devices are a joke: they connect to nothing. */
export default function ControlCenter({ bluetooth }: { bluetooth: Bluetooth }) {
  const { mode, setMode, sound, setSound, volume, setVolume, brightness, setBrightness } = useTheme();
  const night = mode === "night";

  return (
    <div role="dialog" aria-label="Settings" className="control-center">
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-3">
          <Pill icon={bluetooth.on ? "Bluetooth" : "BluetoothOff"} label="Bluetooth" on={bluetooth.on} onClick={bluetooth.toggle} />
          <Pill icon={night ? "Moon" : "Sun"} label="Night" on={night} onClick={() => setMode(night ? "day" : "night")} />
        </div>
        <Playing />
      </div>
      <div role="group" aria-label="Devices" className="control-tile rounded-[22px] p-1.5">
        {bluetooth.devices.map((device) => (
          <button key={device.id} type="button" aria-pressed={device.state === "on"} onClick={() => bluetooth.press(device.id)} className="control-row">
            <span className="control-icon" data-on={device.state === "on" || undefined} data-joining={device.state === "joining" || undefined}><Icon name={device.icon} size={14} /></span>
            <span className="min-w-0 flex-1 truncate text-left font-medium">{device.name}</span>
            <span role="status" style={{ color: "var(--sky-ink-dim)" }}>{STATES[device.state]}</span>
          </button>
        ))}
      </div>
      <Slider label="Display" low="SunDim" high="Sun" min={MIN_BRIGHTNESS} value={brightness} onChange={setBrightness} />
      <Slider label="Sound" low="Volume1" high="Volume2" min={0} value={volume} onChange={setVolume} onDone={playOpen}>
        <button type="button" aria-pressed={sound} aria-label="Window sound" title={sound ? "Window sound on" : "Window sound off"} onClick={() => setSound(!sound)} className="control-icon control-round" data-on={sound || undefined}>
          <Icon name={sound ? "Bell" : "BellOff"} size={14} />
        </button>
      </Slider>
    </div>
  );
}
