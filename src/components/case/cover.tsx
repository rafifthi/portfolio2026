import Screen, { type Frame } from "./Screen";

const SKY = { background: "linear-gradient(180deg, var(--sky-top), var(--sky-deep) 50%, var(--sky-horizon))" };

/** A small version of a case's opening picture, for the link that leads to it. */
export function PhonesCover({ frames }: { frames: [Frame, Frame, Frame] }) {
  return (
    <span className="block size-full" style={SKY}>
      <span className="flex items-start justify-center gap-[4%] px-[7%] pt-[9%]">
        {frames.map((frame, index) => (
          <span key={frame} className={`block min-w-0 flex-1 ${index === 1 ? "" : "mt-[8%]"}`}><Screen frame={frame} radius={16} className="!h-auto !w-full" /></span>
        ))}
      </span>
    </span>
  );
}

export function DeskCover({ frame }: { frame: Frame }) {
  return <span className="block size-full px-[8%] pt-[9%]" style={SKY}><Screen frame={frame} radius={8} /></span>;
}
