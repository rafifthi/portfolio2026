import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import CasePage from "@/components/case/CasePage";
import { browserImageUrl } from "@/lib/cms";
import { caseSlug } from "@/lib/portfolio-slug";
import { getPortfolio } from "@/lib/public-content";

async function findCase(slug: string) {
  const entries = await getPortfolio();
  const index = entries.findIndex((entry) => caseSlug(entry, entries) === slug);
  if (index === -1) return null;
  const next = entries.length > 1 ? entries[(index + 1) % entries.length] : null;
  return {
    entry: entries[index],
    position: { index: index + 1, total: entries.length },
    next: next ? { title: next.data.title || next.title, href: `/work/${caseSlug(next, entries)}` } : null,
  };
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const found = await findCase(slug);
  if (!found) return {};
  const title = found.entry.data.title || found.entry.title;
  const lead = found.entry.data.blocks.find((block) => block.type === "paragraph");
  const banner = browserImageUrl(found.entry.data.banner || "");
  return {
    title,
    description: lead && "text" in lead ? lead.text.slice(0, 160) : undefined,
    alternates: { canonical: `/work/${slug}` },
    openGraph: banner && !banner.endsWith(".svg") ? { images: [banner] } : undefined,
  };
}

export default async function WorkPage({ params }: PageProps<"/work/[slug]">) {
  // CMS content is resolved per request, like the home canvas.
  await connection();
  const { slug } = await params;
  const found = await findCase(slug);
  if (!found) notFound();
  return <CasePage entry={found.entry} position={found.position} next={found.next} />;
}
