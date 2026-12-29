import type { CmsEntry, PortfolioEntryData } from "./cms";

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * URL slug for a case study: its title, with the entry id appended only when
 * two published entries would otherwise share a slug. Pure, so the canvas
 * (client) and the case route (server) always agree.
 */
function baseSlug(entry: CmsEntry<PortfolioEntryData>) {
  return slugify(entry.slug || "") || slugify(entry.data.title || entry.title) || slugify(entry.id);
}

export function caseSlug(entry: CmsEntry<PortfolioEntryData>, all: CmsEntry<PortfolioEntryData>[]): string {
  const base = baseSlug(entry);
  const clash = all.some((other) => other.id !== entry.id && baseSlug(other) === base);
  return clash ? `${base}-${slugify(entry.id)}` : base;
}

/** Shared view-transition name for a case's thumbnail and its page hero. */
export function caseTransitionName(id: string) {
  return `case-${id.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
}
