/** The full resume, printed from scripts/resume.html. Keep the summary below in step with it. */
export const RESUME_PDF = "/Rafif-Fathi-Resume.pdf";

interface Job {
  company: string;
  role: string;
  summary?: string;
  period: string;
  place?: string;
}

const experience: Job[] = [
  {
    company: "Kredivo Group",
    role: "UI/UX Designer",
    summary: "Designing growth, promotion, gamification and loyalty features.",
    period: "September 2026 - Present",
    place: "Jakarta, Indonesia",
  },
  {
    company: "Alturian",
    role: "Product Manager",
    summary: "Built an ERP SaaS product for SMEs (merchandising, PoS and bookkeeping) and a property rental management system, from discovery to MVP. Business analyst and product owner for an FMCG retail client's quick-commerce product.",
    period: "December 2025 - August 2026",
    place: "Jakarta, Indonesia",
  },
  {
    company: "Alturian",
    role: "Senior Product Designer",
    summary: "The one-person design squad across Alturian's business units: UI/UX, branding, graphic design and website content.",
    period: "June 2025 - November 2025",
    place: "Jakarta, Indonesia",
  },
  {
    company: "Alturian",
    role: "UI/UX Lead",
    summary: "Led a team of 2–4 designers across ERP, HRIS, loyalty and AI commerce platforms, and kept scalable design systems for multiple products.",
    period: "July 2023 - May 2025",
    place: "Jakarta, Indonesia",
  },
  {
    company: "Alturian",
    role: "Product Designer",
    summary: "Designed retail products during the business units' digital transformation: PoS systems, scan-and-go apps and e-commerce platforms.",
    period: "October 2022 - July 2023",
    place: "Jakarta, Indonesia",
  },
  {
    company: "Freelance",
    role: "Web Developer",
    summary: "Redesigned and developed the Glosmed website, with a clearer structure for finding product information.",
    period: "April 2022 - August 2022",
  },
  {
    company: "Indosat Ooredoo",
    role: "Big Data Analyst Intern",
    summary: "Analysed customer profiles for SMS campaigns with SQL and Hadoop, and turned the findings into recommendations.",
    period: "June 2020 - August 2020",
    place: "Jakarta, Indonesia",
  },
  {
    company: "Universitas Brawijaya",
    role: "Lecturer Assistant",
    summary: "Information System Analysis & Design. Ran practical classes, graded student work and helped develop course materials.",
    period: "January 2020 - June 2020",
    place: "Malang, Indonesia",
  },
];

/** Shortened from the PDF and LinkedIn; nothing here that they don't say. */
export const RESUME = {
  name: "Rafif Fathi Misbah",
  experience,
  skills: [
    { label: "Design", items: ["UI/UX Design", "Wireframing", "Prototyping", "User Flows", "Usability Testing", "Design Systems"] },
    { label: "Product", items: ["Product Discovery", "Requirement Gathering", "System Design", "Business Analysis", "Agile/Scrum", "Stakeholder Management"] },
    { label: "Tools", items: ["Figma", "Linear", "Jira", "Claude Code", "Codex", "Hermes Agent", "Opencode"] },
    { label: "Certifications", items: ["Google: Foundations of UX Design (2022)", "Google Cloud: Big Data and Machine Learning Fundamentals (2020)", "Cloudera: Analyzing Big Data with SQL (2020)", "Cloudera: Foundations for Big Data Analytics with SQL (2020)"] },
  ],
  education: {
    school: "Universitas Brawijaya",
    degree: "Bachelor of Computer Science, major in System Information Design, minor in Data Analytics. GPA 3.56/4.0",
    period: "August 2017 - January 2022",
    place: "Malang, Indonesia",
  },
};
