import { NextResponse } from "next/server";
import { confirmAlertSubscription } from "@/lib/tools/alerts-store";
import { checkRateLimit, clientIpFromRequest } from "@/lib/tools/rate-limit";

export async function POST(req: Request) {
  const limit = checkRateLimit(`alert-confirm:${clientIpFromRequest(req)}`, 20, 60_000);
  if (!limit.allowed) return NextResponse.json({ error: "Please wait a minute and try again." }, { status: 429 });
  const body: unknown = await req.json().catch(() => null);
  const token = body && typeof body === "object" && "token" in body ? body.token : null;
  if (typeof token !== "string") return NextResponse.json({ error: "Missing confirmation token." }, { status: 400 });

  try {
    if (!await confirmAlertSubscription(token)) {
      return NextResponse.json({ error: "This confirmation link has expired or has already been used." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not confirm alerts. Please try again." }, { status: 503 });
  }
}
