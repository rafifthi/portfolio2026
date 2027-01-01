"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import AppIcon from "@/components/desk/AppIcon";
import ObjectArt from "@/components/desk/ObjectArt";
import ToolMark from "@/components/desk/ToolMark";
import { SidebarRow, SidebarWindow } from "@/components/desk/WindowChrome";
import type { AppAction, AppData } from "@/lib/apps";
import { DESK_TOOLS, type CaseShortcut, type DeskObjectData, type ShelfGroup } from "@/lib/desk";
import Trash from "./Trash";

interface FinderFile {
  key: string;
  name: string;
  /** A line under the name. */
  note?: string;
  icon: React.ReactNode;
  /** Its page, or what opens it. Without either it is only information. */
  href?: string;
  open?: (origin: DOMRect) => void;
}

interface FinderProps {
  objects: DeskObjectData[];
  apps: AppData[];
  caseGroups: ShelfGroup[] | null;
  /** The cases' own icons, by address. */
  cases: CaseShortcut[];
  initialPlace?: string;
  onLaunch: (action: AppAction, origin?: DOMRect) => void;
}

const PLACES = [
  { id: "desktop", label: "Desktop", icon: "Monitor" },
  { id: "work", label: "Case Studies", icon: "Folder" },
  { id: "applications", label: "Applications", icon: "LayoutGrid" },
  { id: "tools", label: "Tools", icon: "Wrench" },
  { id: "trash", label: "Trash", icon: "Trash2" },
];

/** Finder: the desktop, the cases, the apps and the tools as medium icons, and the Trash as a list. One click opens. */
export default function Finder({ objects, apps, caseGroups, cases, initialPlace = "desktop", onLaunch }: FinderProps) {
  const [place, setPlace] = useState(initialPlace);

  // The case studies folder opens here; anything else, or the password, opens over it.
  const launch = (action: AppAction, origin: DOMRect) => {
    if (caseGroups && action.type === "surface" && action.appId === "work") setPlace("work");
    else onLaunch(action, origin);
  };

  const files: FinderFile[] =
    place === "desktop"
      ? objects.map((object) => ({ key: object.id, name: object.label, icon: <ObjectArt object={object} />, open: (origin) => launch(object.action, origin) }))
      : place === "work"
        ? (caseGroups ?? []).flatMap((group) =>
            group.cases.map((item) => ({ item, icon: cases.find((entry) => entry.href === item.href) })).map(({ item, icon }) => ({
              key: item.id,
              name: item.title,
              icon: <AppIcon id={icon?.id ?? "work"} photo={icon?.icon} />,
              href: item.href,
            }))
          )
        : place === "applications"
          ? apps.map((app) => ({ key: app.id, name: app.name, icon: <AppIcon id={app.id} photo={app.photo} />, open: (origin) => launch(app.action, origin) }))
          : DESK_TOOLS.map((tool) => ({
              key: tool.id,
              name: tool.name,
              note: tool.note,
              icon: <span className={tool.background ? "app-tile" : "block h-full w-full"} style={{ background: tool.background, color: tool.color }}><ToolMark tool={tool} /></span>,
            }));

  const locked = place === "work" && !caseGroups;
  const label = PLACES.find((item) => item.id === place)?.label ?? "Finder";

  const body =
    place === "trash" ? (
      <Trash />
    ) : locked ? (
      <div className="flex h-full flex-col items-center justify-center gap-3 text-[13px]">
        <Icon name="Lock" size={22} />
        <p>The case studies need a password.</p>
        <button type="button" onClick={() => onLaunch({ type: "surface", appId: "work" })} className="h-9 rounded-full px-5 font-semibold" style={{ background: "var(--accent-fill)", color: "var(--accent-on)" }}>Unlock</button>
      </div>
    ) : (
      <ul className="finder-icons">
        {files.map((file) => {
          const { open } = file;
          const face = (
            <>
              <span className="size-16 flex-shrink-0">{file.icon}</span>
              <span className="w-full text-center text-[12px] leading-[1.3]">
                <span className="line-clamp-2 font-medium [overflow-wrap:anywhere]">{file.name}</span>
                {file.note && <span className="mt-0.5 block text-[11px]" style={{ color: "var(--text-tertiary)" }}>{file.note}</span>}
              </span>
            </>
          );
          return (
            <li key={file.key}>
              {file.href ? (
                <Link href={file.href} className="app-grid-item">{face}</Link>
              ) : open ? (
                <button type="button" className="app-grid-item" onClick={(event) => open(event.currentTarget.getBoundingClientRect())}>{face}</button>
              ) : (
                <span className="app-grid-item">{face}</span>
              )}
            </li>
          );
        })}
      </ul>
    );

  return (
    <SidebarWindow label="Finder places" title={label} subtitle={place === "trash" || locked ? undefined : `${files.length} ${files.length === 1 ? "item" : "items"}`} sidebar={PLACES.map((item) => <SidebarRow key={item.id} icon={item.icon} label={item.label} active={item.id === place} onClick={() => setPlace(item.id)} />)}>
      {body}
    </SidebarWindow>
  );
}
