"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
  kind: string;
  icon: React.ReactNode;
  /** Opens it. Without one the row is only information. */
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
  { id: "tools", label: "Tools I Use", icon: "Wrench" },
  { id: "trash", label: "Trash", icon: "Trash2" },
];

const KINDS: Record<string, string> = { work: "Folder", cv: "Document", wife: "Photo" };

/** Finder: the desktop, the cases, the apps and the tools as lists or icons. One click opens. */
export default function Finder({ objects, apps, caseGroups, cases, initialPlace = "desktop", onLaunch }: FinderProps) {
  const router = useRouter();
  const [place, setPlace] = useState(initialPlace);
  const [view, setView] = useState<"list" | "icons">("list");

  const files: FinderFile[] =
    place === "desktop"
      ? objects.map((object) => ({ key: object.id, name: object.label, kind: KINDS[object.id] ?? "Application", icon: <ObjectArt object={object} />, open: (origin) => onLaunch(object.action, origin) }))
      : place === "work"
        ? (caseGroups ?? []).flatMap((group) =>
            group.cases.map((item) => ({ item, icon: cases.find((entry) => entry.href === item.href) })).map(({ item, icon }) => ({
              key: item.id,
              name: item.title,
              kind: group.label,
              icon: <AppIcon id={icon?.id ?? "work"} photo={icon?.icon} />,
              open: () => router.push(item.href),
            }))
          )
        : place === "applications"
          ? apps.map((app) => ({ key: app.id, name: app.name, kind: app.action.type === "link" ? "Link" : "Application", icon: <AppIcon id={app.id} photo={app.photo} />, open: (origin) => onLaunch(app.action, origin) }))
          : DESK_TOOLS.map((tool) => ({
              key: tool.id,
              name: tool.name,
              kind: tool.note,
              icon: <span className="app-tile" style={{ background: tool.background, color: tool.color }}><ToolMark tool={tool} /></span>,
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
    ) : view === "icons" ? (
      <ul className="finder-icons">
        {files.map((file) => (
          <li key={file.key}>
            {file.open ? (
              <button type="button" className="app-grid-item" onClick={(event) => file.open?.(event.currentTarget.getBoundingClientRect())}>
                <span className="size-16">{file.icon}</span>
                <span className="max-w-full truncate text-[12px] font-medium">{file.name}</span>
              </button>
            ) : (
              <span className="app-grid-item">
                <span className="size-16">{file.icon}</span>
                <span className="max-w-full truncate text-[12px] font-medium">{file.name}</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    ) : (
      <div className="h-full overflow-auto px-3 pb-3">
        <table className="file-list">
          <thead><tr><th scope="col">Name</th><th scope="col">{place === "tools" ? "Used for" : place === "work" ? "Group" : "Kind"}</th></tr></thead>
          <tbody>
            {files.map((file) => (
              <tr key={file.key} data-opens={file.open ? true : undefined}>
                <td>
                  {file.open ? (
                    <button type="button" className="file-name" onClick={(event) => file.open?.(event.currentTarget.getBoundingClientRect())}><span className="size-[18px] flex-shrink-0">{file.icon}</span>{file.name}</button>
                  ) : (
                    <span className="file-name"><span className="size-[18px] flex-shrink-0">{file.icon}</span>{file.name}</span>
                  )}
                </td>
                <td>{file.kind}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );

  const views = place !== "trash" && !locked && (
    <div className="segmented" role="group" aria-label="View">
      <button type="button" aria-pressed={view === "icons"} aria-label="As icons" onClick={() => setView("icons")}><Icon name="LayoutGrid" size={15} /></button>
      <button type="button" aria-pressed={view === "list"} aria-label="As a list" onClick={() => setView("list")}><Icon name="List" size={16} /></button>
    </div>
  );

  return (
    <SidebarWindow label="Finder places" title={label} subtitle={place === "trash" || locked ? undefined : `${files.length} items`} actions={views} sidebar={PLACES.map((item) => <SidebarRow key={item.id} icon={item.icon} label={item.label} active={item.id === place} onClick={() => setPlace(item.id)} />)}>
      {body}
    </SidebarWindow>
  );
}
