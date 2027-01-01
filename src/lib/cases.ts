/**
 * The case studies, in the order they are shown. Their pages are in
 * src/components/case, picked by id in app/work/[slug]/page.tsx.
 *
 * This reaches the browser while the cases are locked, so it holds only what a
 * locked case may show. The repository is public too: no client names.
 */
export interface CaseStudy {
  /** Also names its icon: public/app-icons/case-<id>-light.webp and -dark. */
  id: "lumona" | "meat" | "invitation" | "sakinah";
  title: string;
  /** Shared links use these addresses: don't change them. */
  slug: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  { id: "lumona", title: "Lumona ERP", slug: "lumona-case" },
  { id: "meat", title: "Meatty Quick Commerce", slug: "tnt-case" },
  { id: "invitation", title: "Digital Invitation", slug: "invitation-case" },
  { id: "sakinah", title: "Sakinah Loyalty", slug: "loyalty" },
];

export const caseHref = (study: CaseStudy) => `/work/${study.slug}`;
export const caseIcon = (study: CaseStudy) => `case-${study.id}`;

/** Shared view-transition name for a case's picture on the page before it and its own hero. */
export const caseTransitionName = (id: string) => `case-${id}`;
