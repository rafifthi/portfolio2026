import { NextRequest, NextResponse } from "next/server";
import { isCmsEntryType } from "@/lib/cms";
import { hasCaseAccess } from "@/lib/case-access";
import { listPublishedCmsEntries } from "@/lib/cms-cache";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get("type");
  if (!isCmsEntryType(type)) {
    return NextResponse.json({ error: "Invalid content type." }, { status: 400 });
  }

  // The case studies are behind a password (see lib/case-access).
  if (type === "portfolio" && !(await hasCaseAccess())) {
    return NextResponse.json({ error: "The case studies are locked.", entries: [] }, { status: 401 });
  }

  if (!process.env.DATABASE_URL) {
    // Without a database (local development), read what the live site publishes.
    const source = process.env.CMS_SOURCE_URL;
    if (!source || type === "portfolio") return NextResponse.json({ entries: [] });
    const response = await fetch(new URL(`/api/content?type=${type}`, source), { cache: "no-store", signal: AbortSignal.timeout(8000) }).catch(() => null);
    return NextResponse.json(response?.ok ? await response.json() : { entries: [] });
  }

  try {
    const entries = await listPublishedCmsEntries(type);
    return NextResponse.json({ entries });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load content.", entries: [] },
      { status: 500 }
    );
  }
}
