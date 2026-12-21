import { NextResponse } from "next/server";
import { unsubscribeAlertByToken } from "@/lib/tools/alerts-store";
import { checkRateLimit, clientIpFromRequest } from "@/lib/tools/rate-limit";

export function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("token") ?? "";
  return NextResponse.redirect(new URL(`/tools/alerts?unsubscribe=${encodeURIComponent(token)}`, req.url));
}

export async function POST(req: Request) {
  const limit = checkRateLimit(`alert-unsub:${clientIpFromRequest(req)}`, 20, 60_000);
  if (!limit.allowed) return NextResponse.json({ error: "Please wait a minute and try again." }, { status: 429 });
  const body: unknown = await req.json().catch(() => null);
  const token = body && typeof body === "object" && "token" in body ? body.token : null;
  if (typeof token !== "string") return NextResponse.json({ error: "Missing unsubscribe token." }, { status: 400 });

  try {
    const result = await unsubscribeAlertByToken(token);
    if (!result.found) return NextResponse.json({ error: "Subscription not found or invalid link." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not unsubscribe. Please try again." }, { status: 503 });
  }
}
