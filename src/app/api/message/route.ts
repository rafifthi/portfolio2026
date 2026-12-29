import { NextResponse } from "next/server";
import { siteLinks } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/;
const HOUR = 60 * 60 * 1000;
const PER_HOUR = 5;
/** Per server instance, so a brake on floods rather than a guarantee. */
const recent = new Map<string, number[]>();

function tooMany(ip: string) {
  const now = Date.now();
  if (recent.size > 1000) recent.clear();
  const times = (recent.get(ip) ?? []).filter((time) => now - time < HOUR);
  if (times.length >= PER_HOUR) return true;
  recent.set(ip, [...times, now]);
  return false;
}

/**
 * Sends a visitor's message to Rafif's inbox through Resend. Without
 * RESEND_API_KEY it answers 501 and the window hands over to the visitor's own
 * mail app instead.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { from?: unknown; message?: unknown; website?: unknown } | null;
  const from = typeof body?.from === "string" ? body.from.trim() : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (from.length > 254 || !EMAIL.test(from) || !message || message.length > 5000) {
    return NextResponse.json({ error: "Check the email address and the message." }, { status: 400 });
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ error: "Sending is not set up." }, { status: 501 });
  // Only a bot fills the hidden field.
  if (body?.website) return NextResponse.json({ sent: true });
  if (tooMany(request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown")) {
    return NextResponse.json({ error: "Too many messages." }, { status: 429 });
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.MESSAGE_FROM || "Portfolio <onboarding@resend.dev>",
      to: [siteLinks.email.replace("mailto:", "")],
      reply_to: from,
      subject: `Portfolio message from ${from}`,
      text: message,
    }),
    signal: AbortSignal.timeout(10000),
  }).catch(() => null);
  if (!response?.ok) {
    console.error("Message not sent:", response ? response.status : "no answer from Resend");
    return NextResponse.json({ error: "Not sent." }, { status: 502 });
  }
  return NextResponse.json({ sent: true });
}
