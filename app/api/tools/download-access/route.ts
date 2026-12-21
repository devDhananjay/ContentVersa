import { createHmac, randomUUID } from "node:crypto";
import { isIP } from "node:net";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const cookie = "cv_tool_guest";
const maxDownloads = 3;
const quotaPrefix = "tools.download-quota.";
const schema = z.object({ resume: z.boolean().optional() }).strict();
class QuotaUsed extends Error {}

function publicIp(request: NextRequest) {
  const ip = request.headers.get("x-real-ip")?.trim().replace(/^::ffff:/i, "");
  return ip && isIP(ip) ? ip : undefined;
}

export async function POST(request: NextRequest) {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid download request" }, { status: 400 });

  const user = await getCurrentUser();
  if (user && user.role !== "GUEST" && user.sub !== "demo") return NextResponse.json({ allowed: true });
  const signInRequired = () => NextResponse.json({ allowed: false, signInRequired: true }, { status: 403 });
  if (parsed.data.resume) return signInRequired();

  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || !isDatabaseConfigured()) {
    return NextResponse.json({ error: "Download access is unavailable" }, { status: 503 });
  }

  const saved = request.cookies.get(cookie)?.value;
  const device = z.string().uuid().safeParse(saved).success ? saved! : randomUUID();
  const ip = publicIp(request);
  const remainingKey = (value: string) => quotaPrefix + createHmac("sha256", secret).update(value).digest("hex");
  const keys = [remainingKey(`browser:${device}`), ...(ip ? [remainingKey(`ip:${ip}`)] : [])].sort();
  const day = new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
  const respond = (response: NextResponse) => {
    if (saved !== device) response.cookies.set(cookie, device, {
      httpOnly: true, secure: request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https",
      sameSite: "lax", path: "/", maxAge: 365 * 24 * 3600,
    });
    return response;
  };

  try {
    const remaining = await prisma.$transaction(async (db) => {
      let remaining = maxDownloads;
      for (const key of keys) {
        // Both quota rows are claimed in one transaction so either limit can reject the download.
        const rows = await db.$queryRaw<Array<{ used: number }>>`
          INSERT INTO "SiteSetting" ("id", "key", "valueJson", "updatedAt")
          VALUES (${randomUUID()}, ${key}, jsonb_build_object('day', ${day}::text, 'used', 1), NOW())
          ON CONFLICT ("key") DO UPDATE
          SET "valueJson" = CASE
            WHEN "SiteSetting"."valueJson"->>'day' IS DISTINCT FROM ${day} THEN EXCLUDED."valueJson"
            ELSE jsonb_set("SiteSetting"."valueJson", '{used}', to_jsonb(("SiteSetting"."valueJson"->>'used')::int + 1))
          END, "updatedAt" = NOW()
          WHERE "SiteSetting"."valueJson"->>'day' IS DISTINCT FROM ${day}
             OR ("SiteSetting"."valueJson"->>'used')::int < ${maxDownloads}
          RETURNING ("valueJson"->>'used')::int AS used
        `;
        if (!rows.length) throw new QuotaUsed();
        remaining = Math.min(remaining, maxDownloads - rows[0].used);
      }
      return remaining;
    });
    return respond(NextResponse.json({ allowed: true, remaining }));
  } catch (error) {
    if (error instanceof QuotaUsed) return respond(signInRequired());
    console.error("[tool-download-access]", error instanceof Error ? error.name : "");
    return respond(NextResponse.json({ error: "Download access is unavailable" }, { status: 503 }));
  }
}
