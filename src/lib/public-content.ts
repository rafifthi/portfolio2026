import type { CmsEntry, CmsEntryType, PortfolioEntryData } from "./cms";
import { listPublishedCmsEntries } from "./cms-cache";
import { withPortfolioFallback } from "./portfolio-source";

/** Published entries of one CMS type; empty when the CMS is absent or down. */
export async function getPublished<TData>(type: CmsEntryType): Promise<CmsEntry<TData>[]> {
  if (!process.env.DATABASE_URL) return [];
  try {
    return (await listPublishedCmsEntries(type)) as CmsEntry<TData>[];
  } catch {
    // Keep the public site usable when the CMS database is unavailable.
    return [];
  }
}

/** Published case studies, or the static set when the CMS has none. */
export async function getPortfolio(): Promise<CmsEntry<PortfolioEntryData>[]> {
  return withPortfolioFallback(await getPublished<PortfolioEntryData>("portfolio"));
}
