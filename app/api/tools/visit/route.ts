import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import {
  COOKIE_MAX_AGE,
  SITE_VISITOR_COOKIE,
  isValidVisitorKey,
  newSiteVisitorKey,
} from "@/lib/site-visitors";
import { getToolVisitorCount, normalizeToolPath, recordToolVisit } from "@/lib/tool-visitors";

const bodySchema = z.object({
  toolPath: z.string().min(1).max(200),
  clientKey: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
    }

    const toolPath = normalizeToolPath(parsed.data.toolPath);
    if (!toolPath) {
      return NextResponse.json({ ok: false, error: "invalid_path" }, { status: 400 });
    }

    const jar = await cookies();
    const cookieKey = jar.get(SITE_VISITOR_COOKIE)?.value;
    const bodyKey = isValidVisitorKey(parsed.data.clientKey) ? parsed.data.clientKey : undefined;
    const visitorKey =
      (isValidVisitorKey(cookieKey) ? cookieKey : undefined) ??
      bodyKey ??
      newSiteVisitorKey();
    const shouldSetCookie = cookieKey !== visitorKey;

    const result = await recordToolVisit({ toolPath, visitorKey });

    const res = NextResponse.json({
      ok: true,
      toolPath: result.toolPath,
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

export async function GET(req: Request) {
  try {
    const toolPath = normalizeToolPath(new URL(req.url).searchParams.get("path") ?? "");
    if (!toolPath) {
      return NextResponse.json({ count: 0 });
    }
    const count = await getToolVisitorCount(toolPath);
    return NextResponse.json({ count, toolPath });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
