import type { Note, Photo, Playlist } from "./types";

export const notes: Note[] = [
  {
    id: "n1",
    folder: "Career",
    title: "Product Manager",
    content:
      "Company: Alturian\nLocation: Jakarta, Indonesia\nPeriod: Dec 2025 - Present\nType: Full-time\n\nDescription: Own new product initiatives end-to-end - from discovery to shipped MVP.\n\nWhat I own\n• Lead product discovery and take new initiatives from discovery to MVP: a merchandising ERP and a property rental management system have both shipped\n• Act as Business Analyst and Product Owner for a quick-commerce product for an FMCG retail client - requirements, backlog, sprint planning, and QA\n• Orchestrate R&D with an agentic AI setup (Hermes Agent) to accelerate the product pipeline\n\nApproach\n• Translate messy business needs into clear requirements, user flows, and system-level specs\n• Bridge client stakeholders and engineering - the same discipline I apply across every initiative",
    date: "Dec 2025 - Present",
  },
  {
    id: "n2",
    folder: "Career",
    title: "Senior Product Designer",
    content:
      "Company: Alturian\nLocation: Jakarta, Indonesia\nPeriod: Jun 2025 - Dec 2025\nType: Full-time\n\nDescription: Managed end-to-end design across multiple business units with shifting priorities, bridging design and engineering.\n\nAchievements\n• Managed end-to-end design across multiple business units with shifting priorities\n• Switched seamlessly between UI/UX, branding, graphic design, and website content updates\n• Improved requirement clarity and reduced iteration cycles through better early-stage alignment\n• Acted as key bridge between design and engineering during development cycles",
    date: "June 2025",
  },
  {
    id: "n3",
    folder: "Career",
    title: "Product Team Lead",
    content:
      "Company: Alturian\nLocation: Jakarta, Indonesia\nPeriod: Jul 2023 - Jun 2025\nType: Full-time\n\nDescription: Led a team of 2–4 designers across ERP, HRIS, and loyalty platforms, establishing workflows and scalable design systems.\n\nAchievements\n• Led a team of 2–4 designers across ERP, HRIS, and loyalty platforms\n• Established structured workflows to improve delivery consistency and cross-team collaboration\n• Developed and maintained scalable design systems across multiple products\n• Contributed to product direction through user insights and system-level thinking",
    date: "July 2023",
  },
  {
    id: "n4",
    folder: "Career",
    title: "Product Designer",
    content:
      "Company: Alturian\nLocation: Jakarta, Indonesia\nPeriod: Oct 2022 - Jul 2023\nType: Full-time\n\nDescription: Designed UX for retail platforms including PoS and scan-and-go experiences, promoted to managerial track.\n\nAchievements\n• Designed UX for retail platforms including PoS and scan-and-go experiences\n• Delivered end-to-end flows from user journey to high-fidelity UI\n• Improved usability and reduced friction in transaction-related user flows\n• Recognized as high-potential contributor and promoted to managerial track",
    date: "October 2022",
  },
  {
    id: "n5",
    folder: "Career",
    title: "Big Data Analyst Intern",
    content:
      "Company: Indosat Ooredoo\nLocation: Jakarta, Indonesia\nPeriod: Jun 2020 - Aug 2020\nType: Internship\n\nDescription: Supported product and business decisions through data analysis, translating complex datasets into actionable recommendations.\n\nAchievements\n• Supported product and business decisions through data analysis and insights\n• Translated complex datasets into actionable and user-centric recommendations\n• Developed skills in product analysis, data interpretation, and data-driven storytelling",
    date: "June 2020",
  },
  {
    id: "n6",
    folder: "Career",
    title: "Assistant Lecturer",
    content:
      "Company: Faculty of Computer Science, Universitas Brawijaya\nLocation: Malang, Indonesia\nPeriod: Jan 2020 - Jun 2020\nType: Part-time\n\nDescription: Assisted in teaching Information System Analysis & Design, supporting student outcomes through structured guidance.\n\nAchievements\n• Assisted in teaching UX and system design concepts\n• Improved student outcomes through structured guidance and evaluation",
    date: "January 2020",
  },
  {
    id: "n7",
    folder: "Education",
    title: "Bachelor of Computer Science",
    content:
      "Institution: Universitas Brawijaya, Faculty of Computer Science\nLocation: Malang, Indonesia\nDegree: Bachelor of Computer Science\nMajor: System Information Design\nMinor: Data Analytics\nPeriod: Aug 2017 - Jan 2022\n\nRelevant Coursework\n• Information Systems Analysis and Design\n• Human-Computer Interaction\n• Information Technology Project Management\n• Data Analytics & Visualization\n• Web Programming\n• Cloud Service Technology",
    date: "August 2017",
  },
  {
    id: "n8",
    folder: "Education",
    title: "Google UX Design Certificate",
    content:
      "Institution: Google (via Coursera)\nCertification: Foundation of UX Design\nYear: 2022\n\nDescription: Completed Google's Foundation of UX Design course, covering core UX principles, user research, wireframing, and prototyping.",
    date: "2022",
  },
];

export const photos: Photo[] = [
  { id: "p1", src: "", title: "Tokyo Nights", date: "2025-11-20" },
  { id: "p2", src: "", title: "Mountain Hike", date: "2025-09-15" },
  { id: "p3", src: "", title: "Coffee Shop", date: "2025-08-10" },
  { id: "p4", src: "", title: "Workspace", date: "2025-07-22" },
  { id: "p5", src: "", title: "Beach Sunset", date: "2025-06-30" },
  { id: "p6", src: "", title: "City Architecture", date: "2025-05-18" },
  { id: "p7", src: "", title: "Street Food", date: "2025-04-05" },
  { id: "p8", src: "", title: "Concert", date: "2025-03-12" },
];

/** The record collection. Covers and tracks come from Deezer; the names are kept here so the shelf stands without it. */
export const albums: { id: number; title: string; artist: string }[] = [
  { id: 796709191, title: "Nurture", artist: "Porter Robinson" },
  { id: 163994622, title: "Renaissance Boy", artist: "Galimatias" },
  { id: 6575789, title: "Random Access Memories", artist: "Daft Punk" },
  { id: 356437407, title: "Actual Life 3", artist: "Fred again.." },
  { id: 95829942, title: "My Dear Melancholy,", artist: "The Weeknd" },
  { id: 796708851, title: "Blue", artist: "Galdive" },
  { id: 118560252, title: "Good Faith", artist: "Madeon" },
  { id: 545873632, title: "boy.", artist: "offonoff" },
  { id: 458874495, title: "Hi This Is Flume", artist: "Flume" },
  { id: 8198764, title: "Worlds", artist: "Porter Robinson" },
];
export const albumIds = albums.map((album) => album.id);

/** Color palette cycled for album covers (fallback when cover image hasn't loaded) */
const albumColors = [
  "#0d9488", "#3b0764", "#fbbf24", "#1e293b", "#991b1b",
  "#0c4a6e", "#6366f1", "#1c1917", "#064e3b", "#0e7490",
];

export function albumColor(index: number) {
  return albumColors[index % albumColors.length];
}

export const playlists: Playlist[] = [
  {
    id: "cherished",
    name: "cherished music",
    icon: "Heart",
    color: "#ec4899",
    deezerPlaylistId: 15289137063,
  },
  {
    id: "19jul25",
    name: "19 Jul '25",
    icon: "Flower",
    color: "#f59e0b",
    deezerPlaylistId: 15289126743,
  },
  {
    id: "car-dj",
    name: "fip the car DJ",
    icon: "Car",
    color: "#3b82f6",
    deezerPlaylistId: 15289160423,
  },
];
