import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { resolveUserId } from "@/lib/auth/resolve-user-id";
import {
  COOKIE_MAX_AGE,
  SITE_VISITOR_COOKIE,
  isValidVisitorKey,
  newSiteVisitorKey,
  recordSiteVisit,
} from "@/lib/site-visitors";

export async function POST(req: Request) {
  try {
    const jar = await cookies();
    const cookieKey = jar.get(SITE_VISITOR_COOKIE)?.value;
    let bodyKey: string | undefined;
    try {
      const body = (await req.json()) as { clientKey?: unknown };
      if (isValidVisitorKey(body.clientKey)) bodyKey = body.clientKey;
    } catch {
      /* empty body is fine */
    }

    // Prefer durable cookie; fall back to same-device localStorage key; else mint new.
    const visitorKey =
      (isValidVisitorKey(cookieKey) ? cookieKey : undefined) ??
      bodyKey ??
      newSiteVisitorKey();
    const shouldSetCookie = cookieKey !== visitorKey;

    const session = await getCurrentUser();
    const userId = session ? await resolveUserId(session) : null;

    const result = await recordSiteVisit({ visitorKey, userId });

    const res = NextResponse.json({
      ok: true,
      uniqueVisitors: result.uniqueVisitors,
      isNew: result.isNew,
      visitorKey,
    });

    if (shouldSetCookie) {
      res.cookies.set(SITE_VISITOR_COOKIE, visitorKey, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: COOKIE_MAX_AGE,
      });
    }

    return res;
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
