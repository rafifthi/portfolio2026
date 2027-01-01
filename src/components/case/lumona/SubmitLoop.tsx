import Loop from "../Loop";
import Screen from "../Screen";

/* The order is 1280 wide and the picture isn't, so the view moves to whatever is happening. */
const TOP = "calc(-140px * var(--s))";
const LEFT = `translate(calc(-216px * var(--s)), ${TOP})`;
const RIGHT = `translate(calc(100cqw - 1280px * var(--s)), ${TOP})`;
/** Centred on the message, without running past the order's right edge. */
const MIDDLE = `translate(max(50cqw - 950px * var(--s), 100cqw - 1280px * var(--s)), ${TOP})`;

export default function SubmitLoop() {
  return (
    <Loop
      inset
      pointer="arrow"
      label="A draft purchase order is submitted. A message warns that it cannot be edited after submit. Once confirmed, its status changes to Issued and every field turns grey"
      size={[1280, 1458]}
      still={3}
      layers={[
        { id: "draft", node: <Screen frame="lumona/order" radius={0} flat />, style: { width: 1280 } },
        { id: "issued", node: <Screen frame="lumona/order-issued" radius={0} flat />, style: { width: 1280 } },
        { id: "scrim", style: { inset: 0, background: "rgb(15 18 30 / 0.45)" } },
        { id: "ask", enter: "rise", node: <Screen frame="lumona/submit" radius={8} />, style: { left: 750, top: 215, width: 400 } },
      ]}
      scenes={[
        { ms: 1800, show: ["draft"], at: [480, 330], pan: LEFT },
        { ms: 1000, show: ["draft"], at: [1203, 173], pan: RIGHT },
        { ms: 900, show: ["draft"], at: [1203, 173], press: true, pan: RIGHT },
        { ms: 1700, show: ["draft", "scrim", "ask"], at: [1180, 290], pan: MIDDLE },
        { ms: 1000, show: ["draft", "scrim", "ask"], at: [1101, 330], press: true, pan: MIDDLE },
        { ms: 1200, show: ["draft", "issued"], at: [1101, 330], pan: RIGHT },
        { ms: 3200, show: ["draft", "issued"], at: [480, 400], pan: LEFT },
      ]}
      steps={[{ from: 0, name: "A draft, open to changes" }, { from: 3, name: "One last check" }, { from: 5, name: "Submitted, and locked" }]}
    />
  );
}
