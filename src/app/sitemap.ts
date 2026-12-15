import type { MetadataRoute } from "next";
import { caseSlug } from "@/lib/portfolio-slug";
import { getPortfolio } from "@/lib/public-content";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = await getPortfolio();
  return [
    { url: siteUrl, lastModified: new Date(), changeFrequency: "monthly", priority: 1 },
    ...entries.map((entry) => ({
      url: `${siteUrl}/work/${caseSlug(entry, entries)}`,
      lastModified: new Date(entry.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
