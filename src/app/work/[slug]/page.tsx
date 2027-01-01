import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import CasePage from "@/components/case/CasePage";
import InvitationCase, { INVITATION_LEAD, INVITATION_TITLE, isInvitation } from "@/components/case/invitation/InvitationCase";
import LumonaCase, { isLumona, LUMONA_LEAD, LUMONA_TITLE } from "@/components/case/lumona/LumonaCase";
import MeattyCase, { isMeatty, MEATTY_LEAD, MEATTY_TITLE } from "@/components/case/meatty/MeattyCase";
import SakinahCase, { isSakinah, SAKINAH_LEAD, SAKINAH_TITLE } from "@/components/case/sakinah/SakinahCase";
import { DeskCover, PhonesCover } from "@/components/case/cover";
import LockedCasePage from "@/components/case/LockedCasePage";
import { DEFAULT_PORTFOLIO_PASSCODE, hasCaseAccess } from "@/lib/case-access";
import { browserImageUrl } from "@/lib/cms";
import { shelfGroups } from "@/lib/desk";
import { caseSlug } from "@/lib/portfolio-slug";
import { getPortfolio } from "@/lib/public-content";

/** Cases with a page of their own; the CMS still gives their place on the shelf. */
const OWN_PAGES = [
  { matches: isInvitation, title: INVITATION_TITLE, lead: INVITATION_LEAD, cover: <PhonesCover frames={["invitation/name", "invitation/door", "invitation/garden"]} />, Page: InvitationCase },
  { matches: isLumona, title: LUMONA_TITLE, lead: LUMONA_LEAD, cover: <DeskCover frame="lumona/catalog" />, Page: LumonaCase },
  { matches: isMeatty, title: MEATTY_TITLE, lead: MEATTY_LEAD, cover: <PhonesCover frames={["meatty/queue", "meatty/home", "meatty/courier"]} />, Page: MeattyCase },
  { matches: isSakinah, title: SAKINAH_TITLE, lead: SAKINAH_LEAD, cover: <PhonesCover frames={["sakinah/points-white", "sakinah/points-maroon", "sakinah/points-black"]} />, Page: SakinahCase },
];

/**
 * The shipped product, for a case that links to it: the CMS's project URL, or
 * CASE_LIVE_URL where there is no CMS. A design file is not the product.
 */
function liveLink(projectUrl?: string) {
  const url = [projectUrl, process.env.CASE_LIVE_URL].find((value) => value?.startsWith("https://") && !/figma\.com/.test(value));
  return url || undefined;
}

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
  const own = OWN_PAGES.find(({ matches }) => matches(found.entry.id, found.entry.data.title || found.entry.title));
  if (own) return { title: own.title, description: own.lead, alternates: { canonical: `/work/${slug}` } };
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
  const own = OWN_PAGES.find(({ matches }) => matches(found.entry.id, found.entry.data.title || found.entry.title));
  const following = found.next && OWN_PAGES.find(({ matches }) => matches(found.next!.id, found.next!.title));
  const next = found.next && (following ? { ...found.next, title: following.title, cover: following.cover } : found.next);
  if (own) return <own.Page id={found.entry.id} next={next} link={liveLink(found.entry.data.projectUrl)} />;
  const { data } = found.entry;
  const entry = data.passcodeToAccess ? { ...found.entry, data: { ...data, passcode: data.passcode || DEFAULT_PORTFOLIO_PASSCODE } } : found.entry;
  return <CasePage entry={entry} position={found.position} next={next} cases={found.cases} />;
}
