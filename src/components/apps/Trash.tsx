import { Icon } from "@/components/Icon";
import { TRASH } from "@/lib/apps";

/** Files nobody will miss. */
export default function Trash() {
  return (
    <div className="h-full overflow-auto px-3 pb-3" style={{ background: "var(--bg-app)", color: "var(--text-primary)" }}>
      <table className="file-list">
        <thead>
          <tr><th scope="col">Name</th><th scope="col" className="max-sm:hidden">Why it is here</th><th scope="col">Size</th></tr>
        </thead>
        <tbody>
          {TRASH.map((item) => (
            <tr key={item.name}>
              <td>
                <span className="flex items-start gap-2 py-1.5 sm:items-center">
                  <Icon name={item.icon} size={15} className="flex-shrink-0 max-sm:mt-0.5" />
                  <span className="[overflow-wrap:anywhere]">
                    {item.name}
                    <span className="block text-[12px] sm:hidden" style={{ color: "var(--text-tertiary)" }}>{item.why}</span>
                  </span>
                </span>
              </td>
              <td className="max-sm:hidden">{item.why}</td>
              <td className="whitespace-nowrap">{item.size}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
