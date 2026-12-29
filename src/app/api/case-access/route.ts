import { NextResponse } from "next/server";
import { grantCaseAccess, verifyCasePassword } from "@/lib/case-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { password?: unknown } | null;
  const password = typeof body?.password === "string" ? body.password.trim() : "";
  if (!password || !verifyCasePassword(password)) {
    // Slows guessing down without being noticeable to a person.
    await new Promise((resolve) => setTimeout(resolve, 600));
    return NextResponse.json({ error: "That password isn't right." }, { status: 401 });
  }
  await grantCaseAccess();
  return NextResponse.json({ unlocked: true });
}
