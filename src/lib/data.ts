import cherishedSongs from "./cherished-songs.json";
import type { Note, Photo, Playlist } from "./types";

export const notes: Note[] = [
  {
    id: "career-ui-ux-designer",
    folder: "Career",
    title: "UI/UX Designer",
    content:
      "Company: Kredivo Group\nLocation: Jakarta, Indonesia (Hybrid)\nPeriod: Sep 2026 - Present\nType: Full-time\n\nDescription: Designing growth, promotion, gamification and loyalty features.",
    date: "September 2026",
  },
  {
    id: "career-product-manager",
    folder: "Career",
    title: "Product Manager",
    content:
      "Company: Alturian\nLocation: Jakarta, Indonesia\nPeriod: Dec 2025 - Aug 2026\nType: Full-time\n\nDescription: Built an ERP SaaS product (merchandising, PoS, bookkeeping) for SMEs, from discovery to MVP.\n\nAchievements\n• Owned product development for an ERP SaaS platform (merchandising, PoS, bookkeeping) targeting SMEs\n• Took a property rental management system from discovery to MVP\n• Led product discovery, competitor analysis, and feature prioritization for MVP development\n• Translated business needs into product requirements, user flows, and system-level specifications\n• Acted as Business Analyst and Product Owner for an FMCG retail client's quick-commerce product\n• Worked closely with engineering on execution, including sprint planning, ticketing, and QA\n• Balanced speed and scalability across business, UX, and technical constraints\n• Introduced AI-assisted workflows, reducing turnaround time from idea to implementation",
    date: "December 2025",
  },
  {
    id: "career-senior-product-designer",
    folder: "Career",
    title: "Senior Product Designer",
    content:
      "Company: Alturian\nLocation: Jakarta, Indonesia\nPeriod: Jun 2025 - Nov 2025\nType: Full-time\n\nDescription: The one-person design squad, occasionally wearing multiple hats, across Alturian's business units.\n\nAchievements\n• Managed end-to-end design across multiple business units with shifting priorities\n• Switched seamlessly between UI/UX, branding, graphic design, and website content updates\n• Improved requirement clarity and reduced iteration cycles through better early-stage alignment\n• Acted as key bridge between design and engineering during development cycles",
    date: "June 2025",
  },
  {
    id: "career-product-team-lead",
    folder: "Career",
    title: "UI/UX Lead",
    content:
      "Company: Alturian\nLocation: Jakarta, Indonesia\nPeriod: Jul 2023 - May 2025\nType: Full-time\n\nDescription: Led product design, translating business and project requirements into solutions for ERP, HRIS, loyalty, and AI commerce platforms for the SEA market.\n\nAchievements\n• Led a team of 2–4 designers across ERP, HRIS, and loyalty platforms\n• Established structured workflows to improve delivery consistency and cross-team collaboration\n• Developed and maintained scalable design systems across multiple products\n• Contributed to product direction through user insights and system-level thinking",
    date: "July 2023",
  },
  {
    id: "career-product-designer",
    folder: "Career",
    title: "Product Designer",
    content:
      "Company: Alturian\nLocation: Jakarta, Indonesia\nPeriod: Oct 2022 - Jul 2023\nType: Full-time\n\nDescription: Handled diverse projects during business units' digital transformation and initiation phases, focusing on retail solutions and e-commerce platforms.\n\nAchievements\n• Designed PoS systems, scan-and-go apps, and e-commerce platforms\n• Delivered end-to-end flows from user journey to high-fidelity UI\n• Managed concurrent projects for retail chains and B2B platforms\n• Recommended for the Management Trainee program as a future team lead",
    date: "October 2022",
  },
  {
    id: "career-web-developer",
    folder: "Career",
    title: "Web Developer",
    content:
      "Company: Freelance\nPeriod: Apr 2022 - Aug 2022\nType: Self-employed\n\nDescription: Redesigned and developed the Glosmed website to be cleaner and more structured, improving how people find product information through layout and architecture.",
    date: "April 2022",
  },
  {
    id: "career-big-data-analyst-intern",
    folder: "Career",
    title: "Big Data Analyst Intern",
    content:
      "Company: Indosat Ooredoo\nLocation: Jakarta, Indonesia (Remote)\nPeriod: Jun 2020 - Aug 2020\nType: Internship\n\nDescription: Analysed customer profiles for SMS-blast campaigns to support data-informed business decisions.\n\nAchievements\n• Conducted customer profiling and engagement analysis using SQL and Hadoop\n• Created data visualizations and narratives to communicate insights to stakeholders\n• Supported data-driven recommendations for campaign optimization",
    date: "June 2020",
  },
  {
    id: "career-assistant-lecturer",
    folder: "Career",
    title: "Lecturer Assistant",
    content:
      "Company: Faculty of Computer Science, Universitas Brawijaya\nLocation: Malang, Indonesia\nPeriod: Jan 2020 - Jun 2020\nType: Contract\n\nDescription: Assisted in teaching Information System Analysis and Design.\n\nAchievements\n• Conducted practical classes, and assigned and graded student work\n• Collaborated with lecturers to develop course materials",
    date: "January 2020",
  },
  {
    id: "n7",
    folder: "Education",
    title: "Bachelor of Computer Science",
    content:
      "Institution: Universitas Brawijaya, Faculty of Computer Science\nLocation: Malang, Indonesia\nDegree: Bachelor of Computer Science\nMajor: System Information Design\nMinor: Data Analytics\nGPA: 3.56/4.0\nPeriod: Aug 2017 - Jan 2022\n\nRelevant Coursework\n• Information Systems Analysis and Design\n• Human-Computer Interaction\n• Information Technology Project Management\n• Data Analytics & Visualization\n• Web Programming\n• Cloud Service Technology",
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
/** The records while the CMS has none published (see lib/music-library). */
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

/** Color palette cycled for album covers (fallback when cover image hasn't loaded) */
const albumColors = [
  "#0d9488", "#3b0764", "#fbbf24", "#1e293b", "#991b1b",
  "#0c4a6e", "#6366f1", "#1c1917", "#064e3b", "#0e7490",
];

export function albumColor(index: number) {
  return albumColors[index % albumColors.length];
}

/** The playlists while the CMS has none published. The first one also plays in the Now Playing widget. */
export const playlists: Playlist[] = [
  {
    id: "cherished",
    name: "cherished music",
    deezerPlaylistId: 0,
    songs: cherishedSongs,
  },
  {
    id: "19jul25",
    name: "19 Jul '25",
    deezerPlaylistId: 15289126743,
  },
  {
    id: "car-dj",
    name: "fip the car DJ",
    deezerPlaylistId: 15289160423,
  },
];
