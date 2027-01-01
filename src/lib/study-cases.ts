import type { StudyCase } from "./types";

/** Static case studies. Server only: the text is behind the case-study password. */
export const studyCases: StudyCase[] = [
  {
    // The page itself is src/components/case/lumona; this is its place on the shelf.
    id: "lumona-case",
    title: "Lumona ERP",
    banner: "/placeholders/portfolio-banner.svg",
    meta: [
      { label: "Role", value: "Product Manager" },
      { label: "Industry", value: "Retail" },
      { label: "Status", value: "MVP, on hold" },
    ],
    blocks: [
      { type: "paragraph", text: "An ERP for small retailers, built around one item record." },
    ],
  },
  {
    // The page itself is src/components/case/meatty; this is its place on the shelf.
    id: "meatty-case",
    title: "Meatty Quick Commerce",
    banner: "/placeholders/portfolio-banner.svg",
    meta: [
      { label: "Role", value: "Product Designer" },
      { label: "Industry", value: "Fresh Goods" },
      { label: "Status", value: "Live" },
    ],
    blocks: [
      { type: "paragraph", text: "Three apps that get fresh meat from a store to someone's door." },
    ],
  },
  {
    // The page itself is src/components/case/sakinah; this is its place on the shelf.
    id: "siti-case",
    title: "Sakinah Loyalty",
    banner: "/placeholders/portfolio-banner.svg",
    meta: [
      { label: "Role", value: "Product Designer" },
      { label: "Industry", value: "Muslim Fashion Retail" },
      { label: "Status", value: "Live" },
    ],
    blocks: [
      { type: "paragraph", text: "A loyalty web app for a Malaysian modest fashion retailer." },
    ],
  },
  {
    // The page itself is src/components/case/invitation; this is its place on the shelf.
    id: "invitation-case",
    title: "Digital Invitation",
    banner: "/placeholders/portfolio-banner.svg",
    meta: [
      { label: "Role", value: "Designer & Developer (Solo)" },
      { label: "Platform", value: "Mobile web" },
      { label: "Status", value: "Live" },
    ],
    blocks: [
      { type: "paragraph", text: "A wedding invitation you explore like a painted garden." },
    ],
  },
];
