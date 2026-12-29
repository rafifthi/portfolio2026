import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/** Only the desk: the case studies are behind a password, so there is nothing to index. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl, lastModified: new Date(), changeFrequency: "monthly", priority: 1 }];
}
