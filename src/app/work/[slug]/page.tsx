import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import CasePage from "@/components/case/CasePage";
import SakinahCase, { isSakinah, SAKINAH_LEAD, SAKINAH_TITLE } from "@/components/case/sakinah/SakinahCase";
import LockedCasePage from "@/components/case/LockedCasePage";
import { DEFAULT_PORTFOLIO_PASSCODE, hasCaseAccess } from "@/lib/case-access";
import { browserImageUrl } from "@/lib/cms";
import { shelfGroups } from "@/lib/desk";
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
    next: next
      ? {
          id: next.id,
          title: next.data.title || next.title,
          href: `/work/${caseSlug(next, entries)}`,
          thumb: browserImageUrl(next.data.banner || "") || undefined,
        }
      : null,
    // Every case, in shelf order, for the rail that jumps between them.
    cases: shelfGroups(entries).flatMap((group) => group.cases.map(({ id, title, href, thumb }) => ({ id, title, href, thumb }))),
  };
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  await connection();
  if (!(await hasCaseAccess())) return { title: "Locked case study", robots: { index: false } };
  const { slug } = await params;
  const found = await findCase(slug);
  if (!found) return {};
  if (isSakinah(found.entry.id)) return { title: SAKINAH_TITLE, description: SAKINAH_LEAD, alternates: { canonical: `/work/${slug}` } };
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
  // CMS content is resolved per request, like the desk.
  await connection();
  const { slug } = await params;
  const found = await findCase(slug);
  if (!found) notFound();
  if (!(await hasCaseAccess())) return <LockedCasePage />;
  // Cases with a page of their own; the CMS still gives their place on the shelf.
  if (isSakinah(found.entry.id)) return <SakinahCase id={found.entry.id} next={found.next} />;
  const { data } = found.entry;
  const entry = data.passcodeToAccess ? { ...found.entry, data: { ...data, passcode: data.passcode || DEFAULT_PORTFOLIO_PASSCODE } } : found.entry;
  return <CasePage entry={entry} position={found.position} next={found.next} cases={found.cases} />;
}
