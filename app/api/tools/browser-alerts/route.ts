import { NextResponse } from "next/server";
import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { ALERT_TOPICS } from "@/lib/tools/alert-topics";
import { browserAlertKey } from "@/lib/tools/browser-alerts";
import { checkRateLimitAsync, clientIpFromRequest } from "@/lib/tools/rate-limit";

const token = z.string().min(20).max(512).regex(/^[A-Za-z0-9_:-]+$/);
const removal = z.object({ token }).strict();
const subscription = z.object({
  token,
  previousToken: token.optional(),
  topic: z.enum(ALERT_TOPICS),
  locale: z.enum(["en", "hi"]),
}).strict();

async function change(req: Request, removing: boolean) {
  if (req.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Browser alerts are unavailable" }, { status: 503 });
  }
  const limit = await checkRateLimitAsync(`browser-alerts:${clientIpFromRequest(req)}`, 30, 600_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Try again shortly" }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } });
  }
  const body = await req.json().catch(() => null);
  try {
    if (removing) {
      const parsed = removal.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: "Invalid device token" }, { status: 400 });
      await prisma.siteSetting.deleteMany({ where: { key: browserAlertKey(parsed.data.token) } });
    } else {
      const parsed = subscription.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: "Invalid subscription" }, { status: 400 });
      const { previousToken, ...device } = parsed.data;
      const key = browserAlertKey(device.token);
      const valueJson = { ...device, updatedAt: new Date().toISOString() };
      const save = prisma.siteSetting.upsert({ where: { key }, create: { key, valueJson }, update: { valueJson } });
      if (previousToken && previousToken !== device.token) {
        await prisma.$transaction([save, prisma.siteSetting.deleteMany({ where: { key: browserAlertKey(previousToken) } })]);
      } else {
        await save;
      }
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[browser-alerts] update failed", error instanceof Error ? error.name : "");
    return NextResponse.json({ error: "Could not update browser alerts" }, { status: 503 });
  }
}

export const POST = (request: Request) => change(request, false);
export const DELETE = (request: Request) => change(request, true);
