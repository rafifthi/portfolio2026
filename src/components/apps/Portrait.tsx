/** Rafif's photo in a circle, or initials until the CMS has one. */
export default function Portrait({ photo, name, size }: { photo: string; name: string; size: number }) {
  const initials = name.split(/\s+/).slice(0, 2).map((word) => word[0]).join("");
  return photo ? (
    <img src={photo} alt="" className="flex-shrink-0 rounded-full object-cover" style={{ width: size, height: size }} draggable={false} />
  ) : (
    <span
      aria-hidden
      className="flex flex-shrink-0 items-center justify-center rounded-full font-medium text-black"
      style={{ width: size, height: size, fontSize: size * 0.36, background: "linear-gradient(180deg, #51a7f3, #cae3f5)" }}
    >
      {initials}
    </span>
  );
}
