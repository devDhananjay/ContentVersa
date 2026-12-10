import { NextResponse } from "next/server";
import { z } from "zod";
import { StorageUnavailableError, upsertAlertSubscription } from "@/lib/tools/alerts-store";
import { checkRateLimit, clientIpFromRequest } from "@/lib/tools/rate-limit";

const schema = z.object({
  topic: z.enum(["job_alerts", "exam_alerts", "gold_price_alerts"]),
  email: z.string().trim().email().max(120),
  frequency: z.enum(["daily", "weekly"]),
  preference: z.string().trim().max(120).optional(),
  consent: z.literal(true),
});

export async function POST(req: Request) {
  const limit = checkRateLimit(`alert-sub:${clientIpFromRequest(req)}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many subscription attempts. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid email and confirm explicit consent." }, { status: 400 });
    }
    const saved = await upsertAlertSubscription(parsed.data);
    return NextResponse.json({
      ok: true,
      duplicate: saved.duplicate,
      reactivated: saved.reactivated,
      unsubscribePath: `/tools/alerts?unsubscribe=${saved.unsubscribeToken}`,
    });
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    return NextResponse.json({ error: "Could not save alert preference." }, { status: 500 });
  }
}
