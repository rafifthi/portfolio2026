import type { ComponentType, ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CaseLink } from "@/components/case/CaseNext";
import InvitationCase, { INVITATION_LEAD, INVITATION_TITLE } from "@/components/case/invitation/InvitationCase";
import LumonaCase, { LUMONA_LEAD, LUMONA_TITLE } from "@/components/case/lumona/LumonaCase";
import MeattyCase, { MEATTY_LEAD, MEATTY_TITLE } from "@/components/case/meatty/MeattyCase";
import SakinahCase, { SAKINAH_LEAD, SAKINAH_TITLE } from "@/components/case/sakinah/SakinahCase";
import { DeskCover, PhonesCover } from "@/components/case/cover";
import LockedCasePage from "@/components/case/LockedCasePage";
import { hasCaseAccess } from "@/lib/case-access";
import { CASE_STUDIES, caseHref, type CaseStudy } from "@/lib/cases";

interface CasePageData {
  title: string;
  lead: string;
  cover: ReactNode;
  Page: ComponentType<{ id: string; next: CaseLink; link?: string }>;
}

const PAGES: Record<CaseStudy["id"], CasePageData> = {
  lumona: { title: LUMONA_TITLE, lead: LUMONA_LEAD, cover: <DeskCover frame="lumona/catalog" />, Page: LumonaCase },
  meat: { title: MEATTY_TITLE, lead: MEATTY_LEAD, cover: <PhonesCover frames={["meatty/queue", "meatty/home", "meatty/courier"]} />, Page: MeattyCase },
  invitation: { title: INVITATION_TITLE, lead: INVITATION_LEAD, cover: <PhonesCover frames={["invitation/name", "invitation/door", "invitation/garden"]} />, Page: InvitationCase },
  sakinah: { title: SAKINAH_TITLE, lead: SAKINAH_LEAD, cover: <PhonesCover frames={["sakinah/points-white", "sakinah/points-maroon", "sakinah/points-black"]} />, Page: SakinahCase },
};

/** Meatty's shop. Its address names the client, so it is kept in the environment. */
function shopLink() {
  const url = process.env.CASE_LIVE_URL;
  return url?.startsWith("https://") ? url : undefined;
}

const indexOf = (slug: string) => CASE_STUDIES.findIndex((study) => study.slug === slug);

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  if (!(await hasCaseAccess())) return { title: "Locked case study", robots: { index: false } };
  const { slug } = await params;
  const study = CASE_STUDIES[indexOf(slug)];
  if (!study) return {};
  const { title, lead } = PAGES[study.id];
  return { title, description: lead, alternates: { canonical: caseHref(study) } };
}

export default async function WorkPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const index = indexOf(slug);
  if (index === -1) notFound();
  if (!(await hasCaseAccess())) return <LockedCasePage />;
  const { id } = CASE_STUDIES[index];
  const following = CASE_STUDIES[(index + 1) % CASE_STUDIES.length];
  const { title, cover } = PAGES[following.id];
  const { Page } = PAGES[id];
  return <Page id={id} next={{ id: following.id, title, href: caseHref(following), cover }} link={id === "meat" ? shopLink() : undefined} />;
}
