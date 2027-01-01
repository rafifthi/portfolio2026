import type { CmsEntry, PortfolioCategory, PortfolioEntryData } from "./cms";
import { studyCases } from "./study-cases";

/**
 * Static case studies, shaped as published CMS entries. Used when the CMS has
 * no published portfolio (local dev without DATABASE_URL, or an empty table),
 * so the Work view and /work pages are never blank.
 */
const FALLBACK_CATEGORY: Record<string, PortfolioCategory> = {
  "lumona-case": "product",
  "meatty-case": "product",
  "siti-case": "build",
  "invitation-case": "design",
};

export function fallbackPortfolioEntries(): CmsEntry<PortfolioEntryData>[] {
  return studyCases.map((study, index) => ({
    id: study.id,
    type: "portfolio",
    slug: study.id.replace(/-case$/, ""),
    title: study.title,
    status: "published",
    sortOrder: index,
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z",
    data: {
      title: study.title,
      category: FALLBACK_CATEGORY[study.id],
      banner: study.banner.startsWith("/placeholders/") ? "" : study.banner,
      meta: study.meta,
      blocks: study.blocks,
    } as PortfolioEntryData,
  }));
}

export function withPortfolioFallback(entries: CmsEntry<PortfolioEntryData>[]) {
  return entries.length > 0 ? entries : fallbackPortfolioEntries();
}
