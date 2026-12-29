import type { DeskObjectData } from "@/lib/desk";

/**
 * How an object looks on the desk: its render, or an instant print of its
 * photograph (whose picture comes from the CMS, so it can't be rendered ahead).
 */
export default function ObjectArt({ object }: { object: DeskObjectData }) {
  if (object.image) return <img src={object.image} alt="" draggable={false} className="h-full w-full object-contain" />;
  return (
    <span className="flex h-full w-full items-center justify-center">
      <span
        className="block h-[94%] w-[78%] rotate-[4deg] rounded-[2px] px-[5.5%] pb-[20%] pt-[5.5%]"
        style={{ background: "linear-gradient(155deg, #fdfbf6, #e6e0d3)", boxShadow: "inset 0 0 0 0.5px rgb(0 0 0 / 0.12), inset 0 1px 0 rgb(255 255 255 / 0.8)" }}
      >
        <span className="block h-full w-full overflow-hidden" style={{ background: "#b79d82", boxShadow: "inset 0 0 3px rgb(0 0 0 / 0.5)" }}>
          {object.photo && <img src={object.photo} alt="" draggable={false} className="h-full w-full object-cover" />}
        </span>
      </span>
    </span>
  );
}
