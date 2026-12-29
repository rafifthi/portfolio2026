import type { AboutData, WifeData } from "./cms";

export const fallbackAboutData: AboutData = {
  title: "Rafif Fathi Misbah",
  subtitle: "UX Designer · Product Engineer",
  body: [
    "I'm a UX designer and product engineer who likes the messy middle — the gap between a fuzzy business problem and something a real person can click. Right now I'm a UI/UX Designer at Kredivo Group in Jakarta.",
    "Before that I spent almost four years at Alturian, going from product designer to UI/UX lead to product manager. I designed for retail, led 2–4 designers across ERP, HRIS, and loyalty platforms, kept the design systems behind them in shape, and built an ERP for small businesses from discovery to MVP.",
    "My focus is growth, gamification, loyalty, and internal tools. I'm also an early adopter of agentic AI for building — Hermes Agent, Claude Code, and Codex are part of how I design and ship now, not a gimmick for a slide. If there's a way to compress idea-to-MVP, I'm trying it.",
  ].join("\n\n"),
  tags: ["Growth", "Gamification", "Loyalty", "Internal Tools", "Design Systems", "Agentic AI"],
  photo: "/images/avatar-memoji.webp",
  finderIcon: "",
  desktop: {
    label: "About Rafif",
    image: "",
    x: 44,
    y: 8,
    width: 150,
    icon: "UserRound",
    color: "#3b82f6",
  },
};

export const fallbackWifeData: WifeData = {
  name: "Kanza",
  description:
    "Someone I call it home. She is bright as the sun even on a Monday. I married her on 19 July 2025, which is still the best idea I've ever had — and I have a lot of ideas.",
  photo: "/images/kanza.JPG",
  finderIcon: "/images/kanza.JPG",
  desktop: {
    label: "wife",
    image: "/images/kanza.JPG",
    x: 28,
    y: 8,
    width: 140,
    icon: "Heart",
    color: "#ec4899",
  },
};
