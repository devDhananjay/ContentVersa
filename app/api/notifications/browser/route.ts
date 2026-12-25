import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { resolveUserId } from "@/lib/auth/resolve-user-id";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { EDITORIAL_PUSH_TOPICS } from "@/lib/notifications/editorial-topics";
import { editorialDeviceKey } from "@/lib/notifications/editorial-delivery";
import { checkRateLimitAsync, clientIpFromRequest } from "@/lib/tools/rate-limit";

const token = z.string().min(20).max(512).regex(/^[A-Za-z0-9_:-]+$/);
const removal = z.object({ token }).strict();
const subscription = removal.extend({
  previousToken: token.optional(),
  channels: z.array(z.enum(EDITORIAL_PUSH_TOPICS)).min(1).max(EDITORIAL_PUSH_TOPICS.length),
  locale: z.enum(["en", "hi"]),
}).strict();

async function change(request: Request, removing: boolean) {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Browser alerts are unavailable" }, { status: 503 });
  }
  const limit = await checkRateLimitAsync(`editorial-push:${clientIpFromRequest(request)}`, 30, 600_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Try again shortly" }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } });
  }
  const body = await request.json().catch(() => null);
  try {
    if (removing) {
      const parsed = removal.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: "Invalid device token" }, { status: 400 });
      await prisma.siteSetting.deleteMany({ where: { key: editorialDeviceKey(parsed.data.token) } });
    } else {
      const parsed = subscription.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: "Invalid subscription" }, { status: 400 });
      const { token, previousToken, channels, locale } = parsed.data;
      const key = editorialDeviceKey(token);
      const session = await getCurrentUser();
      const userId = session ? await resolveUserId(session) : null;
      const valueJson = { token, locale, channels: [...new Set(channels)], ...(userId ? { userId } : {}) };
      const save = prisma.siteSetting.upsert({ where: { key }, create: { key, valueJson }, update: { valueJson } });
      if (previousToken && previousToken !== token) {
        await prisma.$transaction([save, prisma.siteSetting.deleteMany({ where: { key: editorialDeviceKey(previousToken) } })]);
      } else {
        await save;
      }
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[editorial-push] update failed", error instanceof Error ? error.name : "");
    return NextResponse.json({ error: "Could not update browser alerts" }, { status: 503 });
  }
}

export const POST = (request: Request) => change(request, false);
export const DELETE = (request: Request) => change(request, true);
