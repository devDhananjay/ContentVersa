import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { publicTrafficPath, trafficModule } from "@/lib/analytics/public-traffic-path";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { COOKIE_MAX_AGE, SITE_VISITOR_COOKIE, isValidVisitorKey, newSiteVisitorKey } from "@/lib/site-visitors";

const pageView = z.object({ id: z.string().uuid(), path: z.string(), clientKey: z.string().optional() });

export async function POST(req: NextRequest) {
  const fetchSite = req.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return NextResponse.json({ ok: false }, { status: 403 });
  }
  if (/bot|crawler|spider|slurp|headless/i.test(req.headers.get("user-agent") ?? "")) {
    return new Response(null, { status: 204 });
  }
  if (!isDatabaseConfigured()) return NextResponse.json({ ok: false }, { status: 503 });

  const parsed = pageView.safeParse(await req.json().catch(() => null));
  const path = parsed.success ? publicTrafficPath(parsed.data.path) : null;
  if (!parsed.success || !path) return NextResponse.json({ ok: false }, { status: 400 });

  const cookie = req.cookies.get(SITE_VISITOR_COOKIE)?.value;
  const { id, clientKey } = parsed.data;
  const visitorKey = isValidVisitorKey(cookie) ? cookie :
    isValidVisitorKey(clientKey) ? clientKey : newSiteVisitorKey();

  try {
    await prisma.sitePageView.createMany({
      data: { id, path, module: trafficModule(path), visitorKey, visitedAt: new Date() },
      skipDuplicates: true,
    });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }

  const response = NextResponse.json({ visitorKey });
  if (cookie !== visitorKey) {
    response.cookies.set(SITE_VISITOR_COOKIE, visitorKey, {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
      path: "/", maxAge: COOKIE_MAX_AGE,
    });
  }
  return response;
}
