import type { DeskTool } from "@/lib/desk";
import { TOOL_MARKS } from "@/lib/tool-marks";

/** A tool's logo: inside its tile, or filling the box when it has none. */
export default function ToolMark({ tool }: { tool: DeskTool }) {
  if (tool.id === "figma") {
    return (
      <svg viewBox="0 0 24 24" className="h-[62%] w-[62%]" aria-hidden>
        <path d="M8 24a4 4 0 0 0 4-4v-4H8a4 4 0 0 0 0 8z" fill="#0acf83" />
        <path d="M4 12a4 4 0 0 1 4-4h4v8H8a4 4 0 0 1-4-4z" fill="#a259ff" />
        <path d="M4 4a4 4 0 0 1 4-4h4v8H8a4 4 0 0 1-4-4z" fill="#f24e1e" />
        <path d="M12 0h4a4 4 0 0 1 0 8h-4z" fill="#ff7262" />
        <path d="M20 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z" fill="#1abcfe" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={tool.background ? "h-[60%] w-[60%]" : "h-full w-full"} fill="currentColor" fillRule="evenodd" aria-hidden>
      <path d={TOOL_MARKS[tool.id]} />
    </svg>
  );
}
